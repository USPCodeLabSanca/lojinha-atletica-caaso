import { Link } from 'react-router'
import type { Product } from '../types/store'
import { ProductArtwork } from './ProductArtwork'
import { Icon } from './Icon'

type Props = {
  products: Product[]
  search: string
  selectedCategory: string
  heading?: string
  onResetFilters: () => void
}

const formatPrice = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

function ProductCard({ product, index }: { product: Product; index: number }) {
  const available = product.stock > 0
  return (
    <article className="product-card">
      <Link
        to={`/produtos/${product.id}`}
        className="product-card-link"
        aria-label={`Ver detalhes de ${product.name}`}
      >
        <div className="product-image">
          <span className={`product-badge ${!available ? 'product-badge-unavailable' : ''}`}>
            {!available ? 'Esgotado' : index === 0 ? 'Destaque' : 'Em estoque'}
          </span>
          {product.imageUrl ? <img src={product.imageUrl} alt={product.name} loading="lazy" /> : <ProductArtwork productId={product.id} productName={product.name} />}
        </div>
        <div className="product-details">
          <span className="product-category">{product.category ?? 'Produtos'}</span>
          <h3>{product.name}</h3>
          <p>{product.description ?? 'Produto oficial da Atlética CAASO.'}</p>
          <div className="product-bottom"><strong>{formatPrice.format(product.price)}</strong><span>{available ? 'Disponível' : 'Indisponível'}</span></div>
        </div>
      </Link>
    </article>
  )
}

export function ProductGrid({ products, search, selectedCategory, heading, onResetFilters }: Props) {
  const hasFilters = Boolean(search.trim() || selectedCategory !== 'Todas')
  return (
    <section id="produtos" className="section products-section" aria-labelledby="products-title">
      <div className="container">
        <div className="section-heading">
          <div>
            <p className="section-eyebrow">ESCOLHIDOS PARA VOCÊ</p>
            <h2 id="products-title">{heading ?? (hasFilters ? 'Produtos encontrados' : 'Produtos em destaque')}</h2>
          </div>
          <span className="products-count">{products.length} {products.length === 1 ? 'produto' : 'produtos'}</span>
        </div>
        {products.length ? (
          <div className="product-grid">{products.map((product, index) => <ProductCard product={product} index={index} key={product.id} />)}</div>
        ) : (
          <div className="empty-products">
            <Icon name="search" size={32} />
            <h3>Nenhum produto encontrado</h3>
            <p>Tente outro termo ou escolha uma categoria diferente.</p>
            <button className="button button-dark" type="button" onClick={onResetFilters}>Ver todos os produtos <Icon name="arrow-right" size={18}/></button>
          </div>
        )}
        <p className="product-disclaimer">Produtos, ilustrações e disponibilidade apresentados para demonstração da interface. Fotos e dados definitivos virão da API.</p>
      </div>
    </section>
  )
}
