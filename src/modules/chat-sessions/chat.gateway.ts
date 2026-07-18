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

@WebSocketGateway({
  namespace: '/ws/chat',
  cors: {
    origin: '*',
  },
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(ChatGateway.name);

  handleConnection(client: Socket) {
    this.logger.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('join_session')
  handleJoinSession(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { sessionId: string },
  ) {
    if (!data || !data.sessionId) {
      this.logger.warn(`Client ${client.id} tried to join without a sessionId`);
      return;
    }
    client.join(data.sessionId);
    this.logger.log(`Client ${client.id} joined session room: ${data.sessionId}`);
    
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
    this.server.to(sessionId).emit('new_message', message);
  }
}
