import { Controller, Get, Inject } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { Redis } from 'ioredis';
import { REDIS } from '../redis/redis.module';
import { Public } from '../auth/public.decorator';

@Controller('healthz')  
@Public()        
export class HealthController {
  constructor(private ds: DataSource, @Inject(REDIS) private redis: Redis) {}

  @Get()
  async check() {
    const dbOk    = await this.ds.query('SELECT 1').then(() => true).catch(() => false);
    const redisOk = await this.redis.ping().then(r => r === 'PONG').catch(() => false);
    return { ok: dbOk && redisOk, db: dbOk, redis: redisOk, time: new Date().toISOString() };
  }
}
