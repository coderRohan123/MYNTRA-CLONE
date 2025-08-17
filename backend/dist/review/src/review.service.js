"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReviewService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const review_entity_1 = require("./entities/review.entity");
const microservices_1 = require("@nestjs/microservices");
const microservices_2 = require("@nestjs/microservices");
let ReviewService = class ReviewService {
    reviewRepository;
    orderClient;
    profileClient;
    constructor(reviewRepository) {
        this.reviewRepository = reviewRepository;
        this.orderClient = microservices_2.ClientProxyFactory.create({
            transport: microservices_2.Transport.REDIS,
            options: { url: process.env.REDIS_URL || 'redis://localhost:6379' },
        });
        this.profileClient = microservices_2.ClientProxyFactory.create({
            transport: microservices_2.Transport.REDIS,
            options: { url: process.env.REDIS_URL || 'redis://localhost:6379' },
        });
    }
    async createReview(data) {
        try {
            if (data.rating < 1 || data.rating > 5) {
                throw new microservices_1.RpcException('Rating must be between 1 and 5');
            }
            const existingReview = await this.reviewRepository.findOne({
                where: {
                    userId: data.userId,
                    productId: data.productId,
                    deletedAt: (0, typeorm_2.IsNull)(),
                },
            });
            if (existingReview) {
                throw new microservices_1.RpcException('You have already reviewed this product');
            }
            let userName = 'User';
            try {
                const profile = await this.profileClient.send({ cmd: 'get-profile' }, { userId: data.userId }).toPromise();
                if (profile && profile.firstName && profile.lastName) {
                    userName = `${profile.firstName} ${profile.lastName}`;
                }
                else if (profile && profile.firstName) {
                    userName = profile.firstName;
                }
            }
            catch (err) {
            }
            const review = this.reviewRepository.create({
                userId: data.userId,
                productId: data.productId,
                rating: data.rating,
                comment: data.comment,
                userName,
            });
            return await this.reviewRepository.save(review);
        }
        catch (error) {
            if (error instanceof microservices_1.RpcException)
                throw error;
            throw new microservices_1.RpcException('Failed to create review: ' + error.message);
        }
    }
    async getReviewById(reviewId) {
        try {
            const review = await this.reviewRepository.findOne({
                where: { id: reviewId, deletedAt: (0, typeorm_2.IsNull)() },
            });
            if (!review) {
                throw new microservices_1.RpcException('Review not found');
            }
            return review;
        }
        catch (error) {
            if (error instanceof microservices_1.RpcException)
                throw error;
            throw new microservices_1.RpcException('Failed to get review: ' + error.message);
        }
    }
    async getProductReviews(productId, page = 1, limit = 20) {
        try {
            const skip = (page - 1) * limit;
            const [reviews, total] = await this.reviewRepository.findAndCount({
                where: { productId, deletedAt: (0, typeorm_2.IsNull)() },
                order: { createdAt: 'DESC' },
                skip,
                take: limit,
            });
            const allReviews = await this.reviewRepository.find({
                where: { productId, deletedAt: (0, typeorm_2.IsNull)() },
            });
            const totalRating = allReviews.reduce((sum, review) => sum + review.rating, 0);
            const averageRating = allReviews.length > 0 ? Math.round((totalRating / allReviews.length) * 10) / 10 : 0;
            return { reviews, total, averageRating, page, limit };
        }
        catch (error) {
            throw new microservices_1.RpcException('Failed to get product reviews: ' + error.message);
        }
    }
    async getUserReviews(userId) {
        try {
            return await this.reviewRepository.find({
                where: { userId, deletedAt: (0, typeorm_2.IsNull)() },
                order: { createdAt: 'DESC' },
            });
        }
        catch (error) {
            throw new microservices_1.RpcException('Failed to get user reviews: ' + error.message);
        }
    }
    async getProductRatingSummary(productId) {
        try {
            const stats = await this.getProductReviews(productId);
            const recentReviews = await this.reviewRepository.find({
                where: { productId, deletedAt: (0, typeorm_2.IsNull)() },
                order: { createdAt: 'DESC' },
                take: 5,
            });
            return {
                averageRating: stats.averageRating,
                totalReviews: stats.total,
                ratingDistribution: {},
                recentReviews,
            };
        }
        catch (error) {
            throw new microservices_1.RpcException('Failed to get product rating summary: ' + error.message);
        }
    }
    async hasUserReviewed(userId, productId) {
        try {
            const review = await this.reviewRepository.findOne({
                where: {
                    userId,
                    productId,
                    deletedAt: (0, typeorm_2.IsNull)(),
                },
            });
            return !!review;
        }
        catch (error) {
            return false;
        }
    }
    async getUserProductReview(userId, productId) {
        try {
            return await this.reviewRepository.findOne({
                where: {
                    userId,
                    productId,
                    deletedAt: (0, typeorm_2.IsNull)(),
                },
            });
        }
        catch (error) {
            return null;
        }
    }
    async getAllReviews() {
        try {
            return await this.reviewRepository.find({
                where: { deletedAt: (0, typeorm_2.IsNull)() },
                order: { createdAt: 'DESC' },
            });
        }
        catch (error) {
            throw new microservices_1.RpcException('Failed to get all reviews: ' + error.message);
        }
    }
    async hardDeleteReview(reviewId) {
        try {
            const review = await this.getReviewById(reviewId);
            await this.reviewRepository.remove(review);
        }
        catch (error) {
            if (error instanceof microservices_1.RpcException)
                throw error;
            throw new microservices_1.RpcException('Failed to delete review: ' + error.message);
        }
    }
    async getReviewStats() {
        try {
            const totalReviews = await this.reviewRepository.count({
                where: { deletedAt: (0, typeorm_2.IsNull)() },
            });
            const avgResult = await this.reviewRepository
                .createQueryBuilder('review')
                .select('AVG(review.rating)', 'averageRating')
                .where('review.deletedAt IS NULL')
                .getRawOne();
            const averageRating = parseFloat(avgResult.averageRating) || 0;
            const thisMonth = new Date();
            thisMonth.setDate(1);
            thisMonth.setHours(0, 0, 0, 0);
            const reviewsThisMonth = await this.reviewRepository.count({
                where: {
                    createdAt: thisMonth,
                    deletedAt: (0, typeorm_2.IsNull)(),
                },
            });
            const topRatedProducts = await this.reviewRepository
                .createQueryBuilder('review')
                .select('review.productId', 'productId')
                .addSelect('AVG(review.rating)', 'averageRating')
                .addSelect('COUNT(*)', 'reviewCount')
                .where('review.deletedAt IS NULL')
                .groupBy('review.productId')
                .having('COUNT(*) >= 5')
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
        }
        catch (error) {
            throw new microservices_1.RpcException('Failed to get review stats: ' + error.message);
        }
    }
};
exports.ReviewService = ReviewService;
exports.ReviewService = ReviewService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(review_entity_1.Review)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], ReviewService);
//# sourceMappingURL=review.service.js.map