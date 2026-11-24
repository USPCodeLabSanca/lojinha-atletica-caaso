import { Transform } from 'class-transformer';
import { IsEmail, Matches, MaxLength } from 'class-validator';

export class ForgotPasswordDto {
  @Transform(({ value }: { value: unknown }) => {
    if (typeof value === 'string') {
      return value.trim().toLowerCase();
    }
    return value;
  })
  
  @IsEmail()
  @MaxLength(254)
  @Matches(/^[^@\s]+@usp\.br$/, {
    message: 'É necessário utilizar um e-mail institucional @usp.br',
  })
  email!: string;
}