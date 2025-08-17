import { NestFactory } from '@nestjs/core';
import { CatalogModule } from './catalog.module';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    CatalogModule,
    {
      transport: Transport.REDIS,
      options: {
        url: 'redis://localhost:6379',
      } as any,
    },
  );
  await app.listen();
}

bootstrap();
