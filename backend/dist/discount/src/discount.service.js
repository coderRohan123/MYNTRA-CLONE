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
exports.DiscountService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const discount_entity_1 = require("./entities/discount.entity");
const user_discount_usage_entity_1 = require("./entities/user-discount-usage.entity");
let DiscountService = class DiscountService {
    discountRepository;
    userDiscountUsageRepository;
    constructor(discountRepository, userDiscountUsageRepository) {
        this.discountRepository = discountRepository;
        this.userDiscountUsageRepository = userDiscountUsageRepository;
    }
    async create(createDiscountDto) {
        const existingDiscount = await this.discountRepository.findOne({
            where: { code: createDiscountDto.code, deletedAt: (0, typeorm_2.IsNull)() }
        });
        if (existingDiscount) {
            throw new common_1.ConflictException('Discount code already exists');
        }
        const discount = new discount_entity_1.Discount();
        discount.code = createDiscountDto.code;
        discount.type = createDiscountDto.type;
        discount.value = createDiscountDto.value.toString();
        discount.productId = createDiscountDto.productId?.toString();
        discount.categoryId = createDiscountDto.categoryId?.toString();
        discount.minPurchaseAmount = createDiscountDto.minPurchaseAmount?.toString();
        discount.usageLimit = createDiscountDto.usageLimit;
        discount.expiresAt = createDiscountDto.expiresAt ? new Date(createDiscountDto.expiresAt) : undefined;
        discount.subcategoryId = createDiscountDto.subcategoryId?.toString();
        discount.perUserLimit = createDiscountDto.perUserLimit;
        return this.discountRepository.save(discount);
    }
    async findAll() {
        return this.discountRepository.find({
            where: { deletedAt: (0, typeorm_2.IsNull)() },
            order: { createdAt: 'DESC' }
        });
    }
    async findOne(id) {
        const discount = await this.discountRepository.findOne({
            where: { id, deletedAt: (0, typeorm_2.IsNull)() }
        });
        if (!discount) {
            throw new common_1.NotFoundException('Discount not found');
        }
        return discount;
    }
    async findByCode(code) {
        const discount = await this.discountRepository.findOne({
            where: { code, deletedAt: (0, typeorm_2.IsNull)() }
        });
        if (!discount) {
            throw new common_1.NotFoundException('Discount code not found');
        }
        return discount;
    }
    async update(id, updateDiscountDto) {
        const discount = await this.findOne(id);
        if (updateDiscountDto.code && updateDiscountDto.code !== discount.code) {
            const existingDiscount = await this.discountRepository.findOne({
                where: { code: updateDiscountDto.code, deletedAt: (0, typeorm_2.IsNull)() }
            });
            if (existingDiscount) {
                throw new common_1.ConflictException('Discount code already exists');
            }
        }
        if (updateDiscountDto.code)
            discount.code = updateDiscountDto.code;
        if (updateDiscountDto.type)
            discount.type = updateDiscountDto.type;
        if (updateDiscountDto.value)
            discount.value = updateDiscountDto.value.toString();
        if (updateDiscountDto.productId)
            discount.productId = updateDiscountDto.productId.toString();
        if (updateDiscountDto.categoryId)
            discount.categoryId = updateDiscountDto.categoryId.toString();
        if (updateDiscountDto.minPurchaseAmount)
            discount.minPurchaseAmount = updateDiscountDto.minPurchaseAmount.toString();
        if (updateDiscountDto.usageLimit !== undefined)
            discount.usageLimit = updateDiscountDto.usageLimit;
        if (updateDiscountDto.expiresAt) {
            discount.expiresAt = new Date(updateDiscountDto.expiresAt);
        }
        if (updateDiscountDto.subcategoryId)
            discount.subcategoryId = updateDiscountDto.subcategoryId.toString();
        if (updateDiscountDto.perUserLimit !== undefined)
            discount.perUserLimit = updateDiscountDto.perUserLimit;
        return this.discountRepository.save(discount);
    }
    async remove(id) {
        await this.discountRepository.delete(id);
    }
    async validateDiscount(validateDiscountDto) {
        try {
            const discount = await this.findByCode(validateDiscountDto.code);
            let totalDiscount = 0;
            let finalAmount = 0;
            let eligibleCount = 0;
            const items = (validateDiscountDto.items || []).map(item => {
                let discountApplied = false;
                let discountAmount = 0;
                let finalPrice = item.price * item.quantity;
                if ((discount.productId && String(item.productId) === String(discount.productId)) ||
                    (discount.categoryId && String(item.categoryId) === String(discount.categoryId)) ||
                    (discount.subcategoryId && String(item.subcategoryId) === String(discount.subcategoryId)) ||
                    (!discount.productId && !discount.categoryId && !discount.subcategoryId)) {
                    discountApplied = true;
                    eligibleCount++;
                    const maxUnits = discount.maxUnitsPerItem ?? 1;
                    const unitsWithDiscount = Math.min(item.quantity, maxUnits);
                    const unitsWithoutDiscount = item.quantity - unitsWithDiscount;
                    if (discount.type === 'percentage') {
                        discountAmount = item.price * unitsWithDiscount * (Number(discount.value) / 100);
                    }
                    else {
                        discountAmount = Math.min(Number(discount.value) * unitsWithDiscount, item.price * unitsWithDiscount);
                    }
                    finalPrice = (item.price * item.quantity) - discountAmount;
                    totalDiscount += discountAmount;
                }
                else {
                    finalPrice = item.price * item.quantity;
                }
                finalAmount += finalPrice;
                return {
                    productId: item.productId,
                    discountApplied,
                    discountAmount,
                    finalPrice
                };
            });
            let message = '';
            if (totalDiscount > 0) {
                if (eligibleCount === items.length) {
                    message = 'Discount applied to all items.';
                }
                else {
                    message = 'Discount applied to eligible items. Some items are not eligible for this code.';
                }
            }
            else {
                message = 'This code is only valid for eligible items. None of your cart items qualify for this discount.';
            }
            return {
                isValid: totalDiscount > 0,
                items,
                totalDiscount,
                finalAmount,
                message,
            };
        }
        catch (error) {
            let userMessage = 'Invalid discount code';
            if (error instanceof common_1.NotFoundException) {
                userMessage = 'This discount code does not exist or is expired.';
            }
            else if (error instanceof common_1.ConflictException) {
                userMessage = 'This discount code is not available.';
            }
            else if (typeof error.message === 'string') {
                userMessage = error.message;
            }
            return {
                isValid: false,
                items: [],
                totalDiscount: 0,
                finalAmount: 0,
                message: userMessage,
            };
        }
    }
    async applyDiscount(discountId, userId) {
        const discount = await this.findOne(discountId);
        discount.usedCount += 1;
        await this.discountRepository.save(discount);
        let userUsage = await this.userDiscountUsageRepository.findOne({
            where: {
                userId,
                discountId
            }
        });
        if (!userUsage) {
            userUsage = this.userDiscountUsageRepository.create({
                userId,
                discountId,
                usageCount: 1
            });
        }
        else {
            userUsage.usageCount += 1;
        }
        await this.userDiscountUsageRepository.save(userUsage);
    }
    async getActiveDiscounts() {
        const now = new Date();
        return this.discountRepository.find({
            where: [
                { expiresAt: (0, typeorm_2.IsNull)(), deletedAt: (0, typeorm_2.IsNull)() },
                { expiresAt: (0, typeorm_2.MoreThan)(now), deletedAt: (0, typeorm_2.IsNull)() }
            ],
            order: { createdAt: 'DESC' }
        });
    }
    async getExpiredDiscounts() {
        const now = new Date();
        return this.discountRepository.find({
            where: { expiresAt: (0, typeorm_2.LessThan)(now), deletedAt: (0, typeorm_2.IsNull)() },
            order: { expiresAt: 'DESC' }
        });
    }
    async getUserDiscountUsage(userId) {
        return this.userDiscountUsageRepository.find({
            where: { userId }
        });
    }
    async getDiscountStats(id) {
        const discount = await this.findOne(id);
        const totalUsage = discount.usedCount;
        const uniqueUsers = await this.userDiscountUsageRepository.count({
            where: { discountId: id }
        });
        const averageUsagePerUser = uniqueUsers > 0 ? totalUsage / uniqueUsers : 0;
        return {
            totalUsage,
            uniqueUsers,
            averageUsagePerUser
        };
    }
};
exports.DiscountService = DiscountService;
exports.DiscountService = DiscountService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(discount_entity_1.Discount)),
    __param(1, (0, typeorm_1.InjectRepository)(user_discount_usage_entity_1.UserDiscountUsage)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], DiscountService);
//# sourceMappingURL=discount.service.js.map