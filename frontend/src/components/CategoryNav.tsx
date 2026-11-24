import { categories } from '../data/homeData'
import type { Category } from '../types/store'

type Props = {
  selectedCategory: string
  onSelectCategory: (category: string) => void
}

function CategoryIcon({ name }: { name: Category['icon'] }) {
  switch (name) {
    case 'shirt':
      return <svg viewBox="0 0 64 64" role="img" aria-label="Camiseta"><path d="m19 12 8-4h10l8 4 12 13-10 10-5-5v25H22V30l-5 5L7 25Z" fill="#F5C518" stroke="#151515" strokeWidth="3" strokeLinejoin="round"/><path d="M27 8c0 9 10 9 10 0" fill="none" stroke="#151515" strokeWidth="3"/></svg>
    case 'hoodie':
      return <svg viewBox="0 0 64 64" role="img" aria-label="Moletom"><path d="M22 16Q21 7 32 7t10 9l8 5 9 15-10 7-4-5v18H19V38l-4 5-10-7 9-15Z" fill="#F5C518" stroke="#151515" strokeWidth="3" strokeLinejoin="round"/><path d="M22 16q10 13 20 0M32 24v15M23 38h18" fill="none" stroke="#151515" strokeWidth="2.5"/></svg>
    case 'cap':
      return <svg viewBox="0 0 64 64" role="img" aria-label="Boné"><path d="M11 35Q12 14 31 14q20 0 21 21l-5 8H14Z" fill="#F5C518" stroke="#151515" strokeWidth="3"/><path d="M14 43q18-5 42 0-4 9-25 9-13 0-22-4Z" fill="#151515"/><path d="M31 15v26" stroke="#151515" strokeWidth="2"/></svg>
    case 'bottle':
      return <svg viewBox="0 0 64 64" role="img" aria-label="Acessórios"><rect x="25" y="5" width="14" height="8" rx="2" fill="#151515"/><rect x="21" y="13" width="22" height="45" rx="6" fill="#F5C518" stroke="#151515" strokeWidth="3"/><path d="M23 27h18M25 46h14" stroke="#151515" strokeWidth="2"/></svg>
    case 'grid':
      return <svg viewBox="0 0 64 64" role="img" aria-label="Outros"><rect x="8" y="8" width="19" height="19" rx="5" fill="#F5C518" stroke="#151515" strokeWidth="3"/><rect x="37" y="8" width="19" height="19" rx="5" fill="#FFF3C4" stroke="#151515" strokeWidth="3"/><rect x="8" y="37" width="19" height="19" rx="5" fill="#FFF3C4" stroke="#151515" strokeWidth="3"/><rect x="37" y="37" width="19" height="19" rx="5" fill="#F5C518" stroke="#151515" strokeWidth="3"/></svg>
  }
}

export function CategoryNav({ selectedCategory, onSelectCategory }: Props) {
  return (
    <section id="categorias" className="section categories-section" aria-labelledby="categories-title">
      <div className="container">
        <div className="section-heading">
          <div><p className="section-eyebrow">ESCOLHA SEU ESTILO</p><h2 id="categories-title">Categorias</h2></div>
          {selectedCategory !== 'Todas' && <button className="text-link" onClick={() => onSelectCategory('Todas')}>Mostrar todas</button>}
        </div>
        <div className="category-grid">
          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              className={`category-tile ${selectedCategory === category.id ? 'category-tile-active' : ''}`}
              aria-pressed={selectedCategory === category.id}
              onClick={() => onSelectCategory(selectedCategory === category.id ? 'Todas' : category.id)}
            >
              <CategoryIcon name={category.icon} />
              <span>{category.label}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
