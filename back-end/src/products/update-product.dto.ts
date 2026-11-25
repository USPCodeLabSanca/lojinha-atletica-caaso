import { Transform, Type } from 'class-transformer';
import {
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

const trimString = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class UpdateProductDto {
  @Transform(trimString)
  @IsOptional()
  @IsString()
  @MaxLength(150)
  name?: string;

  @Transform(trimString)
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  price?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  stock?: number;

  @Transform(trimString)
  @IsOptional()
  @IsString()
  @MaxLength(2048)
  imageUrl?: string;

  @Transform(trimString)
  @IsOptional()
  @IsString()
  @MaxLength(100)
  category?: string;
}