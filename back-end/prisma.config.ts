import 'dotenv/config';
import { defineConfig } from 'prisma/config';

// Configuração da CLI; a aplicação cria seu próprio cliente em PrismaService.
export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations', seed: 'tsx prisma/seed.ts' },
  datasource: { url: process.env.DATABASE_URL },
});
