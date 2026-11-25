import { useEffect, useMemo, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router'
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
  const [searchParams, setSearchParams] = useSearchParams()
  const location = useLocation()
  const [search, setSearch] = useState(() => searchParams.get('q') ?? '')
  const [category, setCategory] = useState(() => searchParams.get('categoria') ?? 'Todas')

  useEffect(() => {
    if (location.hash) {
      const targetId = location.hash.replace('#', '')
      document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    } else if (searchParams.get('q') || searchParams.get('categoria')) {
      goToProducts()
    }
  }, [location.hash, searchParams])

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
    if (searchParams.size > 0) {
      setSearchParams({}, { replace: true })
    }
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
