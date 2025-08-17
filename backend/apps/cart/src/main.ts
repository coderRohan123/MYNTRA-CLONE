import { NestFactory } from '@nestjs/core';
import { CartModule } from './cart.module';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import * as dotenv from 'dotenv';
dotenv.config();


async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    CartModule,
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
