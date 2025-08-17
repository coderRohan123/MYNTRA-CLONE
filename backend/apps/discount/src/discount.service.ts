import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan, MoreThan, IsNull } from 'typeorm';
import { Discount } from './entities/discount.entity';
import { UserDiscountUsage } from './entities/user-discount-usage.entity';
import { CreateDiscountDto } from './dto/create-discount.dto';
import { UpdateDiscountDto } from './dto/update-discount.dto';
import { ValidateDiscountDto } from './dto/validate-discount.dto';

@Injectable()
export class DiscountService {
  constructor(
    @InjectRepository(Discount)
    private discountRepository: Repository<Discount>,
    @InjectRepository(UserDiscountUsage)
    private userDiscountUsageRepository: Repository<UserDiscountUsage>,
  ) {
  }

  async create(createDiscountDto: CreateDiscountDto): Promise<Discount> {
    // Check if discount code already exists
    const existingDiscount = await this.discountRepository.findOne({
      where: { code: createDiscountDto.code, deletedAt: IsNull() }
    });

    if (existingDiscount) {
      throw new ConflictException('Discount code already exists');
    }

    const discount = new Discount();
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

  async findAll(): Promise<Discount[]> {
    return this.discountRepository.find({
      where: { deletedAt: IsNull() },
      order: { createdAt: 'DESC' }
    });
  }

  async findOne(id: string): Promise<Discount> {
    const discount = await this.discountRepository.findOne({
      where: { id, deletedAt: IsNull() }
    });

    if (!discount) {
      throw new NotFoundException('Discount not found');
    }

    return discount;
  }

  async findByCode(code: string): Promise<Discount> {
    const discount = await this.discountRepository.findOne({
      where: { code, deletedAt: IsNull() }
    });

    if (!discount) {
      throw new NotFoundException('Discount code not found');
    }

    return discount;
  }

  async update(id: string, updateDiscountDto: UpdateDiscountDto): Promise<Discount> {
    const discount = await this.findOne(id);

    // Check if new code conflicts with existing discount
    if (updateDiscountDto.code && updateDiscountDto.code !== discount.code) {
      const existingDiscount = await this.discountRepository.findOne({
        where: { code: updateDiscountDto.code, deletedAt: IsNull() }
      });

      if (existingDiscount) {
        throw new ConflictException('Discount code already exists');
      }
    }

    // Update fields with proper type conversion
    if (updateDiscountDto.code) discount.code = updateDiscountDto.code;
    if (updateDiscountDto.type) discount.type = updateDiscountDto.type;
    if (updateDiscountDto.value) discount.value = updateDiscountDto.value.toString();
    if (updateDiscountDto.productId) discount.productId = updateDiscountDto.productId.toString();
    if (updateDiscountDto.categoryId) discount.categoryId = updateDiscountDto.categoryId.toString();
    if (updateDiscountDto.minPurchaseAmount) discount.minPurchaseAmount = updateDiscountDto.minPurchaseAmount.toString();
    if (updateDiscountDto.usageLimit !== undefined) discount.usageLimit = updateDiscountDto.usageLimit;
    if (updateDiscountDto.expiresAt) {
      discount.expiresAt = new Date(updateDiscountDto.expiresAt);
    }
    if (updateDiscountDto.subcategoryId) discount.subcategoryId = updateDiscountDto.subcategoryId.toString();
    if (updateDiscountDto.perUserLimit !== undefined) discount.perUserLimit = updateDiscountDto.perUserLimit;

    return this.discountRepository.save(discount);
  }

  async remove(id: string): Promise<void> {
    await this.discountRepository.delete(id);
  }

  async validateDiscount(validateDiscountDto: ValidateDiscountDto): Promise<{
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
  }> {
    try {
      const discount = await this.findByCode(validateDiscountDto.code);
      let totalDiscount = 0;
      let finalAmount = 0;
      let eligibleCount = 0;
      const items = (validateDiscountDto.items || []).map(item => {
        let discountApplied = false;
        let discountAmount = 0;
        let finalPrice = item.price * item.quantity;
        // Check if discount applies to this item
        if (
          (discount.productId && String(item.productId) === String(discount.productId)) ||
          (discount.categoryId && String(item.categoryId) === String(discount.categoryId)) ||
          (discount.subcategoryId && String(item.subcategoryId) === String(discount.subcategoryId)) ||
          (!discount.productId && !discount.categoryId && !discount.subcategoryId) // global
        ) {
          discountApplied = true;
          eligibleCount++;
          const maxUnits = discount.maxUnitsPerItem ?? 1;
          const unitsWithDiscount = Math.min(item.quantity, maxUnits);
          const unitsWithoutDiscount = item.quantity - unitsWithDiscount;
          if (discount.type === 'percentage') {
            discountAmount = item.price * unitsWithDiscount * (Number(discount.value) / 100);
          } else {
            discountAmount = Math.min(Number(discount.value) * unitsWithDiscount, item.price * unitsWithDiscount);
          }
          finalPrice = (item.price * item.quantity) - discountAmount;
          totalDiscount += discountAmount;
        } else {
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
        } else {
          message = 'Discount applied to eligible items. Some items are not eligible for this code.';
        }
      } else {
        message = 'This code is only valid for eligible items. None of your cart items qualify for this discount.';
      }
      return {
        isValid: totalDiscount > 0,
        items,
        totalDiscount,
        finalAmount,
        message,
      };
    } catch (error) {
      let userMessage = 'Invalid discount code';
      if (error instanceof NotFoundException) {
        userMessage = 'This discount code does not exist or is expired.';
      } else if (error instanceof ConflictException) {
        userMessage = 'This discount code is not available.';
      } else if (typeof error.message === 'string') {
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

  async applyDiscount(discountId: string, userId: string): Promise<void> {
    const discount = await this.findOne(discountId);

    // Increment usage count
    discount.usedCount += 1;
    await this.discountRepository.save(discount);

    // Record user usage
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
    } else {
      userUsage.usageCount += 1;
    }

    await this.userDiscountUsageRepository.save(userUsage);
  }

  async getActiveDiscounts(): Promise<Discount[]> {
    const now = new Date();
    return this.discountRepository.find({
      where: [
        { expiresAt: IsNull(), deletedAt: IsNull() },
        { expiresAt: MoreThan(now), deletedAt: IsNull() }
      ],
      order: { createdAt: 'DESC' }
    });
  }

  async getExpiredDiscounts(): Promise<Discount[]> {
    const now = new Date();
    return this.discountRepository.find({
      where: { expiresAt: LessThan(now), deletedAt: IsNull() },
      order: { expiresAt: 'DESC' }
    });
  }

  async getUserDiscountUsage(userId: string): Promise<UserDiscountUsage[]> {
    return this.userDiscountUsageRepository.find({
      where: { userId }
    });
  }

  async getDiscountStats(id: string): Promise<{
    totalUsage: number;
    uniqueUsers: number;
    averageUsagePerUser: number;
  }> {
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
}
