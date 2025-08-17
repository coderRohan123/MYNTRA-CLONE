import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import { Review } from './entities/review.entity';
import { RpcException } from '@nestjs/microservices';
import { ClientProxy, ClientProxyFactory, Transport } from '@nestjs/microservices';
import { RedisOptions } from '@nestjs/microservices/interfaces';

@Injectable()
export class ReviewService {
  private orderClient: ClientProxy;
  private profileClient: ClientProxy;

  constructor(
    @InjectRepository(Review)
    private reviewRepository: Repository<Review>,
  ) {
    this.orderClient = ClientProxyFactory.create({
      transport: Transport.REDIS,
      options: { url: process.env.REDIS_URL || 'redis://localhost:6379' },
    } as RedisOptions);
    this.profileClient = ClientProxyFactory.create({
      transport: Transport.REDIS,
      options: { url: process.env.REDIS_URL || 'redis://localhost:6379' },
    } as RedisOptions);
  }

  // Create a new review
  async createReview(data: {
    userId: string;
    productId: string;
    rating: number;
    comment?: string;
  }): Promise<Review> {
    try {
      // Validate rating (1-5 stars)
      if (data.rating < 1 || data.rating > 5) {
        throw new RpcException('Rating must be between 1 and 5');
      }

      // Check if user already reviewed this product
      const existingReview = await this.reviewRepository.findOne({
        where: {
          userId: data.userId,
          productId: data.productId,
          deletedAt: IsNull(),
        },
      });

      if (existingReview) {
        throw new RpcException('You have already reviewed this product');
      }

      // Fetch user name from profile service
      let userName = 'User';
      try {
        const profile: any = await this.profileClient.send({ cmd: 'get-profile' }, { userId: data.userId }).toPromise();
        if (profile && profile.firstName && profile.lastName) {
          userName = `${profile.firstName} ${profile.lastName}`;
        } else if (profile && profile.firstName) {
          userName = profile.firstName;
        }
      } catch (err) {
        // Fallback to 'User' if profile service fails
      }

      // Create new review
      const review = this.reviewRepository.create({
        userId: data.userId,
        productId: data.productId,
        rating: data.rating,
        comment: data.comment,
        userName,
      });

      return await this.reviewRepository.save(review);
    } catch (error) {
      if (error instanceof RpcException) throw error;
      throw new RpcException('Failed to create review: ' + error.message);
    }
  }

  // Get review by ID
  async getReviewById(reviewId: string): Promise<Review> {
    try {
      const review = await this.reviewRepository.findOne({
        where: { id: reviewId, deletedAt: IsNull() },
      });

      if (!review) {
        throw new RpcException('Review not found');
      }

      return review;
    } catch (error) {
      if (error instanceof RpcException) throw error;
      throw new RpcException('Failed to get review: ' + error.message);
    }
  }

  // Get reviews for a product
  async getProductReviews(productId: string, page = 1, limit = 20): Promise<{
    reviews: Review[];
    total: number;
    averageRating: number;
    page: number;
    limit: number;
  }> {
    try {
      const skip = (page - 1) * limit;
      const [reviews, total] = await this.reviewRepository.findAndCount({
        where: { productId, deletedAt: IsNull() },
        order: { createdAt: 'DESC' },
        skip,
        take: limit,
      });

      // Calculate average rating (for all reviews, not just this page)
      const allReviews = await this.reviewRepository.find({
        where: { productId, deletedAt: IsNull() },
      });
      const totalRating = allReviews.reduce((sum, review) => sum + review.rating, 0);
      const averageRating = allReviews.length > 0 ? Math.round((totalRating / allReviews.length) * 10) / 10 : 0;

      return { reviews, total, averageRating, page, limit };
    } catch (error) {
      throw new RpcException('Failed to get product reviews: ' + error.message);
    }
  }

  // Get user's reviews
  async getUserReviews(userId: string): Promise<Review[]> {
    try {
      return await this.reviewRepository.find({
        where: { userId, deletedAt: IsNull() },
        order: { createdAt: 'DESC' },
      });
    } catch (error) {
      throw new RpcException('Failed to get user reviews: ' + error.message);
    }
  }

  // Get product rating summary
  async getProductRatingSummary(productId: string): Promise<{
    averageRating: number;
    totalReviews: number;
    ratingDistribution: Record<number, number>;
    recentReviews: Review[];
  }> {
    try {
      // Get basic stats
      const stats = await this.getProductReviews(productId);

      // Get recent reviews
      const recentReviews = await this.reviewRepository.find({
        where: { productId, deletedAt: IsNull() },
        order: { createdAt: 'DESC' },
        take: 5,
      });

      return {
        averageRating: stats.averageRating,
        totalReviews: stats.total,
        ratingDistribution: {},
        recentReviews,
      };
    } catch (error) {
      throw new RpcException('Failed to get product rating summary: ' + error.message);
    }
  }

  // Check if user has reviewed product
  async hasUserReviewed(userId: string, productId: string): Promise<boolean> {
    try {
      const review = await this.reviewRepository.findOne({
        where: {
          userId,
          productId,
          deletedAt: IsNull(),
        },
      });

      return !!review;
    } catch (error) {
      return false;
    }
  }

  // Get user's review for a product
  async getUserProductReview(userId: string, productId: string): Promise<Review | null> {
    try {
      return await this.reviewRepository.findOne({
        where: {
          userId,
          productId,
          deletedAt: IsNull(),
        },
      });
    } catch (error) {
      return null;
    }
  }

  // Admin: Get all reviews
  async getAllReviews(): Promise<Review[]> {
    try {
      return await this.reviewRepository.find({
        where: { deletedAt: IsNull() },
        order: { createdAt: 'DESC' },
      });
    } catch (error) {
      throw new RpcException('Failed to get all reviews: ' + error.message);
    }
  }

  // Admin: Hard delete review
  async hardDeleteReview(reviewId: string): Promise<void> {
    try {
      const review = await this.getReviewById(reviewId);
      await this.reviewRepository.remove(review);
    } catch (error) {
      if (error instanceof RpcException) throw error;
      throw new RpcException('Failed to delete review: ' + error.message);
    }
  }

  // Get review statistics
  async getReviewStats(): Promise<{
    totalReviews: number;
    averageRating: number;
    reviewsThisMonth: number;
    topRatedProducts: Array<{ productId: string; averageRating: number; reviewCount: number }>;
  }> {
    try {
      // Total reviews
      const totalReviews = await this.reviewRepository.count({
        where: { deletedAt: IsNull() },
      });

      // Average rating
      const avgResult = await this.reviewRepository
        .createQueryBuilder('review')
        .select('AVG(review.rating)', 'averageRating')
        .where('review.deletedAt IS NULL')
        .getRawOne();

      const averageRating = parseFloat(avgResult.averageRating) || 0;

      // Reviews this month
      const thisMonth = new Date();
      thisMonth.setDate(1);
      thisMonth.setHours(0, 0, 0, 0);

      const reviewsThisMonth = await this.reviewRepository.count({
        where: {
          createdAt: thisMonth,
          deletedAt: IsNull(),
        },
      });

      // Top rated products
      const topRatedProducts = await this.reviewRepository
        .createQueryBuilder('review')
        .select('review.productId', 'productId')
        .addSelect('AVG(review.rating)', 'averageRating')
        .addSelect('COUNT(*)', 'reviewCount')
        .where('review.deletedAt IS NULL')
        .groupBy('review.productId')
        .having('COUNT(*) >= 5') // At least 5 reviews
        .orderBy('AVG(review.rating)', 'DESC')
        .addOrderBy('COUNT(*)', 'DESC')
        .limit(10)
        .getRawMany();

      return {
        totalReviews,
        averageRating: Math.round(averageRating * 10) / 10,
        reviewsThisMonth,
        topRatedProducts: topRatedProducts.map(item => ({
          productId: item.productId,
          averageRating: Math.round(parseFloat(item.averageRating) * 10) / 10,
          reviewCount: parseInt(item.reviewCount),
        })),
      };
    } catch (error) {
      throw new RpcException('Failed to get review stats: ' + error.message);
    }
  }
}
