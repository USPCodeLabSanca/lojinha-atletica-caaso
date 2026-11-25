import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient, Role } from '../src/generated/prisma/client.js';
import * as argon2 from 'argon2';

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error('DATABASE_URL must be defined');
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: databaseUrl }),
});

const products: Array<{
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  imageUrl: string;
  variants?: string[];
}> = [
  {
    name: 'Camiseta CAASO',
    description: 'Camiseta oficial do CAASO com logo estampado',
    price: 49.90,
    stock: 50,
    category: 'Camisetas',
    imageUrl: 'https://example.com/camiseta-caaso.jpg',
    variants: ['P', 'M', 'G', 'GG'],
  },
  {
    name: 'Moletom CAASO',
    description: 'Moletom confortável com bordado do CAASO',
    price: 129.90,
    stock: 30,
    category: 'Moletoms',
    imageUrl: 'https://example.com/moletom-caaso.jpg',
  },
  {
    name: 'Caneca CAASO',
    description: 'Caneca de cerâmica com logo do CAASO',
    price: 29.90,
    stock: 100,
    category: 'Acessórios',
    imageUrl: 'https://example.com/caneca-caaso.jpg',
  },
  {
    name: 'Bolsa CAASO',
    description: 'Bolsa resistente com alças ajustáveis',
    price: 39.90,
    stock: 40,
    category: 'Acessórios',
    imageUrl: 'https://example.com/bolsa-caaso.jpg',
  },
  {
    name: 'Boné CAASO',
    description: 'Boné ajustável com logo bordado',
    price: 34.90,
    stock: 60,
    category: 'Acessórios',
    imageUrl: 'https://example.com/bone-caaso.jpg',
  },
];

async function main(): Promise<void> {
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;

  if (adminPassword) {
    const passwordHash = await argon2.hash(adminPassword, {
      type: argon2.argon2id,
      memoryCost: 65536,
      timeCost: 3,
      parallelism: 1,
    });

    await prisma.user.upsert({
      where: { email: 'admin@usp.br' },
      update: {},
      create: {
        email: 'admin@usp.br',
        name: 'Admin',
        passwordHash,
        emailVerified: true,
        role: Role.ADMIN,
      },
    });

    console.log('Administrador verificado com sucesso.');
  } else {
    console.log(
      'SEED_ADMIN_PASSWORD não definida; pulando criação do admin.',
    );
  }

  await prisma.product.deleteMany();

  let createdProducts = 0;

  for (const { variants, ...productData } of products) {
    await prisma.product.create({
      data: {
        ...productData,
        ...(variants && {
          variants: {
            create: variants.map((name) => ({ name })),
          },
        }),
      },
    });

    createdProducts++;
  }

  console.log(`${createdProducts} produtos criados.`);
  console.log('Seed de produtos concluído.');
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });