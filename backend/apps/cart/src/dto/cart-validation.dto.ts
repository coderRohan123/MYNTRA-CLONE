import { IsBoolean, IsArray, IsOptional, IsString } from 'class-validator';

export class CartValidationDto {
  @IsBoolean()
  valid: boolean;

  @IsArray()
  @IsString({ each: true })
  invalidItems: string[];

  @IsOptional()
  @IsString()
  message?: string;
} 