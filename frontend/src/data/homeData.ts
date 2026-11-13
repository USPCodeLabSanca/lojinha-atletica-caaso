import type { Category, Product } from '../types/store'

/**
 * Conteúdo temporário da Home (#28).
 * Mantemos este arquivo isolado para facilitar a troca por GET /products (#29).
 * Os preços correspondem aos valores de exemplo de back-end/prisma/seed.ts.
 */
export const demoProducts: Product[] = [
  {
    id: 'camiseta-caaso',
    name: 'Camiseta CAASO',
    description: 'Camiseta oficial do CAASO com logo estampado',
    price: 49.9,
    stock: 50,
    imageUrl: null,
    category: 'Camisetas',
  },
  {
    id: 'moletom-caaso',
    name: 'Moletom CAASO',
    description: 'Moletom confortável com bordado do CAASO',
    price: 129.9,
    stock: 30,
    imageUrl: null,
    category: 'Moletons',
  },
  {
    id: 'bone-caaso',
    name: 'Boné CAASO',
    description: 'Boné ajustável com logo bordado',
    price: 34.9,
    stock: 60,
    imageUrl: null,
    category: 'Acessórios',
  },
  {
    id: 'caneca-caaso',
    name: 'Caneca CAASO',
    description: 'Caneca de cerâmica com logo do CAASO',
    price: 29.9,
    stock: 100,
    imageUrl: null,
    category: 'Acessórios',
  },
  {
    id: 'bolsa-caaso',
    name: 'Bolsa CAASO',
    description: 'Bolsa resistente com alças ajustáveis',
    price: 39.9,
    stock: 40,
    imageUrl: null,
    category: 'Acessórios',
  },
]

export const categories: Category[] = [
  { id: 'Camisetas', label: 'Camisetas', icon: 'shirt' },
  { id: 'Moletons', label: 'Moletons', icon: 'hoodie' },
  { id: 'Bonés', label: 'Bonés', icon: 'cap' },
  { id: 'Acessórios', label: 'Acessórios', icon: 'bottle' },
  { id: 'Outros', label: 'Outros', icon: 'grid' },
]
