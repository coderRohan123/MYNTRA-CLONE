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
exports.ReviewController = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const review_service_1 = require("./review.service");
let ReviewController = class ReviewController {
    reviewService;
    constructor(reviewService) {
        this.reviewService = reviewService;
    }
    async createReview(data) {
        return this.reviewService.createReview(data);
    }
    async getProductReviews(data) {
        return this.reviewService.getProductReviews(data.productId, data.page, data.limit);
    }
    async getUserReviews(data) {
        return this.reviewService.getUserReviews(data.userId);
    }
    async hasUserReviewed(data) {
        return this.reviewService.hasUserReviewed(data.userId, data.productId);
    }
    async getAllReviews() {
        return this.reviewService.getAllReviews();
    }
    async hardDeleteReview(data) {
        await this.reviewService.hardDeleteReview(data.reviewId);
        return { message: 'Review hard deleted successfully' };
    }
};
exports.ReviewController = ReviewController;
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'create-review' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ReviewController.prototype, "createReview", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'get-product-reviews' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ReviewController.prototype, "getProductReviews", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'get-user-reviews' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ReviewController.prototype, "getUserReviews", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'has-user-reviewed' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ReviewController.prototype, "hasUserReviewed", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'get-all-reviews' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ReviewController.prototype, "getAllReviews", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'hard-delete-review' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ReviewController.prototype, "hardDeleteReview", null);
exports.ReviewController = ReviewController = __decorate([
    (0, common_1.Controller)(),
    (0, common_1.UsePipes)(new common_1.ValidationPipe({ transform: true })),
    __metadata("design:paramtypes", [review_service_1.ReviewService])
], ReviewController);
//# sourceMappingURL=review.controller.js.map