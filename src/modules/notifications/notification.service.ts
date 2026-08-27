import { Injectable, NotFoundException, ForbiddenException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notification } from './entities/notification.entity';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { NotificationsGateway } from './notifications.gateway';
import { QueryNotificationsDto } from './dto/query-notifications.dto';
import { TelegramService } from '../telegram/telegram.service';

@Injectable()
export class NotificationService {
    private readonly logger = new Logger(NotificationService.name);

    constructor(
        @InjectRepository(Notification)
        private readonly notificationRepo: Repository<Notification>,
        private readonly gateway: NotificationsGateway,
        private readonly telegramService: TelegramService,
    ) {}
    async findAllForUser(userId: string, query: QueryNotificationsDto) {
        const { isRead, page = 1, limit = 20 } = query;

        const qb = this.notificationRepo
            .createQueryBuilder('n')
            .select([
                'n.id',
                'n.userId',
                'n.title',
                'n.body',
                'n.isRead',
                'n.createdAt',
            ])
            .where('n.user_id = :userId', { userId })
            .orderBy('n.created_at', 'DESC')
            .skip((page - 1) * limit)
            .take(limit);

        if (isRead !== undefined) {
            qb.andWhere('n.is_read = :isRead', { isRead });
        }

        const [items, total] = await qb.getManyAndCount();
        return {
            items,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }

    /**
     * Cheap unread-count query: uses the (user_id, is_read) composite index
     * and returns a single scalar — no row hydration cost.
     */
    async getUnreadCount(userId: string): Promise<{ count: number }> {
        const count = await this.notificationRepo.count({
            where: { userId, isRead: false },
        });
        return { count };
    }

    /**
     * Mark a single notification as read.
     * Idempotent: if already read, skips DB write and WS push.
     * Returns the up-to-date notification in all cases.
     */
    async markAsRead(userId: string, id: string): Promise<Notification> {
        const notification = await this.findOwned(userId, id);

        if (!notification.isRead) {
            notification.isRead = true;
            await this.notificationRepo.save(notification);
            // Notify other tabs/devices only when state actually changed
            this.gateway.pushReadUpdate(userId, id);
        }

        return notification;
    }

    /**
     * Mark all unread notifications as read in a single UPDATE statement.
     * A single UPDATE is atomic in Postgres without an explicit transaction wrapper —
     * removing the queryRunner reduces overhead and connection pool pressure.
     */
    async markAllAsRead(userId: string): Promise<{ updated: number }> {
        const result = await this.notificationRepo
            .createQueryBuilder()
            .update(Notification)
            .set({ isRead: true })
            .where('user_id = :userId AND is_read = false', { userId })
            .execute();

        const updated = result.affected ?? 0;

        // Only push WS event if something actually changed
        if (updated > 0) {
            this.gateway.pushReadAllUpdate(userId);
        }

        return { updated };
    }

    /**
     * Delete a notification after verifying ownership.
     * WS push is fire-and-forget — the DB delete is the source of truth.
     */
    async remove(userId: string, id: string): Promise<void> {
        const notification = await this.findOwned(userId, id);
        await this.notificationRepo.remove(notification);
        // Push after commit — if WS fails, the record is still deleted
        this.gateway.pushDeleteUpdate(userId, id);
    }

    /**
     * Called internally by other modules (e.g. TicketService) to create + push.
     * Returns the raw saved entity — callers wrap in their own response shape.
     */
    async create(dto: CreateNotificationDto): Promise<Notification> {
        const notification = this.notificationRepo.create(dto);
        const saved = await this.notificationRepo.save(notification);

        // Push WebSocket real-time event
        this.gateway.pushToUser(dto.userId, saved);

        // Push Telegram message
        try {
            const text = `<b>🔔 ${saved.title}</b>\n${saved.body}`;
            void this.telegramService.sendMessage(text);
        } catch (tErr) {
            this.logger.warn(`Failed to push notification to Telegram: ${tErr}`);
        }

        return saved;
    }

    // ─── Private helpers ───────────────────────────────────────────────────────

    /**
     * Fetch a notification and assert ownership in a single query.
     * Throws NotFoundException (404) if not found, ForbiddenException (403) if not owner.
     */
    private async findOwned(userId: string, id: string): Promise<Notification> {
        const notification = await this.notificationRepo
            .createQueryBuilder('n')
            .select(['n.id', 'n.userId', 'n.title', 'n.body', 'n.isRead', 'n.createdAt'])
            .where('n.id = :id', { id })
            .getOne();

        if (!notification) {
            throw new NotFoundException(`Notification ${id} not found`);
        }
        if (notification.userId !== userId) {
            // Return 403 — don't reveal the notification exists to a different user
            throw new ForbiddenException('Access denied');
        }

        return notification;
    }
}
