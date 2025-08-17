import { IsString } from 'class-validator';

export class CreateAttributeValueDto {
  @IsString()
  attributeId: string;

  @IsString()
  value: string;
} 