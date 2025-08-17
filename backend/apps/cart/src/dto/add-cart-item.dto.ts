import { IsInt, IsOptional, IsPositive, IsString, IsNumberString, Min, Max } from 'class-validator';

export class AddCartItemDto {
  @IsString({ message: 'Product ID must be a string' })
  productId: string;

  @IsOptional()
  @IsString({ message: 'Variant ID must be a string' })
  variantId?: string;

  @IsInt({ message: 'Quantity must be an integer' })
  @IsPositive({ message: 'Quantity must be greater than 0' })
  @Min(1, { message: 'Quantity must be at least 1' })
  @Max(999, { message: 'Quantity cannot exceed 999' })
  quantity: number;

  @IsOptional()
  @IsNumberString({}, { message: 'Unit price must be a valid number' })
  unitPrice?: string;

  @IsOptional()
  @IsString({ message: 'Variant SKU must be a string' })
  variantSku?: string;
} 