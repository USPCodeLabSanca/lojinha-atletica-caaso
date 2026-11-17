import { Module } from '@nestjs/common';
import { PrismaService } from './prisma.service.js';

/** Compartilha o acesso ao banco entre os módulos de pedidos e pagamentos. */
@Module({ providers: [PrismaService], exports: [PrismaService] })
export class DatabaseModule {}
