import {
    WebSocketGateway,
    WebSocketServer,
    OnGatewayConnection,
    OnGatewayDisconnect,
    OnGatewayInit,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { Notification } from './entities/notification.entity';

@WebSocketGateway({
    namespace: '/ws/notifications',
    // CORS is configured dynamically in afterInit() via ConfigService
    // so that environment variables are fully loaded first.
    cors: true,
})
export class NotificationsGateway
    implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
    @WebSocketServer()
    server: Server;

    private readonly logger = new Logger(NotificationsGateway.name);

    /** userId → Set<socketId>  – tracks all active sockets per user */
    private userSockets = new Map<string, Set<string>>();

    constructor(
        private readonly jwtService: JwtService,
        private readonly configService: ConfigService,
    ) {}

    // ─── Lifecycle hooks ────────────────────────────────────────────────────────

    afterInit(server: Server) {
        // Apply CORS after ConfigModule has loaded .env
        const frontendUrl = this.configService.get<string>('FRONTEND_URL') ?? 'http://localhost:3000';
        const allowedOrigins = [frontendUrl, 'https://tms.sv50.uk'];
        server.engine.opts.cors = {
            origin: allowedOrigins,
            credentials: true,
        };
        this.logger.log(`[INIT] Notifications gateway ready. Allowed origins: ${allowedOrigins.join(', ')}`);
    }

    async handleConnection(client: Socket) {
        try {
            const token = this.extractToken(client);
            const jwtSecret = this.configService.get<string>('JWT_SECRET');
            const payload = this.jwtService.verify(token, { secret: jwtSecret });
            const userId: string = payload.sub;

            if (!userId) throw new Error('Token payload missing sub claim');

            client.data.userId = userId;
            client.join(this.roomFor(userId));

            if (!this.userSockets.has(userId)) {
                this.userSockets.set(userId, new Set());
            }
            this.userSockets.get(userId)!.add(client.id);

            this.logger.log(`[CONNECT] user=${userId} socket=${client.id} active_sockets=${this.userSockets.get(userId)!.size}`);
        } catch (err) {
            this.logger.warn(`[REJECT] Unauthorized WS connection from ${client.handshake.address}: ${err.message}`);
            client.emit('error', { message: 'Unauthorized' });
            client.disconnect(true);
        }
    }

    handleDisconnect(client: Socket) {
        const userId: string | undefined = client.data?.userId;
        if (userId && this.userSockets.has(userId)) {
            const sockets = this.userSockets.get(userId)!;
            sockets.delete(client.id);
            if (sockets.size === 0) {
                this.userSockets.delete(userId);
            }
        }
        this.logger.log(`[DISCONNECT] socket=${client.id} user=${userId ?? 'unknown'}`);
    }

    // ─── Push helpers (called from NotificationService) ─────────────────────────

    /** Push a brand-new notification to a specific user */
    pushToUser(userId: string, notification: Notification) {
        this.server.to(this.roomFor(userId)).emit('notification:new', notification);
    }

    /** Notify all tabs/devices of a single read event */
    pushReadUpdate(userId: string, notificationId: string) {
        this.server
            .to(this.roomFor(userId))
            .emit('notification:read', { id: notificationId });
    }

    /** Notify all tabs/devices that every notification was read */
    pushReadAllUpdate(userId: string) {
        this.server.to(this.roomFor(userId)).emit('notification:read-all');
    }

    /** Notify all tabs/devices that a notification was deleted */
    pushDeleteUpdate(userId: string, notificationId: string) {
        this.server
            .to(this.roomFor(userId))
            .emit('notification:deleted', { id: notificationId });
    }

    /** Returns the number of currently connected users (useful for monitoring) */
    getConnectedUserCount(): number {
        return this.userSockets.size;
    }

    // ─── Private helpers ────────────────────────────────────────────────────────

    private roomFor(userId: string): string {
        return `user:${userId}`;
    }

    private extractToken(client: Socket): string {
        const token =
            client.handshake.auth?.token ||
            client.handshake.headers?.authorization?.replace(/^Bearer\s+/i, '');

        if (!token) throw new Error('No token provided');
        return token;
    }
}