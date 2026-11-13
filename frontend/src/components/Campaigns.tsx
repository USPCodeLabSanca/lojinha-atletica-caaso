import { Icon } from './Icon'

type Props = {
  onOpenCategory: (category: string) => void
}

/** Campanhas visuais demonstrativas; substituir por dados reais quando a API existir. */
export function Campaigns({ onOpenCategory }: Props) {
  return (
    <section id="campanhas" className="section campaigns-section" aria-labelledby="campaigns-title">
      <div className="container">
        <div className="section-heading">
          <div><p className="section-eyebrow">SELEÇÃO DA ATLÉTICA</p><h2 id="campaigns-title">Campanhas e coleções</h2></div>
          <span className="section-support">Encontre seu próximo favorito</span>
        </div>
        <div className="campaign-grid">
          <article className="campaign-card campaign-dark">
            <span className="campaign-overline"><Icon name="sparkle" size={16}/> EM DESTAQUE</span>
            <h3>Feito para vestir a nossa história.</h3>
            <p>Conheça a linha de camisetas e leve o CAASO com você.</p>
            <button type="button" className="button button-yellow" onClick={() => onOpenCategory('Camisetas')}>Ver camisetas <Icon name="arrow-right" size={18}/></button>
            <div className="campaign-decoration campaign-decoration-shirt" aria-hidden="true">CAASO</div>
          </article>
          <article className="campaign-card campaign-light">
            <span className="campaign-overline"><Icon name="tag" size={16}/> ACESSÓRIOS OFICIAIS</span>
            <h3>Um pouco de CAASO em todo lugar.</h3>
            <p>Descubra itens para sua rotina dentro e fora do campus.</p>
            <button type="button" className="button button-dark" onClick={() => onOpenCategory('Acessórios')}>Ver acessórios <Icon name="arrow-right" size={18}/></button>
            <div className="campaign-decoration campaign-decoration-star" aria-hidden="true">✦</div>
          </article>
        </div>
      </div>
    </section>
  )
}
