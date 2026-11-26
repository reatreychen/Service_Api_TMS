import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';
import { ChatMessage } from '../chat-messages/entities/chat-message.entity';
import { ChatMessageService } from '../chat-messages/chat-message.service';

@WebSocketGateway({
  namespace: '/ws/chat',
  cors: {
    origin: '*',
  },
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server;

  private readonly logger = new Logger(ChatGateway.name);

  constructor(private readonly chatMessageService: ChatMessageService) {}

  handleConnection(client: Socket) {
    this.logger.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('join_session')
  async handleJoinSession(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { sessionId: string },
  ) {
    if (!data || !data.sessionId) {
      this.logger.warn(`Client ${client.id} tried to join without a sessionId`);
      return;
    }
    client.join(data.sessionId);
    this.logger.log(`Client ${client.id} joined session room: ${data.sessionId}`);

    // Send session history to the connecting client
    try {
      const history = await this.chatMessageService.findBySessionId(data.sessionId);
      if (history?.data) {
        client.emit('session_history', history.data);
      }
    } catch (error) {
      this.logger.error(`Failed to load history for session ${data.sessionId}`, error as any);
    }

    // Notify the room that a user joined
    client.to(data.sessionId).emit('user_joined', { socketId: client.id });
    return { event: 'joined', data: { sessionId: data.sessionId } };
  }

  @SubscribeMessage('leave_session')
  handleLeaveSession(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { sessionId: string },
  ) {
    if (!data || !data.sessionId) return;
    client.leave(data.sessionId);
    this.logger.log(`Client ${client.id} left session room: ${data.sessionId}`);
  }

  /**
   * Broadcasts a new message to all clients connected to the specific session room.
   */
  broadcastMessage(sessionId: string, message: ChatMessage) {
    if (!this.server) return;
    this.server.to(sessionId).emit('new_message', message);
  }
}
