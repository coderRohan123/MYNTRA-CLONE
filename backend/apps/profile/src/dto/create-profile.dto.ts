import { IsString, IsOptional, IsEmail, IsPhoneNumber, MaxLength } from 'class-validator';

export class CreateProfileDto {
  @IsString()
  userId: string;

  @IsOptional()
  @IsEmail()
  @MaxLength(255)
  email?: string;

  @IsString()
  phone: string;

  @IsString()
  firstName: string;

  @IsString()
  lastName: string;

  @IsString()
  dateOfBirth: string;

  @IsString()
  gender: string;
} 