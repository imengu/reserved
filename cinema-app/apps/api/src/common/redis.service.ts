import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

@Injectable()
export class RedisService implements OnModuleDestroy {
  private readonly url: string;
  private readonly client: Redis;
  private readonly subscriber: Redis;

  constructor(config: ConfigService) {
    this.url = config.get<string>('REDIS_URL', 'redis://localhost:6379');
    this.client = new Redis(this.url);
    this.subscriber = new Redis(this.url);
  }

  onModuleDestroy() {
    this.client.disconnect();
    this.subscriber.disconnect();
  }

  getClient(): Redis {
    return this.client;
  }

  getSubscriber(): Redis {
    return this.subscriber;
  }

  /** Creates a fresh dedicated connection — use for adapters that need exclusive ownership. */
  createConnection(): Redis {
    return new Redis(this.url);
  }

  async set(key: string, value: string, ttlMs?: number): Promise<void> {
    if (ttlMs) {
      await this.client.set(key, value, 'PX', ttlMs);
    } else {
      await this.client.set(key, value);
    }
  }

  async setNx(key: string, value: string, ttlMs: number): Promise<boolean> {
    const result = await (this.client as any).set(key, value, 'PX', ttlMs, 'NX');
    return result === 'OK';
  }

  async get(key: string): Promise<string | null> {
    return this.client.get(key);
  }

  async del(...keys: string[]): Promise<void> {
    if (keys.length > 0) await this.client.del(...keys);
  }

  async expire(key: string, ttlMs: number): Promise<void> {
    await this.client.pexpire(key, ttlMs);
  }

  async delIfOwner(key: string, ownerId: string): Promise<boolean> {
    const script = `
      if redis.call("GET", KEYS[1]) == ARGV[1] then
        return redis.call("DEL", KEYS[1])
      else
        return 0
      end
    `;
    const result = await this.client.eval(script, 1, key, ownerId);
    return result === 1;
  }
}
