import { useMemo, useState } from 'react'
import { SiteHeader } from '../../components/SiteHeader'
import { Hero } from '../../components/Hero'
import { CategoryNav } from '../../components/CategoryNav'
import { Campaigns } from '../../components/Campaigns'
import { ProductGrid } from '../../components/ProductGrid'
import { SiteFooter } from '../../components/SiteFooter'
import { demoProducts } from '../../data/homeData'
import './homepage.css'

function normalize(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
}

function goToProducts() {
  document.getElementById('produtos')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function HomePage() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('Todas')

  const products = useMemo(() => demoProducts.filter((product) => {
    const matchesCategory = category === 'Todas' || product.category === category ||
      (category === 'Bonés' && normalize(product.name).includes('bone'))
    const searchTerm = normalize(search.trim())
    const matchesSearch = !searchTerm || normalize(`${product.name} ${product.description ?? ''} ${product.category ?? ''}`).includes(searchTerm)
    return matchesCategory && matchesSearch
  }), [search, category])

  function chooseCategory(nextCategory: string) {
    setCategory(nextCategory)
    goToProducts()
  }

  function resetFilters() {
    setSearch('')
    setCategory('Todas')
  }

  return (
    <>
      <a className="skip-link" href="#conteudo">Pular para o conteúdo</a>
      <SiteHeader search={search} onSearchChange={setSearch} onSearchSubmit={goToProducts} />
      <main id="conteudo">
        <Hero />
        <CategoryNav selectedCategory={category} onSelectCategory={chooseCategory} />
        <Campaigns onOpenCategory={chooseCategory} />
        <ProductGrid products={products} search={search} selectedCategory={category} onResetFilters={resetFilters} />
      </main>
      <SiteFooter />
    </>
  )
}

export default HomePage
