import { ReviewService } from './review.service';
export declare class ReviewController {
    private readonly reviewService;
    constructor(reviewService: ReviewService);
    createReview(data: {
        userId: string;
        productId: string;
        rating: number;
        comment?: string;
    }): Promise<import("./entities/review.entity").Review>;
    getProductReviews(data: {
        productId: string;
        page?: number;
        limit?: number;
    }): Promise<{
        reviews: import("./entities/review.entity").Review[];
        total: number;
        averageRating: number;
        page: number;
        limit: number;
    }>;
    getUserReviews(data: {
        userId: string;
    }): Promise<import("./entities/review.entity").Review[]>;
    hasUserReviewed(data: {
        userId: string;
        productId: string;
    }): Promise<boolean>;
    getAllReviews(): Promise<import("./entities/review.entity").Review[]>;
    hardDeleteReview(data: {
        reviewId: string;
    }): Promise<{
        message: string;
    }>;
}
