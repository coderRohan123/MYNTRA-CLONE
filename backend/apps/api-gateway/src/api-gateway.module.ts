import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { ApiGatewayController } from './api-gateway.controller';
import { ApiGatewayService } from './api-gateway.service';

const redisHost = 'localhost';
const redisPort = parseInt('6379', 10);

@Module({
  imports: [
    ClientsModule.register([
      {
        name: 'AUTH_SERVICE',
        transport: Transport.REDIS,
        options: { host: redisHost, port: redisPort },
      },
      {
        name: 'PROFILE_SERVICE',
        transport: Transport.REDIS,
        options: { host: redisHost, port: redisPort },
      },
      {
        name: 'CATALOG_SERVICE',
        transport: Transport.REDIS,
        options: { host: redisHost, port: redisPort },
      },
      {
        name: 'WISHLIST_SERVICE',
        transport: Transport.REDIS,
        options: { host: redisHost, port: redisPort },
      },
      {
        name: 'DISCOUNT_SERVICE',
        transport: Transport.REDIS,
        options: { host: redisHost, port: redisPort },
      },
      {
        name: 'CART_SERVICE',
        transport: Transport.REDIS,
        options: { host: redisHost, port: redisPort },
      },
      {
        name: 'ORDER_SERVICE',
        transport: Transport.REDIS,
        options: { host: redisHost, port: redisPort },
      },
      {
        name: 'REVIEW_SERVICE',
        transport: Transport.REDIS,
        options: { host: redisHost, port: redisPort },
      },
      {
        name: 'IMAGE_SERVICE',
        transport: Transport.REDIS,
        options: { host: redisHost, port: redisPort },
      },
      {
        name: 'NOTIFICATION_SERVICE',
        transport: Transport.REDIS,
        options: { host: redisHost, port: redisPort },
      },
      {
        name: 'PAYMENT_SERVICE',
        transport: Transport.REDIS,
        options: { host: redisHost, port: redisPort },
      },
    ]),
  ],
  controllers: [ApiGatewayController],
  providers: [ApiGatewayService],
})
export class ApiGatewayModule {}
