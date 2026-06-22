import {
  ConnectedSocket,
  MessageBody,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { OnModuleInit } from '@nestjs/common';
import { SeatHoldService } from '../seats/seat-hold.service';
import { RedisService } from '../common/redis.service';
import { SOCKET_EVENTS } from '@cinema/types';
import { SessionsService } from '../sessions/sessions.service';

@WebSocketGateway({ cors: { origin: '*' }, namespace: '/sessions' })
export class SessionsGateway implements OnModuleInit {
  @WebSocketServer()
  server: Server;

  constructor(
    private holdService: SeatHoldService,
    private redis: RedisService,
    private sessionsService: SessionsService,
  ) {}

  onModuleInit() {
    // Listen for Redis keyspace expiry events to broadcast seat releases
    const subscriber = this.redis.getSubscriber();
    subscriber.subscribe('__keyevent@0__:expired', (err) => {
      if (err) console.error('Redis subscribe error', err);
    });

    subscriber.on('message', (_channel: string, key: string) => {
      // key format: hold:session:{sessionId}:seat:{seatId}
      const match = key.match(/^hold:session:([^:]+):seat:(.+)$/);
      if (!match) return;
      const [, sessionId, seatId] = match;
      this.server.to(`session:${sessionId}`).emit(SOCKET_EVENTS.SEAT_RELEASED, { seatId });
    });
  }

  @SubscribeMessage(SOCKET_EVENTS.JOIN_SESSION)
  async handleJoinSession(
    @MessageBody() data: { sessionId: string },
    @ConnectedSocket() client: Socket,
  ) {
    client.join(`session:${data.sessionId}`);
    // Send current snapshot
    const snapshot = await this.sessionsService.getSeatSnapshot(data.sessionId);
    client.emit(SOCKET_EVENTS.SNAPSHOT, snapshot);
  }

  @SubscribeMessage(SOCKET_EVENTS.SEAT_HOLD)
  async handleSeatHold(
    @MessageBody() data: { sessionId: string; seatId: string; cartId: string },
    @ConnectedSocket() client: Socket,
  ) {
    const { sessionId, seatId, cartId } = data;
    const acquired = await this.holdService.acquire(sessionId, seatId, cartId);

    if (acquired) {
      // Broadcast to ALL in the room (including the requester)
      this.server.to(`session:${sessionId}`).emit(SOCKET_EVENTS.SEAT_HELD, { seatId, cartId });
    } else {
      client.emit(SOCKET_EVENTS.SEAT_HOLD_FAILED, { seatId });
    }
  }

  @SubscribeMessage(SOCKET_EVENTS.SEAT_RELEASE)
  async handleSeatRelease(
    @MessageBody() data: { sessionId: string; seatId: string; cartId: string },
    @ConnectedSocket() client: Socket,
  ) {
    const { sessionId, seatId, cartId } = data;
    const released = await this.holdService.release(sessionId, seatId, cartId);
    if (released) {
      this.server.to(`session:${sessionId}`).emit(SOCKET_EVENTS.SEAT_RELEASED, { seatId });
    }
  }

  @SubscribeMessage(SOCKET_EVENTS.REQUEST_SNAPSHOT)
  async handleSnapshot(
    @MessageBody() data: { sessionId: string },
    @ConnectedSocket() client: Socket,
  ) {
    const snapshot = await this.sessionsService.getSeatSnapshot(data.sessionId);
    client.emit(SOCKET_EVENTS.SNAPSHOT, snapshot);
  }

  // Called by OrdersService after successful payment
  broadcastSold(sessionId: string, seatIds: string[]) {
    this.server.to(`session:${sessionId}`).emit(SOCKET_EVENTS.SEAT_SOLD, { seatIds });
  }
}
