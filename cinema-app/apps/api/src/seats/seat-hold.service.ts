import { Injectable } from '@nestjs/common';
import { RedisService } from '../common/redis.service';

const HOLD_TTL_MS = 7 * 60 * 1000; // 7 minutes
const PAYMENT_EXTEND_MS = 5 * 60 * 1000; // 5 minutes extra during checkout

@Injectable()
export class SeatHoldService {
  constructor(private redis: RedisService) {}

  holdKey(sessionId: string, seatId: string) {
    return `hold:session:${sessionId}:seat:${seatId}`;
  }

  async acquire(sessionId: string, seatId: string, cartId: string): Promise<boolean> {
    return this.redis.setNx(this.holdKey(sessionId, seatId), cartId, HOLD_TTL_MS);
  }

  async release(sessionId: string, seatId: string, cartId: string): Promise<boolean> {
    return this.redis.delIfOwner(this.holdKey(sessionId, seatId), cartId);
  }

  async getHolder(sessionId: string, seatId: string): Promise<string | null> {
    return this.redis.get(this.holdKey(sessionId, seatId));
  }

  async isHeldByCart(sessionId: string, seatId: string, cartId: string): Promise<boolean> {
    const holder = await this.getHolder(sessionId, seatId);
    return holder === cartId;
  }

  async extendAll(sessionId: string, seatIds: string[], cartId: string): Promise<void> {
    for (const seatId of seatIds) {
      const key = this.holdKey(sessionId, seatId);
      const holder = await this.redis.get(key);
      if (holder === cartId) {
        await this.redis.expire(key, PAYMENT_EXTEND_MS);
      }
    }
  }

  async releaseAll(sessionId: string, seatIds: string[]): Promise<void> {
    const keys = seatIds.map((id) => this.holdKey(sessionId, id));
    if (keys.length > 0) await this.redis.del(...keys);
  }
}
