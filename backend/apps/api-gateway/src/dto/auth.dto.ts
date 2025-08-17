
import { IsEmail, IsString, MinLength, Matches, IsOptional } from 'class-validator';

export class RegisterUserDto {
  
  @IsEmail({}, { message: 'Please provide a valid email address' })
  email: string;

 
  @IsString()
  @MinLength(8, { message: 'Password must be at least 8 characters long' })
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, {
    message: 'Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'
  })
  password: string;
}

export class LoginUserDto {
 
  @IsEmail({}, { message: 'Please provide a valid email address' })
  email: string;

 
  @IsString({ message: 'Password must be a string' })
  @MinLength(1, { message: 'Password is required' })
  password: string;
}

export class RefreshTokenDto {
 
  @IsString()
  refreshToken: string;
}

export class CreateRoleDto {
 
  @IsString()
  name: string;

 
  @IsOptional()
  @IsString()
  description?: string;
}

export class AssignRoleDto {
 
  @IsString()
  userId: string;


  @IsString()
  roleId: string;
}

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

export class ChangePasswordDto {
  
  @IsString()
  userId: string;

  
  @IsString({ message: 'Current password must be a string' })
  oldPassword: string;


  @IsString()
  @MinLength(8, { message: 'New password must be at least 8 characters long' })
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, {
    message: 'New password must contain at least one uppercase letter, one lowercase letter, one number, and one special character'
  })
  newPassword: string;
}

export class RevokeTokenDto {
  
  @IsString()
  refreshToken: string;
}

// Response DTOs
export class AuthResponseDto {
  
  accessToken: string;

  
  refreshToken: string;

  
  user: {
    id: string;
    email: string;
    roles: string[];
  };
}

export class UserDto {
  
  id: string;

  
  email: string;

  
  roles: string[];


  createdAt: Date;
}

export class RoleDto {
  
  id: string;

  
  name: string;

  
  description: string;

  
  createdAt: Date;
} 