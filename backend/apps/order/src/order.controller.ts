import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { OrderService } from './order.service';

@Controller()
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @MessagePattern('order.create')
  async createOrder(@Payload() data: any) {
    return this.orderService.createOrder(data);
  }

  @MessagePattern('order.list')
  async listOrders(@Payload() data: any) {
    return this.orderService.listOrders(data);
  }

  @MessagePattern('order.get')
  async getOrder(@Payload() data: any) {
    return this.orderService.getOrder(data);
  }

  @MessagePattern('order.get-enriched')
  async getEnrichedOrder(@Payload() data: any) {
    return this.orderService.getEnrichedOrder(data);
  }

  @MessagePattern('order.update-status')
  async updateOrderStatus(@Payload() data: any) {
    return this.orderService.updateOrderStatus(data);
  }

  @MessagePattern('order.pay')
  async payOrder(@Payload() data: any) {
    return this.orderService.payOrder(data);
  }

  @MessagePattern('order.refund')
  async refundOrder(@Payload() data: any) {
    return this.orderService.refundOrder(data);
  }

  @MessagePattern({ cmd: 'has-user-ordered-product' })
  async hasUserOrderedProduct(@Payload() data: { userId: string; productId: string }) {
    return this.orderService.hasUserOrderedProduct(data.userId, data.productId);
  }

  @MessagePattern('get-user-purchased-products')
  async getUserPurchasedProducts(@Payload() data: { userId: string }) {
    return this.orderService.getUserPurchasedProducts(data.userId);
  }
}
