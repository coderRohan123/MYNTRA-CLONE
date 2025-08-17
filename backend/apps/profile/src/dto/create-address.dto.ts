import { IsString, IsOptional, IsBoolean, MaxLength } from 'class-validator';

export class CreateAddressDto {
  @IsString()
  profileId: string;

  @IsString()
  @MaxLength(255)
  street: string;

  @IsString()
  @MaxLength(100)
  city: string;

  @IsString()
  @MaxLength(100)
  state: string;

  @IsString()
  @MaxLength(20)
  zip: string;

  @IsString()
  @MaxLength(100)
  country: string;

  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;
} 