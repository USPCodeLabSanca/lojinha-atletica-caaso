import "dotenv/config";
import * as argon2 from "argon2";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client.js";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const users = [
  { email: "admin@loja.com", name: "Admin" },
  { email: "ana@loja.com", name: "Ana Souza" },
  { email: "bruno@loja.com", name: "Bruno Lima" },
  { email: "sem-nome@loja.com", name: null },
];

const products = [
  {
    name: 'Camiseta CAASO',
    description: 'Camiseta oficial do CAASO com logo estampado',
    price: 49.90,
    stock: 50,
    category: 'Camisetas',
    imageUrl: 'https://example.com/camiseta-caaso.jpg'
  },
  {
    name: 'Moletom CAASO',
    description: 'Moletom confortável com bordado do CAASO',
    price: 129.90,
    stock: 30,
    category: 'Moletoms',
    imageUrl: 'https://example.com/moletom-caaso.jpg'
  },
  {
    name: 'Caneca CAASO',
    description: 'Caneca de cerâmica com logo do CAASO',
    price: 29.90,
    stock: 100,
    category: 'Acessórios',
    imageUrl: 'https://example.com/caneca-caaso.jpg'
  },
  {
    name: 'Bolsa CAASO',
    description: 'Bolsa resistente com alças ajustáveis',
    price: 39.90,
    stock: 40,
    category: 'Acessórios',
    imageUrl: 'https://example.com/bolsa-caaso.jpg'
  },
  {
    name: 'Boné CAASO',
    description: 'Boné ajustável com logo bordado',
    price: 34.90,
    stock: 60,
    category: 'Acessórios',
    imageUrl: 'https://example.com/bone-caaso.jpg'
  }
];

async function main() {
  console.log('Starting seed...');

  const passwordHash = await argon2.hash('senha-dev-123', {
    type: argon2.argon2id,
  });

  // Seed users
  for (const user of users) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: {},
      create: {
        ...user,
        passwordHash,
      },
    });
  }
  console.log(`Seed concluído: ${users.length} usuários`);

  // Seed products
  await prisma.product.deleteMany();
  const createdProducts = await prisma.product.createMany({
    data: products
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
