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
var NotificationsGateway_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationsGateway = void 0;
const websockets_1 = require("@nestjs/websockets");
const socket_io_1 = require("socket.io");
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
let NotificationsGateway = NotificationsGateway_1 = class NotificationsGateway {
    constructor(jwtService) {
        this.jwtService = jwtService;
        this.logger = new common_1.Logger(NotificationsGateway_1.name);
        this.userSockets = new Map();
    }
    async handleConnection(client) {
        try {
            const token = this.extractToken(client);
            const payload = this.jwtService.verify(token);
            const userId = payload.sub;
            client.data.userId = userId;
            client.join(this.roomFor(userId));
            if (!this.userSockets.has(userId)) {
                this.userSockets.set(userId, new Set());
            }
            this.userSockets.get(userId).add(client.id);
            this.logger.log(`Client connected: user=${userId} socket=${client.id}`);
        }
        catch (err) {
            this.logger.warn(`Unauthorized WS connection: ${err.message}`);
            client.emit('error', { message: 'Unauthorized' });
            client.disconnect();
        }
    }
    handleDisconnect(client) {
        const userId = client.data.userId;
        if (userId && this.userSockets.has(userId)) {
            this.userSockets.get(userId).delete(client.id);
            if (this.userSockets.get(userId).size === 0) {
                this.userSockets.delete(userId);
            }
        }
        this.logger.log(`Client disconnected: socket=${client.id}`);
    }
    pushToUser(userId, notification) {
        this.server.to(this.roomFor(userId)).emit('notification:new', notification);
    }
    pushReadUpdate(userId, notificationId) {
        this.server
            .to(this.roomFor(userId))
            .emit('notification:read', { id: notificationId });
    }
    pushReadAllUpdate(userId) {
        this.server.to(this.roomFor(userId)).emit('notification:read-all');
    }
    pushDeleteUpdate(userId, notificationId) {
        this.server
            .to(this.roomFor(userId))
            .emit('notification:deleted', { id: notificationId });
    }
    roomFor(userId) {
        return `user:${userId}`;
    }
    extractToken(client) {
        const auth = client.handshake.auth?.token ||
            client.handshake.headers?.authorization?.replace('Bearer ', '');
        if (!auth)
            throw new Error('No token provided');
        return auth;
    }
};
exports.NotificationsGateway = NotificationsGateway;
__decorate([
    (0, websockets_1.WebSocketServer)(),
    __metadata("design:type", socket_io_1.Server)
], NotificationsGateway.prototype, "server", void 0);
exports.NotificationsGateway = NotificationsGateway = NotificationsGateway_1 = __decorate([
    (0, websockets_1.WebSocketGateway)({
        namespace: '/ws/notifications',
        cors: { origin: '*' },
    }),
    __metadata("design:paramtypes", [jwt_1.JwtService])
], NotificationsGateway);
//# sourceMappingURL=notifications.gateway.js.map