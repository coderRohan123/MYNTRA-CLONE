import { NestFactory } from '@nestjs/core';
import { WishlistModule } from './wishlist.module';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    WishlistModule,
    {
      transport: Transport.REDIS,
      options: {
        url: process.env.REDIS_URL || 'redis://localhost:6379',
      } as any,
    },
  );
  await app.listen();
}

bootstrap();
