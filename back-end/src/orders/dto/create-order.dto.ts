import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsInt,
  IsNotEmpty,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';

/** Referência ao produto do catálogo e quantidade inteira de 1 a 999. */
export class OrderItemDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(128)
  productId: string;

  @IsInt()
  @Min(1)
  @Max(999)
  quantity: number;
}

/** Aceita de 1 a 100 itens; a unicidade dos produtos é validada pelo serviço. */
export class CreateOrderDto {
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(100)
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  items: OrderItemDto[];
}
