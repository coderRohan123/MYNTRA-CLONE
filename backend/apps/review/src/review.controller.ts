import { Controller, ValidationPipe, UsePipes } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { ReviewService } from './review.service';

@Controller()
@UsePipes(new ValidationPipe({ transform: true }))
export class ReviewController {
  constructor(private readonly reviewService: ReviewService) {}

  // Create review
  @MessagePattern({ cmd: 'create-review' })
  async createReview(@Payload() data: {
    userId: string;
    productId: string;
    rating: number;
    comment?: string;
  }) {
    return this.reviewService.createReview(data);
  }

  // Get product reviews
  @MessagePattern({ cmd: 'get-product-reviews' })
  async getProductReviews(@Payload() data: { productId: string; page?: number; limit?: number }) {
    return this.reviewService.getProductReviews(data.productId, data.page, data.limit);
  }

  // Get user reviews
  @MessagePattern({ cmd: 'get-user-reviews' })
  async getUserReviews(@Payload() data: { userId: string }) {
    return this.reviewService.getUserReviews(data.userId);
  }

  // Check if user has reviewed
  @MessagePattern({ cmd: 'has-user-reviewed' })
  async hasUserReviewed(@Payload() data: { userId: string; productId: string }) {
    return this.reviewService.hasUserReviewed(data.userId, data.productId);
  }

  // Get all reviews (admin)
  @MessagePattern({ cmd: 'get-all-reviews' })
  async getAllReviews() {
    return this.reviewService.getAllReviews();
  }

  // Admin: Hard delete review
  @MessagePattern({ cmd: 'hard-delete-review' })
  async hardDeleteReview(@Payload() data: { reviewId: string }) {
    await this.reviewService.hardDeleteReview(data.reviewId);
    return { message: 'Review hard deleted successfully' };
  }
}
