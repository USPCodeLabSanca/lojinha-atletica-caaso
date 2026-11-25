import { useEffect, useState } from 'react'
import type { MouseEvent } from 'react'
import type { ProductImage } from '../types/store'
import { Icon } from './Icon'
import { ProductArtwork } from './ProductArtwork'

type Props = {
  productId: string
  productName: string
  images: ProductImage[]
  available: boolean
}

export function ProductGallery({
  productId,
  productName,
  images,
  available,
}: Props) {
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [isZooming, setIsZooming] = useState(false)
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 })
  const [isLightboxOpen, setIsLightboxOpen] = useState(false)

  const safeIndex = selectedIndex < images.length ? selectedIndex : 0
  const activeImage = images[safeIndex] ?? {
    id: `${productId}-fallback`,
    url: null,
    alt: productName,
    view: 'front' as const,
  }

  useEffect(() => {
    if (!isLightboxOpen) return

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsLightboxOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isLightboxOpen])

  function handleMouseMove(event: MouseEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect()
    const x = ((event.clientX - rect.left) / rect.width) * 100
    const y = ((event.clientY - rect.top) / rect.height) * 100
    setZoomOrigin({
      x: Math.max(0, Math.min(100, x)),
      y: Math.max(0, Math.min(100, y)),
    })
  }

  return (
    <div className="pdp-gallery">
      <div
        className={`pdp-stage ${isZooming ? 'is-zooming' : ''}`}
        onMouseEnter={() => setIsZooming(true)}
        onMouseLeave={() => setIsZooming(false)}
        onMouseMove={handleMouseMove}
      >
        <span
          className={`pdp-stage-badge ${!available ? 'pdp-stage-badge-unavailable' : ''}`}
        >
          {available ? 'Em estoque' : 'Esgotado'}
        </span>

        <button
          type="button"
          className="pdp-stage-trigger"
          onClick={() => setIsLightboxOpen(true)}
          aria-label={`Ampliar imagem: ${activeImage.alt}`}
        >
          <div
            className="pdp-stage-media"
            style={{
              transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
            }}
          >
            {activeImage.url ? (
              <img src={activeImage.url} alt={activeImage.alt} />
            ) : (
              <ProductArtwork
                productId={productId}
                productName={productName}
                view={activeImage.view}
                className="pdp-artwork"
              />
            )}
          </div>
        </button>

        <button
          type="button"
          className="pdp-zoom-pill"
          onClick={() => setIsLightboxOpen(true)}
          aria-label="Abrir imagem ampliada"
        >
          <Icon name="zoom-in" size={16} />
          <span>Ampliar</span>
        </button>
      </div>

      {images.length > 1 && (
        <div
          className="pdp-thumbs"
          role="tablist"
          aria-label="Miniaturas do produto"
        >
          {images.map((image, index) => {
            const isSelected = index === safeIndex
            return (
              <button
                key={image.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-label={image.alt}
                className={`pdp-thumb ${isSelected ? 'pdp-thumb-active' : ''}`}
                onClick={() => setSelectedIndex(index)}
              >
                {image.url ? (
                  <img src={image.url} alt="" loading="lazy" />
                ) : (
                  <ProductArtwork
                    productId={productId}
                    productName={productName}
                    view={image.view}
                    className="pdp-thumb-artwork"
                  />
                )}
              </button>
            )
          })}
        </div>
      )}

      {isLightboxOpen && (
        <div
          className="pdp-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`Visualização ampliada de ${productName}`}
          onClick={() => setIsLightboxOpen(false)}
        >
          <div
            className="pdp-lightbox-content"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="pdp-lightbox-close"
              onClick={() => setIsLightboxOpen(false)}
              aria-label="Fechar visualização ampliada"
            >
              <Icon name="close" size={20} />
            </button>

            <div className="pdp-lightbox-stage">
              {activeImage.url ? (
                <img src={activeImage.url} alt={activeImage.alt} />
              ) : (
                <ProductArtwork
                  productId={productId}
                  productName={productName}
                  view={activeImage.view}
                  className="pdp-lightbox-artwork"
                />
              )}
            </div>

            <p className="pdp-lightbox-caption">{activeImage.alt}</p>
          </div>
        </div>
      )}
    </div>
  )
}
