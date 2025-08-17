import { IsString, IsOptional, IsNumberString, IsInt, IsBoolean } from 'class-validator';

export class UpdateProductVariantDto {
  @IsString()
  variantId: string;

  @IsOptional()
  @IsString()
  sku?: string;

  @IsOptional()
  @IsNumberString()
  price?: string;

  @IsOptional()
  @IsInt()
  stockQuantity?: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsNumberString()
  originalPrice?: string;

  @IsOptional()
  @IsBoolean()
  isOnSale?: boolean;
} 