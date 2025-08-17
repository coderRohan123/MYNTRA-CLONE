import { IsString } from 'class-validator';

export class RemoveCartItemDto {
  @IsString()
  cartItemId: string;
} 