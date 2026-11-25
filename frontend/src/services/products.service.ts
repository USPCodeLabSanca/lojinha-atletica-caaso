import { demoProducts } from '../data/homeData'
import type { Product, ProductDetail, ProductImage } from '../types/store'
import { apiFetch } from './api'

/**
 * Alternar para false (ou definir VITE_USE_MOCK_PRODUCTS=false no .env)
 * para consumir diretamente os endpoints GET /products e GET /products/:id.
 */
const USE_MOCK_PRODUCTS = import.meta.env.VITE_USE_MOCK_PRODUCTS !== 'false'

const APPAREL_CATEGORIES = new Set(['Camisetas', 'Moletons'])

const mockProductEnrichments: Record<
  string,
  Pick<ProductDetail, 'description' | 'sizes'>
> = {
  'moletom-caaso': {
    description:
      'Aqueça seu orgulho com o clássico moletom CAASO! Feito com tecido de alta qualidade, interior flanelado, bolso canguru e capuz ajustável. Estampa em silk-screen de alta durabilidade.',
    sizes: ['P', 'M', 'G', 'GG'],
  },
  'camiseta-caaso': {
    description:
      'Camiseta oficial da Atlética CAASO em algodão 100% penteado, modelagem confortável para o dia a dia no campus e nos jogos universitários. Estampa frontal em silk-screen resistente.',
    sizes: ['P', 'M', 'G', 'GG'],
  },
  'bone-caaso': {
    description:
      'Boné oficial CAASO com aba curva, fecho traseiro regulável e logo bordado em alto relevo. Ideal para acompanhar a torcida e o dia a dia em São Carlos.',
    sizes: ['Único'],
  },
  'caneca-caaso': {
    description:
      'Caneca oficial da Atlética CAASO com acabamento resistente e estampa de alta definição. Perfeita para café, estudos no ICMC e festas universitárias.',
  },
  'bolsa-caaso': {
    description:
      'Bolsa prática e resistente com alças ajustáveis e logo oficial do CAASO. Espaço ideal para cadernos, notebook e itens do treino.',
  },
}

function buildDefaultImages(product: Product): ProductImage[] {
  if (product.imageUrl) {
    return [
      {
        id: `${product.id}-main`,
        url: product.imageUrl,
        alt: `${product.name} — vista principal`,
        view: 'front',
      },
    ]
  }

  return [
    {
      id: `${product.id}-front`,
      url: null,
      alt: `${product.name} — vista frontal`,
      view: 'front',
    },
    {
      id: `${product.id}-detail`,
      url: null,
      alt: `${product.name} — detalhe da estampa`,
      view: 'detail',
    },
    {
      id: `${product.id}-back`,
      url: null,
      alt: `${product.name} — vista traseira`,
      view: 'back',
    },
  ]
}

function inferSizes(product: Product): string[] | undefined {
  if (product.category && APPAREL_CATEGORIES.has(product.category)) {
    return ['P', 'M', 'G', 'GG']
  }
  return undefined
}

function normalizeProductDetail(
  product: Product & Partial<ProductDetail>,
): ProductDetail {
  return {
    ...product,
    price: Number(product.price),
    images:
      product.images && product.images.length > 0
        ? product.images
        : buildDefaultImages(product),
    sizes: product.sizes ?? inferSizes(product),
  }
}

export class ProductNotFoundError extends Error {
  constructor(message = 'Produto não encontrado.') {
    super(message)
    this.name = 'ProductNotFoundError'
  }
}

export const productsService = {
  async getProducts(): Promise<Product[]> {
    if (USE_MOCK_PRODUCTS) {
      return demoProducts
    }

    const products = await apiFetch<Product[]>('/products')
    return products.map((product) => ({
      ...product,
      price: Number(product.price),
    }))
  },

  async getProductById(id: string): Promise<ProductDetail> {
    if (USE_MOCK_PRODUCTS) {
      const found = demoProducts.find((item) => item.id === id)
      if (!found) {
        throw new ProductNotFoundError('Produto não encontrado.')
      }

      const extra = mockProductEnrichments[found.id]
      return normalizeProductDetail({
        ...found,
        ...(extra ?? {}),
      })
    }

    try {
      const product = await apiFetch<ProductDetail>(`/products/${encodeURIComponent(id)}`)
      return normalizeProductDetail(product)
    } catch (error) {
      if (
        error instanceof Error &&
        error.message.toLowerCase().includes('não encontrado')
      ) {
        throw new ProductNotFoundError(error.message)
      }
      throw error
    }
  },
}
