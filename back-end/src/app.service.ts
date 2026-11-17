import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  /** Mensagem estática utilizada pela rota raiz. */
  getHello(): string {
    return 'Hello World!';
  }
}
