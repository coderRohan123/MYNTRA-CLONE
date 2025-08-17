import { 
  Controller,
  ValidationPipe,
  UsePipes
} from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { DiscountService } from './discount.service';
import { CreateDiscountDto } from './dto/create-discount.dto';
import { UpdateDiscountDto } from './dto/update-discount.dto';
import { ValidateDiscountDto } from './dto/validate-discount.dto';

@Controller()
@UsePipes(new ValidationPipe({ transform: true }))
export class DiscountController {
  constructor(private readonly discountService: DiscountService) {}

  // Microservice Message Handlers
  @MessagePattern({ cmd: 'create-discount' })
  async createDiscount(@Payload() createDiscountDto: CreateDiscountDto) {
    return this.discountService.create(createDiscountDto);
  }

  @MessagePattern({ cmd: 'list-discounts' })
  async listDiscounts() {
    return this.discountService.findAll();
  }

  @MessagePattern({ cmd: 'get-active-discounts' })
  async getActiveDiscounts() {
    return this.discountService.getActiveDiscounts();
  }

  @MessagePattern({ cmd: 'get-expired-discounts' })
  async getExpiredDiscounts() {
    return this.discountService.getExpiredDiscounts();
  }

  @MessagePattern({ cmd: 'get-discount' })
  async getDiscount(@Payload() data: { id: string }) {
    return this.discountService.findOne(data.id);
  }

  @MessagePattern({ cmd: 'get-discount-by-code' })
  async getDiscountByCode(@Payload() data: { code: string }) {
    return this.discountService.findByCode(data.code);
  }

  @MessagePattern({ cmd: 'get-discount-stats' })
  async getDiscountStats(@Payload() data: { id: string }) {
    return this.discountService.getDiscountStats(data.id);
  }

  @MessagePattern({ cmd: 'get-user-discount-usage' })
  async getUserDiscountUsage(@Payload() data: { userId: string }) {
    return this.discountService.getUserDiscountUsage(data.userId);
  }

  @MessagePattern({ cmd: 'validate-discount' })
  async validateDiscount(@Payload() validateDiscountDto: ValidateDiscountDto) {
    return this.discountService.validateDiscount(validateDiscountDto);
  }

  @MessagePattern({ cmd: 'apply-discount' })
  async applyDiscount(@Payload() data: { id: string; userId: string }) {
    await this.discountService.applyDiscount(data.id, data.userId);
    return { message: 'Discount applied successfully' };
  }

  @MessagePattern({ cmd: 'update-discount' })
  async updateDiscount(@Payload() data: { id: string; dto: UpdateDiscountDto }) {
    return this.discountService.update(data.id, data.dto);
  }

  @MessagePattern({ cmd: 'delete-discount' })
  async deleteDiscount(@Payload() data: { id: string }) {
    await this.discountService.remove(data.id);
    return { message: 'Discount deleted successfully' };
  }
}
