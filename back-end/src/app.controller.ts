import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service.js';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  /** Confirma que o servidor responde; não verifica banco nem provedor. */
  @Get()
  getHello(): string {
    return this.appService.getHello();
  }
}
