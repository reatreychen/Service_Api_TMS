"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const notification_entity_1 = require("./entities/notification.entity");
const notifications_gateway_1 = require("./notifications.gateway");
const response_helper_1 = require("../../comon/helpers/response.helper");
let NotificationService = class NotificationService {
    constructor(notificationRepo, gateway) {
        this.notificationRepo = notificationRepo;
        this.gateway = gateway;
    }
    async findAllForUser(userId, query) {
        const { isRead, page = 1, limit = 20 } = query;
        const qb = this.notificationRepo
            .createQueryBuilder('n')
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
    async markAsRead(userId, id) {
        const notification = await this.findOwned(userId, id);
        if (!notification.isRead) {
            notification.isRead = true;
            await this.notificationRepo.save(notification);
            this.gateway.pushReadUpdate(userId, id);
        }
        return notification;
    }
    async markAllAsRead(userId) {
        const result = await this.notificationRepo
            .createQueryBuilder()
            .update(notification_entity_1.Notification)
            .set({ isRead: true })
            .where('user_id = :userId AND is_read = false', { userId })
            .execute();
        if (result.affected) {
            this.gateway.pushReadAllUpdate(userId);
        }
        return { updated: result.affected ?? 0 };
    }
    async remove(userId, id) {
        const notification = await this.findOwned(userId, id);
        await this.notificationRepo.remove(notification);
        this.gateway.pushDeleteUpdate(userId, id);
    }
    async create(dto) {
        const notification = this.notificationRepo.create(dto);
        const saved = await this.notificationRepo.save(notification);
        this.gateway.pushToUser(dto.userId, saved);
        return response_helper_1.ResponseHelper.success('Chat session created successfully', saved);
    }
    async findOwned(userId, id) {
        const notification = await this.notificationRepo.findOne({
            where: { id },
        });
        if (!notification) {
            throw new common_1.NotFoundException('Notification not found');
        }
        if (notification.userId !== userId) {
            throw new common_1.ForbiddenException('Not your notification');
        }
        return notification;
    }
};
exports.NotificationService = NotificationService;
exports.NotificationService = NotificationService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(notification_entity_1.Notification)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        notifications_gateway_1.NotificationsGateway])
], NotificationService);
//# sourceMappingURL=notification.service.js.map