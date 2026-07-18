import {Injectable, NotFoundException, ForbiddenException} from '@nestjs/common';
import {InjectRepository} from '@nestjs/typeorm';
import {Repository} from 'typeorm';
import {Notification} from './entities/notification.entity';
import {CreateNotificationDto} from './dto/create-notification.dto';
import {UpdateNotificationDto} from './dto/update-notification.dto';
import {NotificationsGateway} from "./notifications.gateway";
import {QueryNotificationsDto} from "./dto/query-notifications.dto";
import {ApiResponse} from "../../comon/interfaces/api-response.interface";
import {ResponseHelper} from "../../comon/helpers/response.helper";

@Injectable()
export class NotificationService {
    constructor(
        @InjectRepository(Notification)
        private readonly notificationRepo: Repository<Notification>,
        private readonly gateway: NotificationsGateway
    ) {
    }

    async findAllForUser(userId: string, query: QueryNotificationsDto) {
        const {isRead, page = 1, limit = 20} = query;
        const qb = this.notificationRepo
            .createQueryBuilder('n')
            .where('n.user_id = :userId', {userId})
            .orderBy('n.created_at', 'DESC')
            .skip((page - 1) * limit)
            .take(limit);

        if (isRead !== undefined) {
            qb.andWhere('n.is_read = :isRead', {isRead});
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

    async markAsRead(userId: string, id: string): Promise<Notification> {
        const notification = await this.findOwned(userId, id);

        if (!notification.isRead) {
            notification.isRead = true;
            await this.notificationRepo.save(notification);
            this.gateway.pushReadUpdate(userId, id);
        }

        return notification;
    }

    async markAllAsRead(userId: string): Promise<{ updated: number }> {
        const result = await this.notificationRepo
            .createQueryBuilder()
            .update(Notification)
            .set({ isRead: true })
            .where('user_id = :userId AND is_read = false', { userId })
            .execute();

        if (result.affected) {
            this.gateway.pushReadAllUpdate(userId);
        }

        return { updated: result.affected ?? 0 };
    }

    async remove(userId: string, id: string): Promise<void> {
        const notification = await this.findOwned(userId, id);
        await this.notificationRepo.remove(notification);
        this.gateway.pushDeleteUpdate(userId, id);
    }

    /** Called internally by other modules (e.g. OrderService) to create + push a notification */
    async create(dto: CreateNotificationDto): Promise<ApiResponse<Notification>> {
        const notification = this.notificationRepo.create(dto);
        const saved = await this.notificationRepo.save(notification);
        this.gateway.pushToUser(dto.userId, saved);
        return ResponseHelper.success('Chat session created successfully', saved);
    }

    private async findOwned(userId: string, id: string): Promise<Notification> {
        const notification = await this.notificationRepo.findOne({
            where: { id },
        });

        if (!notification) {
            throw new NotFoundException('Notification not found');
        }
        if (notification.userId !== userId) {
            throw new ForbiddenException('Not your notification');
        }

        return notification;
    }
}
