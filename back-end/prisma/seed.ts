import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, Role } from "../src/generated/prisma/client.js";
import * as argon2 from "argon2";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const products = [
  {
    name: 'Produto Exemplo',
    description: 'Produto de exemplo para demonstração',
    price: 49.90,
    stock: 50,
    active: true,
    category: 'Camisetas',
    imageUrl: 'https://example.com/camiseta-caaso.jpg',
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