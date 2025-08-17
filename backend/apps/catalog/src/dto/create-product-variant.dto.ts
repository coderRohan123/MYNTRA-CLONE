import { IsString, IsOptional, IsNumberString, IsInt } from 'class-validator';

export class CreateProductVariantDto {
  @IsString()
  productId: string;

  @IsOptional()
  @IsString()
  sku?: string;

  @IsNumberString()
  price: string;

  @IsInt()
  stockQuantity: number;
} 