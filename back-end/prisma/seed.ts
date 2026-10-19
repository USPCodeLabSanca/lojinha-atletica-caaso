import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('Starting seed...')

  // Limpar dados existentes
  await prisma.product.deleteMany()

  // Criar produtos de exemplo
  const products = await prisma.product.createMany({
    data: [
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
    ]
  })

  console.log(`Created ${products.count} products`)
  console.log('Seed completed successfully!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
