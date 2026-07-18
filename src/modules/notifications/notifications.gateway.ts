import {
    WebSocketGateway,
    WebSocketServer,
    OnGatewayConnection,
    OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger, UseGuards } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Notification } from './entities/notification.entity';

@WebSocketGateway({
    namespace: '/ws/notifications',
    cors: { origin: '*' }, // tighten in production
})
export class NotificationsGateway
    implements OnGatewayConnection, OnGatewayDisconnect
{
    @WebSocketServer()
    server: Server;

    private readonly logger = new Logger(NotificationsGateway.name);
    private userSockets = new Map<string, Set<string>>();

    constructor(private readonly jwtService: JwtService) {}

    async handleConnection(client: Socket) {
        try {
            const token = this.extractToken(client);
            const payload = this.jwtService.verify(token);
            const userId = payload.sub;

            client.data.userId = userId;
            client.join(this.roomFor(userId));

            if (!this.userSockets.has(userId)) {
                this.userSockets.set(userId, new Set());
            }
            this.userSockets.get(userId)!.add(client.id);

            this.logger.log(`Client connected: user=${userId} socket=${client.id}`);
        } catch (err) {
            this.logger.warn(`Unauthorized WS connection: ${err.message}`);
            client.emit('error', { message: 'Unauthorized' });
            client.disconnect();
        }
    }

    handleDisconnect(client: Socket) {
        const userId = client.data.userId;
        if (userId && this.userSockets.has(userId)) {
            this.userSockets.get(userId)!.delete(client.id);
            if (this.userSockets.get(userId)!.size === 0) {
                this.userSockets.delete(userId);
            }
        }
        this.logger.log(`Client disconnected: socket=${client.id}`);
    }

    /** Push a new notification to a specific user, if connected */
    pushToUser(userId: string, notification: Notification) {
        this.server.to(this.roomFor(userId)).emit('notification:new', notification);
    }

    /** Notify a user their notification was read/deleted (for multi-device sync) */
    pushReadUpdate(userId: string, notificationId: string) {
        this.server
            .to(this.roomFor(userId))
            .emit('notification:read', { id: notificationId });
    }

    pushReadAllUpdate(userId: string) {
        this.server.to(this.roomFor(userId)).emit('notification:read-all');
    }

    pushDeleteUpdate(userId: string, notificationId: string) {
        this.server
            .to(this.roomFor(userId))
            .emit('notification:deleted', { id: notificationId });
    }

    private roomFor(userId: string) {
        return `user:${userId}`;
    }

    private extractToken(client: Socket): string {
        const auth =
            client.handshake.auth?.token ||
            client.handshake.headers?.authorization?.replace('Bearer ', '');
        if (!auth) throw new Error('No token provided');
        return auth;
    }
}