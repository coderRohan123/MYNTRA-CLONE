import { IsString, IsEnum, IsNumber, IsOptional, IsDateString, Min, Max, IsPositive, ValidateIf } from 'class-validator';

export class CreateDiscountDto {
  @IsString()
  code: string;

  @IsEnum(['percentage', 'fixed'])
  type: 'percentage' | 'fixed';

  @IsNumber()
  @IsPositive()
  @Min(0.01)
  @ValidateIf((o) => o.type === 'percentage')
  @Max(100, { message: 'Percentage discount cannot exceed 100%' })
  @ValidateIf((o) => o.type === 'fixed')
  @Max(1000000, { message: 'Fixed discount cannot exceed 1,000,000' })
  value: number;

  @IsOptional()
  @IsNumber()
  productId?: number;

  @IsOptional()
  @IsNumber()
  categoryId?: number;

  @IsOptional()
  @IsNumber()
  subcategoryId?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  minPurchaseAmount?: number;

  @IsOptional()
  @IsNumber()
  @Min(1)
  usageLimit?: number;

  @IsOptional()
  @IsDateString()
  expiresAt?: string;

  @IsOptional()
  @IsNumber()
  perUserLimit?: number;

  @IsOptional()
  @IsNumber()
  @Min(1)
  maxUnitsPerItem?: number;
} 