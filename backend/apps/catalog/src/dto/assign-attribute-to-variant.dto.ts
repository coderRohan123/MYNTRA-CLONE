import { IsString } from 'class-validator';

export class AssignAttributeToVariantDto {
  @IsString()
  variantId: string;

  @IsString()
  attributeId: string;

  @IsString()
  attributeValueId: string;
} 