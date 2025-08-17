import { DiscountService } from './discount.service';
import { CreateDiscountDto } from './dto/create-discount.dto';
import { UpdateDiscountDto } from './dto/update-discount.dto';
import { ValidateDiscountDto } from './dto/validate-discount.dto';
export declare class DiscountController {
    private readonly discountService;
    constructor(discountService: DiscountService);
    createDiscount(createDiscountDto: CreateDiscountDto): Promise<import("./entities/discount.entity").Discount>;
    listDiscounts(): Promise<import("./entities/discount.entity").Discount[]>;
    getActiveDiscounts(): Promise<import("./entities/discount.entity").Discount[]>;
    getExpiredDiscounts(): Promise<import("./entities/discount.entity").Discount[]>;
    getDiscount(data: {
        id: string;
    }): Promise<import("./entities/discount.entity").Discount>;
    getDiscountByCode(data: {
        code: string;
    }): Promise<import("./entities/discount.entity").Discount>;
    getDiscountStats(data: {
        id: string;
    }): Promise<{
        totalUsage: number;
        uniqueUsers: number;
        averageUsagePerUser: number;
    }>;
    getUserDiscountUsage(data: {
        userId: string;
    }): Promise<import("./entities/user-discount-usage.entity").UserDiscountUsage[]>;
    validateDiscount(validateDiscountDto: ValidateDiscountDto): Promise<{
        isValid: boolean;
        items: Array<{
            productId: number;
            discountApplied: boolean;
            discountAmount: number;
            finalPrice: number;
        }>;
        totalDiscount: number;
        finalAmount: number;
        message?: string;
    }>;
    applyDiscount(data: {
        id: string;
        userId: string;
    }): Promise<{
        message: string;
    }>;
    updateDiscount(data: {
        id: string;
        dto: UpdateDiscountDto;
    }): Promise<import("./entities/discount.entity").Discount>;
    deleteDiscount(data: {
        id: string;
    }): Promise<{
        message: string;
    }>;
}
