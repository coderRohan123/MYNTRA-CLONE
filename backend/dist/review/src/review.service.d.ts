import { Repository } from 'typeorm';
import { Review } from './entities/review.entity';
export declare class ReviewService {
    private reviewRepository;
    private orderClient;
    private profileClient;
    constructor(reviewRepository: Repository<Review>);
    createReview(data: {
        userId: string;
        productId: string;
        rating: number;
        comment?: string;
    }): Promise<Review>;
    getReviewById(reviewId: string): Promise<Review>;
    getProductReviews(productId: string, page?: number, limit?: number): Promise<{
        reviews: Review[];
        total: number;
        averageRating: number;
        page: number;
        limit: number;
    }>;
    getUserReviews(userId: string): Promise<Review[]>;
    getProductRatingSummary(productId: string): Promise<{
        averageRating: number;
        totalReviews: number;
        ratingDistribution: Record<number, number>;
        recentReviews: Review[];
    }>;
    hasUserReviewed(userId: string, productId: string): Promise<boolean>;
    getUserProductReview(userId: string, productId: string): Promise<Review | null>;
    getAllReviews(): Promise<Review[]>;
    hardDeleteReview(reviewId: string): Promise<void>;
    getReviewStats(): Promise<{
        totalReviews: number;
        averageRating: number;
        reviewsThisMonth: number;
        topRatedProducts: Array<{
            productId: string;
            averageRating: number;
            reviewCount: number;
        }>;
    }>;
}
