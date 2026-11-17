import {
  Inject,
  Injectable,
  OnModuleDestroy,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client.js';

/** Gerencia uma instância reutilizável do Prisma com o adaptador PostgreSQL. */
@Injectable()
export class PrismaService implements OnModuleDestroy {
  private instance?: PrismaClient;

  constructor(@Inject(ConfigService) private readonly config: ConfigService) {}

  /**
   * Cria o cliente no primeiro acesso, permitindo iniciar rotas sem uso do banco.
   * A ausência de DATABASE_URL só gera 503 quando a persistência é solicitada.
   */
  get client(): PrismaClient {
    if (!this.instance) {
      const connectionString = this.config.get<string>('DATABASE_URL');
      if (!connectionString) {
        throw new ServiceUnavailableException('Database is not configured');
      }
      this.instance = new PrismaClient({
        adapter: new PrismaPg({ connectionString }),
      });
    }
    return this.instance;
  }

  /** Encerra as conexões se o cliente chegou a ser utilizado. */
  async onModuleDestroy(): Promise<void> {
    await this.instance?.$disconnect();
  }
}
