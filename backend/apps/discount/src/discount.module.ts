import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Discount } from './entities/discount.entity';
import { UserDiscountUsage } from './entities/user-discount-usage.entity';
import { DiscountController } from './discount.controller';
import { DiscountService } from './discount.service';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: process.env.DB_HOST || '127.0.0.1',
      port: parseInt(process.env.DB_PORT || '3306', 10),
      username: process.env.DB_USER || 'root',
      password: process.env.DB_PASS || '124242',
      database: process.env.DISCOUNT_DB_NAME || 'discountdb',
      entities: [Discount, UserDiscountUsage],
      synchronize: false, // Set to false in production
    }),
    TypeOrmModule.forFeature([Discount, UserDiscountUsage]),
  ],
  controllers: [DiscountController],
  providers: [DiscountService],
  exports: [DiscountService],
})
export class DiscountModule {}
