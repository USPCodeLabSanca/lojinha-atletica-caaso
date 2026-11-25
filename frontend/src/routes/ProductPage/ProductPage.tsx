import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { Icon } from '../../components/Icon'
import { ProductGallery } from '../../components/ProductGallery'
import { SiteFooter } from '../../components/SiteFooter'
import { SiteHeader } from '../../components/SiteHeader'
import {
  ProductNotFoundError,
  productsService,
} from '../../services/products.service'
import type { ProductDetail } from '../../types/store'
import '../HomePage/homepage.css'
import './productPage.css'
import { useCart } from '../../contexts/CartContext'

const formatPrice = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

type LoadState =
  | { status: 'loading' }
  | { status: 'ready'; product: ProductDetail }
  | { status: 'not_found'; message: string }
  | { status: 'error'; message: string }

function getInitialSize(sizes?: string[]): string | null {
  if (!sizes || sizes.length === 0) return null
  return sizes.includes('M') ? 'M' : sizes[0]
}

function ProductDetailContent({ productId }: { productId: string }) {
  const [loadState, setLoadState] = useState<LoadState>({ status: 'loading' })
  const [selectedSize, setSelectedSize] = useState<string | null>(null)
  const [quantity, setQuantity] = useState(1)
  const [cartFeedback, setCartFeedback] = useState<string | null>(null)
  const [reloadNonce, setReloadNonce] = useState(0)

  const handleRetry = useCallback(() => {
    setLoadState({ status: 'loading' })
    setReloadNonce((n) => n + 1)
  }, [])

  useEffect(() => {
    let cancelled = false

    productsService
      .getProductById(productId)
      .then((product) => {
        if (cancelled) return
        setSelectedSize(getInitialSize(product.sizes))
        setQuantity(1)
        setCartFeedback(null)
        setLoadState({ status: 'ready', product })
      })
      .catch((error: unknown) => {
        if (cancelled) return
        if (error instanceof ProductNotFoundError) {
          setLoadState({ status: 'not_found', message: error.message })
        } else {
          setLoadState({
            status: 'error',
            message:
              error instanceof Error
                ? error.message
                : 'Não foi possível carregar os dados do produto.',
          })
        }
      })

    return () => {
      cancelled = true
    }
  }, [productId, reloadNonce])

  if (loadState.status === 'loading') {
    return (
      <div className="pdp-card" aria-busy="true" aria-label="Carregando produto">
        <div className="pdp-gallery">
          <div className="pdp-skeleton-box pdp-skeleton-stage" />
          <div className="pdp-thumbs">
            <div className="pdp-skeleton-box pdp-skeleton-thumb" />
            <div className="pdp-skeleton-box pdp-skeleton-thumb" />
            <div className="pdp-skeleton-box pdp-skeleton-thumb" />
          </div>
        </div>
        <div className="pdp-info">
          <div className="pdp-skeleton-box pdp-skeleton-line" style={{ width: '96px' }} />
          <div className="pdp-skeleton-box pdp-skeleton-title" />
          <div className="pdp-skeleton-box pdp-skeleton-price" />
          <div className="pdp-skeleton-box pdp-skeleton-line" style={{ width: '100%' }} />
          <div className="pdp-skeleton-box pdp-skeleton-line" style={{ width: '85%' }} />
          <div className="pdp-skeleton-box pdp-skeleton-cta" />
        </div>
      </div>
    )
  }

  if (loadState.status === 'not_found') {
    return (
      <section className="pdp-state-card" aria-live="polite">
        <Icon name="search" size={34} />
        <h1>Produto não encontrado</h1>
        <p>{loadState.message} Ele pode ter sido removido ou o link está incorreto.</p>
        <div className="pdp-state-actions">
          <Link to="/" className="button button-dark">
            Voltar para a vitrine <Icon name="arrow-right" size={18} />
          </Link>
        </div>
      </section>
    )
  }

  if (loadState.status === 'error') {
    return (
      <section className="pdp-state-card" aria-live="polite">
        <h1>Erro ao carregar produto</h1>
        <p>{loadState.message}</p>
        <div className="pdp-state-actions">
          <button type="button" className="button button-yellow" onClick={handleRetry}>
            Tentar novamente
          </button>
          <Link to="/" className="button button-dark">
            Voltar para a vitrine
          </Link>
        </div>
      </section>
    )
  }

  const { product } = loadState
  const available = product.stock > 0
  const maxQuantity = Math.max(1, product.stock)
  const categoryLabel = product.category ?? 'Produtos'

  function handleSelectSize(size: string) {
    setSelectedSize(size)
    setCartFeedback(null)
  }

  function handleDecrement() {
    setQuantity((prev) => Math.max(1, prev - 1))
    setCartFeedback(null)
  }

  function handleIncrement() {
    setQuantity((prev) => Math.min(maxQuantity, prev + 1))
    setCartFeedback(null)
  }

  const { addItem, openCart } = useCart()

  function handleAddToCart() {
    if (!available) return

    addItem({
      productId: product.id,
      name: product.name,
      price: product.price,
      quantity,
      size: selectedSize,
      stock: product.stock,
    })

    const sizeText = selectedSize ? ` (Tamanho ${selectedSize})` : ''
    setCartFeedback(`${quantity}x ${product.name}${sizeText} adicionado ao carrinho!`)
    openCart()
  }

  return (
    <>
      <nav className="pdp-breadcrumb" aria-label="Caminho de navegação">
        <Link to="/">Início</Link>
        <span className="pdp-breadcrumb-sep" aria-hidden="true">
          <Icon name="chevron-right" size={14} />
        </span>
        <Link to={`/?categoria=${encodeURIComponent(categoryLabel)}`}>
          {categoryLabel}
        </Link>
        <span className="pdp-breadcrumb-sep" aria-hidden="true">
          <Icon name="chevron-right" size={14} />
        </span>
        <span className="pdp-breadcrumb-current" aria-current="page">
          {product.name}
        </span>
      </nav>

      <article className="pdp-card">
        <ProductGallery
          key={product.id}
          productId={product.id}
          productName={product.name}
          images={product.images ?? []}
          available={available}
        />

        <div className="pdp-info">
          <span
            className={`pdp-status-pill ${!available ? 'pdp-status-pill-unavailable' : ''}`}
          >
            {available ? 'Em estoque' : 'Esgotado'}
          </span>

          <h1 className="pdp-title">{product.name}</h1>

          <div className="pdp-pricing">
            <span className="pdp-price-main">
              {formatPrice.format(product.price)}
            </span>
          </div>

          <p className="pdp-description">
            {product.description ?? 'Produto oficial da Atlética CAASO.'}
          </p>

          {product.sizes && product.sizes.length > 0 && (
            <div className="pdp-option-group">
              <span className="pdp-option-label" id="pdp-size-label">
                Tamanho
              </span>
              <div
                className="pdp-sizes"
                role="radiogroup"
                aria-labelledby="pdp-size-label"
              >
                {product.sizes.map((size) => {
                  const isSelected = selectedSize === size
                  return (
                    <button
                      key={size}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      disabled={!available}
                      className={`pdp-size-btn ${isSelected ? 'pdp-size-btn-active' : ''}`}
                      onClick={() => handleSelectSize(size)}
                    >
                      {size}
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          <div className="pdp-option-group">
            <div className="pdp-option-header">
              <span className="pdp-option-label" id="pdp-qty-label">
                Quantidade
              </span>
              {available && (
                <span className="pdp-stock-hint">
                  {product.stock}{' '}
                  {product.stock === 1 ? 'disponível' : 'disponíveis'}
                </span>
              )}
            </div>
            <div className="pdp-qty" aria-labelledby="pdp-qty-label">
              <button
                type="button"
                className="pdp-qty-btn"
                onClick={handleDecrement}
                disabled={!available || quantity <= 1}
                aria-label="Diminuir quantidade"
              >
                <Icon name="minus" size={16} />
              </button>
              <span className="pdp-qty-value" aria-live="polite">
                {available ? quantity : 0}
              </span>
              <button
                type="button"
                className="pdp-qty-btn"
                onClick={handleIncrement}
                disabled={!available || quantity >= maxQuantity}
                aria-label="Aumentar quantidade"
              >
                <Icon name="plus" size={16} />
              </button>
            </div>
          </div>

          <button
            type="button"
            className="pdp-cta"
            disabled={!available}
            onClick={handleAddToCart}
          >
            <span>
              {available ? 'ADICIONAR AO CARRINHO' : 'PRODUTO ESGOTADO'}
            </span>
            {available && <Icon name="cart" size={20} />}
          </button>

          {cartFeedback && (
            <div className="pdp-feedback" role="status" aria-live="polite">
              <span className="pdp-feedback-icon" aria-hidden="true">
                <Icon name="check" size={14} />
              </span>
              <span>{cartFeedback}</span>
            </div>
          )}

          <hr className="pdp-divider" />

          <div className="pdp-pickup">
            <div className="pdp-pickup-icon" aria-hidden="true">
              <Icon name="map-pin" size={20} />
            </div>
            <div className="pdp-pickup-body">
              <div className="pdp-pickup-heading">
                <span>Retirada presencial no CAASO</span>
                <span className="pdp-pickup-tag">Grátis</span>
              </div>
              <p>
                A retirada é feita exclusivamente na sede da Atlética CAASO em
                São Carlos, SP, mediante apresentação do comprovante do pedido.
              </p>
            </div>
          </div>
        </div>
      </article>
    </>
  )
}

export default function ProductPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [id])

  function handleSearchSubmit() {
    const trimmed = search.trim()
    if (trimmed) {
      navigate(`/?q=${encodeURIComponent(trimmed)}`)
    } else {
      navigate('/#produtos')
    }
  }

  return (
    <div className="pdp-page">
      <a className="skip-link" href="#conteudo">
        Pular para o conteúdo
      </a>
      <SiteHeader
        search={search}
        onSearchChange={setSearch}
        onSearchSubmit={handleSearchSubmit}
      />
      <main id="conteudo" className="pdp-main container">
        {id ? (
          <ProductDetailContent key={id} productId={id} />
        ) : (
          <section className="pdp-state-card">
            <h1>Produto não encontrado</h1>
            <p>Nenhum produto foi informado na URL.</p>
            <Link to="/" className="button button-dark">
              Voltar para a vitrine
            </Link>
          </section>
        )}
      </main>
      <SiteFooter />
    </div>
  )
}
