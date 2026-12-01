import { demoProducts } from '../data/homeData'
import type { Product, ProductDetail, ProductImage } from '../types/store'
import { apiFetch } from './api'

/**
 * Alternar para false (ou definir VITE_USE_MOCK_PRODUCTS=false no .env)
 * para consumir diretamente os endpoints /products.
 */
const USE_MOCK_PRODUCTS = import.meta.env.VITE_USE_MOCK_PRODUCTS !== 'false'

const APPAREL_CATEGORIES = new Set(['Camisetas', 'Moletons'])

export type CreateProductData = Omit<Product, 'id'>
export type UpdateProductData = Partial<CreateProductData>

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

let mockStore: Product[] = demoProducts.map((item) => ({ ...item }))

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

function normalizeProduct(product: Product): Product {
  return {
    ...product,
    id: String(product.id),
    price: Number(product.price),
    stock: Number(product.stock),
  }
}

function normalizeProductDetail(
  product: Product & Partial<ProductDetail>,
): ProductDetail {
  const normalized = normalizeProduct(product)
  return {
    ...normalized,
    images:
      product.images && product.images.length > 0
        ? product.images
        : buildDefaultImages(normalized),
    sizes: product.sizes ?? inferSizes(normalized),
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
      return mockStore
    }

    const products = await apiFetch<Product[]>('/products')
    return products.map(normalizeProduct)
  },

  async getProductById(id: string): Promise<ProductDetail> {
    if (USE_MOCK_PRODUCTS) {
      const found = mockStore.find((item) => item.id === id)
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
      const product = await apiFetch<ProductDetail>(
        `/products/${encodeURIComponent(id)}`,
      )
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

  async createProduct(data: CreateProductData): Promise<Product> {
    if (USE_MOCK_PRODUCTS) {
      const created: Product = {
        ...data,
        id: String(Date.now()),
        price: Number(data.price),
        stock: Number(data.stock),
      }
      mockStore = [...mockStore, created]
      return created
    }

    const created = await apiFetch<Product>('/products', {
      method: 'POST',
      body: JSON.stringify({
        ...data,
        price: Number(data.price),
        stock: Number(data.stock),
      }),
    })
    return normalizeProduct(created)
  },

  async updateProduct(id: string, data: UpdateProductData): Promise<Product> {
    if (USE_MOCK_PRODUCTS) {
      const index = mockStore.findIndex((item) => item.id === id)
      if (index < 0) throw new ProductNotFoundError()
      const updated = normalizeProduct({
        ...mockStore[index],
        ...data,
        id,
      } as Product)
      mockStore = mockStore.map((item, idx) => (idx === index ? updated : item))
      return updated
    }

    const updated = await apiFetch<Product>(
      `/products/${encodeURIComponent(id)}`,
      {
        method: 'PATCH',
        body: JSON.stringify({
          ...data,
          ...(data.price !== undefined ? { price: Number(data.price) } : {}),
          ...(data.stock !== undefined ? { stock: Number(data.stock) } : {}),
        }),
      },
    )
    return normalizeProduct(updated)
  },

  async deleteProduct(id: string): Promise<void> {
    if (USE_MOCK_PRODUCTS) {
      mockStore = mockStore.filter((item) => item.id !== id)
      return
    }

    await apiFetch<void>(`/products/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    })
  },
}