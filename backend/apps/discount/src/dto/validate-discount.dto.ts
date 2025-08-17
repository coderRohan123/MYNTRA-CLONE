import { IsString, IsNumber, IsOptional, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class DiscountItemDto {
  @IsNumber()
  productId: number;

  @IsOptional()
  @IsNumber()
  categoryId?: number;

  @IsOptional()
  @IsNumber()
  subcategoryId?: number;

  @IsNumber()
  price: number;

  @IsNumber()
  quantity: number;
}

export class ValidateDiscountDto {
  @IsString()
  code: string;

  @IsNumber()
  userId: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DiscountItemDto)
  items: DiscountItemDto[];
} 