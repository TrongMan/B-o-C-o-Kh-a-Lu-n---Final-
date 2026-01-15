import { Module, Global } from '@nestjs/common';
import Redis, { Redis as RedisClient } from 'ioredis';

export const REDIS = Symbol('REDIS');

@Global()
@Module({
  providers: [
    {
      provide: REDIS,
      useFactory: () => {
        return new Redis({
          host: process.env.REDIS_HOST ?? 'localhost',
          port: +(process.env.REDIS_PORT ?? 6379),
          keyPrefix: 'traceqr:',
          lazyConnect: false,
        }) as RedisClient;
      },
    },
  ],
  exports: [REDIS],
})
export class RedisModule {}
