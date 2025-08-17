import { Repository } from 'typeorm';
import { Discount } from './entities/discount.entity';
import { UserDiscountUsage } from './entities/user-discount-usage.entity';
import { CreateDiscountDto } from './dto/create-discount.dto';
import { UpdateDiscountDto } from './dto/update-discount.dto';
import { ValidateDiscountDto } from './dto/validate-discount.dto';
export declare class DiscountService {
    private discountRepository;
    private userDiscountUsageRepository;
    constructor(discountRepository: Repository<Discount>, userDiscountUsageRepository: Repository<UserDiscountUsage>);
    create(createDiscountDto: CreateDiscountDto): Promise<Discount>;
    findAll(): Promise<Discount[]>;
    findOne(id: string): Promise<Discount>;
    findByCode(code: string): Promise<Discount>;
    update(id: string, updateDiscountDto: UpdateDiscountDto): Promise<Discount>;
    remove(id: string): Promise<void>;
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
    applyDiscount(discountId: string, userId: string): Promise<void>;
    getActiveDiscounts(): Promise<Discount[]>;
    getExpiredDiscounts(): Promise<Discount[]>;
    getUserDiscountUsage(userId: string): Promise<UserDiscountUsage[]>;
    getDiscountStats(id: string): Promise<{
        totalUsage: number;
        uniqueUsers: number;
        averageUsagePerUser: number;
    }>;
}
