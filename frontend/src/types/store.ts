/** Campos compatíveis com o modelo Product do Prisma no início do projeto. */
export type Product = {
  id: string
  name: string
  description: string | null
  price: number
  stock: number
  imageUrl: string | null
  category: string | null
}

export type ProductArtworkView = 'front' | 'detail' | 'back'

export type ProductImage = {
  id: string
  url: string | null
  alt: string
  view?: ProductArtworkView
}

/**
 * Representação completa usada na página de produto individual (#32).
 * Os campos extras são opcionais para manter 100% de compatibilidade com
 * o retorno atual de GET /products/:id.
 */
export type ProductDetail = Product & {
  images?: ProductImage[]
  sizes?: string[]
  createdAt?: string
  updatedAt?: string
}

export type Category = {
  id: string
  label: string
  icon: 'shirt' | 'hoodie' | 'cap' | 'bottle' | 'grid'
}
