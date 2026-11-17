import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  validate,
} from 'class-validator';

/**
 * Contrato mínimo do aviso: identificadores para consulta e valores em centavos.
 * Os dados financeiros definitivos vêm de payment_check, não deste corpo.
 */
export class InfinitePayWebhookDto {
  @IsUUID()
  order_nsu: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(256)
  transaction_nsu: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(256)
  invoice_slug: string;

  @IsInt()
  @Min(1)
  @Max(2_147_483_647)
  amount: number;

  @IsInt()
  @Min(1)
  @Max(2_147_483_647)
  paid_amount: number;

  @IsInt()
  @Min(1)
  @Max(12)
  installments: number;

  @IsIn(['pix', 'credit_card'])
  capture_method: 'pix' | 'credit_card';
}

/**
 * Remove campos extras para tolerar extensões do provedor sem mudar os DTOs
 * públicos. Não converte strings ou booleanos em valores monetários numéricos.
 */
@Injectable()
export class InfinitePayWebhookPipe implements PipeTransform<
  unknown,
  Promise<InfinitePayWebhookDto>
> {
  async transform(value: unknown): Promise<InfinitePayWebhookDto> {
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      throw new BadRequestException('Invalid InfinitePay webhook');
    }
    const dto = plainToInstance(InfinitePayWebhookDto, value);
    const errors = await validate(dto, {
      whitelist: true,
      forbidUnknownValues: true,
    });
    if (errors.length)
      throw new BadRequestException('Invalid InfinitePay webhook');
    return dto;
  }
}
