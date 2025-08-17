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
exports.DiscountController = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const discount_service_1 = require("./discount.service");
const create_discount_dto_1 = require("./dto/create-discount.dto");
const validate_discount_dto_1 = require("./dto/validate-discount.dto");
let DiscountController = class DiscountController {
    discountService;
    constructor(discountService) {
        this.discountService = discountService;
    }
    async createDiscount(createDiscountDto) {
        return this.discountService.create(createDiscountDto);
    }
    async listDiscounts() {
        return this.discountService.findAll();
    }
    async getActiveDiscounts() {
        return this.discountService.getActiveDiscounts();
    }
    async getExpiredDiscounts() {
        return this.discountService.getExpiredDiscounts();
    }
    async getDiscount(data) {
        return this.discountService.findOne(data.id);
    }
    async getDiscountByCode(data) {
        return this.discountService.findByCode(data.code);
    }
    async getDiscountStats(data) {
        return this.discountService.getDiscountStats(data.id);
    }
    async getUserDiscountUsage(data) {
        return this.discountService.getUserDiscountUsage(data.userId);
    }
    async validateDiscount(validateDiscountDto) {
        return this.discountService.validateDiscount(validateDiscountDto);
    }
    async applyDiscount(data) {
        await this.discountService.applyDiscount(data.id, data.userId);
        return { message: 'Discount applied successfully' };
    }
    async updateDiscount(data) {
        return this.discountService.update(data.id, data.dto);
    }
    async deleteDiscount(data) {
        await this.discountService.remove(data.id);
        return { message: 'Discount deleted successfully' };
    }
};
exports.DiscountController = DiscountController;
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'create-discount' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_discount_dto_1.CreateDiscountDto]),
    __metadata("design:returntype", Promise)
], DiscountController.prototype, "createDiscount", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'list-discounts' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], DiscountController.prototype, "listDiscounts", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'get-active-discounts' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], DiscountController.prototype, "getActiveDiscounts", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'get-expired-discounts' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], DiscountController.prototype, "getExpiredDiscounts", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'get-discount' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], DiscountController.prototype, "getDiscount", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'get-discount-by-code' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], DiscountController.prototype, "getDiscountByCode", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'get-discount-stats' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], DiscountController.prototype, "getDiscountStats", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'get-user-discount-usage' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], DiscountController.prototype, "getUserDiscountUsage", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'validate-discount' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [validate_discount_dto_1.ValidateDiscountDto]),
    __metadata("design:returntype", Promise)
], DiscountController.prototype, "validateDiscount", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'apply-discount' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], DiscountController.prototype, "applyDiscount", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'update-discount' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], DiscountController.prototype, "updateDiscount", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'delete-discount' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], DiscountController.prototype, "deleteDiscount", null);
exports.DiscountController = DiscountController = __decorate([
    (0, common_1.Controller)(),
    (0, common_1.UsePipes)(new common_1.ValidationPipe({ transform: true })),
    __metadata("design:paramtypes", [discount_service_1.DiscountService])
], DiscountController);
//# sourceMappingURL=discount.controller.js.map