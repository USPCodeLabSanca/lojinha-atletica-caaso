import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';

@Injectable()
export class EmailService {
  private readonly resend: Resend;

  constructor(private readonly configService: ConfigService) {
    this.resend = new Resend(this.configService.getOrThrow<string>('RESEND_API_KEY'),);
  }

  async sendPasswordResetEmail(email: string, token: string): Promise<void> {
    const frontendUrl =
      this.configService.getOrThrow<string>('FRONTEND_URL');

    const from = this.configService.getOrThrow<string>('EMAIL_FROM');
    const resetUrl = `${frontendUrl}/reset-password?token=${encodeURIComponent(token)}`;
    const { error } = await this.resend.emails.send({
      from,
      to: email,
      subject: 'Redefinição de senha',
      html: `
        <h2>Redefinição de senha</h2>
        <p>Recebemos uma solicitação para redefinir sua senha.</p>
        <p><a href="${resetUrl}">Clique aqui para redefinir sua senha</a></p>
        <p>Este link expira em 15 minutos. Se você não solicitou a redefinição, ignore este e-mail.</p>
      `,
    });

    if (error) {
        throw new InternalServerErrorException(
            'Não foi possível enviar o e-mail de recuperação.',
        );
    }
  }
}