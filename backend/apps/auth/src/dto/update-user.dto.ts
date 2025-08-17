import { IsEmail, IsOptional, IsString } from 'class-validator';

export class UpdateUserDto {
   @IsString()
   userId: string;
   
  @IsOptional()
  @IsEmail({}, { message: 'Please provide a valid email address' })
  email?: string;

  @IsOptional()
  @IsString({ message: 'First name must be a string' })
  firstName?: string;

  @IsOptional()
  @IsString({ message: 'Last name must be a string' })
  lastName?: string;

} 