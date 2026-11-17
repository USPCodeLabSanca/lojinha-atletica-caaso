import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client.js";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

// Dados fictícios para desenvolvimento; não configuram autenticação ou permissões.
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

/** Mantém usuários por e-mail e recria o catálogo em um banco de desenvolvimento. */
async function main() {
  console.log('Starting seed...');

  // Reexecutar não duplica usuários nem modifica registros que já existem.
  for (const user of users) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: {},
      create: user,
    });
  }
  console.log(`Seed concluído: ${users.length} usuários`);

  // Substitui todos os produtos, gerando novos IDs. Não executar com pedidos:
  // as referências de OrderItem impedem excluir produtos utilizados em compras.
  // As operações deste seed não estão agrupadas em uma transação.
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
