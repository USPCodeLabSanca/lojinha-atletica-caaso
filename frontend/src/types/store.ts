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

export type Category = {
  id: string
  label: string
  icon: 'shirt' | 'hoodie' | 'cap' | 'bottle' | 'grid'
}
