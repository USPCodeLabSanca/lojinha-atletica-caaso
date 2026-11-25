import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, Role } from "../src/generated/prisma/client.js";
import * as argon2 from "argon2";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const products = [
  {
    name: 'Camiseta CAASO',
    description: 'Camiseta oficial do CAASO com logo estampado',
    price: 49.90,
    stock: 50,
    category: 'Camisetas',
    imageUrl: 'https://example.com/camiseta-caaso.jpg',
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

async function main() {
  console.log('Starting seed...');

  // Seed admin user
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;

  if (adminPassword) {
    const adminPasswordHash = await argon2.hash(adminPassword, {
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
        passwordHash: adminPasswordHash,
        role: Role.ADMIN,
      },
    });
    console.log('Admin criado com sucesso.');
  } else {
    console.log('SEED_ADMIN_PASSWORD não definida; pulando criação do admin.');
  }

  // Seed products
  await prisma.product.deleteMany();
  const createdProducts = await prisma.product.createMany({
    data: products,
  });
  console.log(`Created ${createdProducts.count} products`);
  console.log('Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });