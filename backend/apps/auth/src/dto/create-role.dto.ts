import { IsString, IsOptional } from 'class-validator';

export class CreateRoleDto {
  // @IsString()
  // name: string;

  // @IsOptional()
  // @IsString()
  // description?: string;

  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;


} 