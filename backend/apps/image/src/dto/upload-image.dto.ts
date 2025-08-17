import { IsString, IsEnum, IsOptional, IsBoolean, IsNumber, MaxLength } from 'class-validator';
import { EntityType } from '../entities/image.entity';

export class UploadImageDto {
  @IsString()
  entityId: string;

  @IsEnum(EntityType)
  entityType: EntityType;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  altText?: string;

  @IsOptional()
  @IsString()
  caption?: string;

  @IsOptional()
  @IsBoolean()
  isPrimary?: boolean;

  @IsOptional()
  @IsNumber()
  sortOrder?: number;
}

export class UploadProductImagesDto {
  @IsString()
  productId: string;

  @IsOptional()
  @IsString()
  @MaxLength(255)
  altText?: string;

  @IsOptional()
  @IsString()
  caption?: string;

  @IsOptional()
  @IsBoolean()
  isPrimary?: boolean;

  @IsOptional()
  @IsNumber()
  sortOrder?: number;
} 