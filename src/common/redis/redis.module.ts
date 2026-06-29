import { Global, Module, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';
import { REDIS_CLIENT } from './redis.constants';

@Global()
@Module({
  providers: [
    {
      provide: REDIS_CLIENT,
      useFactory: (configService: ConfigService): Redis => {
        const logger = new Logger('RedisModule');

        const host = configService.get<string>('redis.host', 'localhost');
        const port = configService.get<number>('redis.port', 6379);

        logger.log(`Connecting to Redis at ${host}:${port}`);

        const client = new Redis({
          host,
          port,
          maxRetriesPerRequest: null, 
        });

        client.on('connect', () => {
          logger.log('Redis connection established.');
        });

        client.on('error', (err: Error) => {
          logger.error(`Redis connection error: ${err.message}`);
        });

        return client;
      },
      inject: [ConfigService],
    },
  ],
  exports: [REDIS_CLIENT],
})
export class RedisModule {}
