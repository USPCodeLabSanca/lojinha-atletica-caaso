import { Icon } from './Icon'
import { useSyncExternalStore } from 'react'
import { campaignsService } from '../services/campaigns.service'

type Props = {
  onOpenCategory: (category: string) => void
  onOpenCampaign: (campaignId: string, productIds: string[]) => void
}

/** Campanhas visuais demonstrativas; substituir por dados reais quando a API existir. */
export function Campaigns({ onOpenCategory, onOpenCampaign }: Props) {
  const campaigns = useSyncExternalStore(
    campaignsService.subscribe,
    campaignsService.getSnapshot,
    campaignsService.getSnapshot,
  )
  const activeCampaigns = campaigns.filter((campaign) => campaign.active)

  if (activeCampaigns.length > 0) {
    return (
      <section id="campanhas" className="section campaigns-section" aria-labelledby="campaigns-title">
        <div className="container">
          <div className="section-heading">
            <div><p className="section-eyebrow">SELEÇÃO DA ATLÉTICA</p><h2 id="campaigns-title">Campanhas e coleções</h2></div>
            <span className="section-support">Encontre seu próximo favorito</span>
          </div>
          <div className="campaign-grid">
            {activeCampaigns.map((campaign, index) => (
                <article className={`campaign-card ${index % 2 === 0 ? 'campaign-dark' : 'campaign-light'} ${campaign.bannerUrl ? 'campaign-card-with-banner' : ''}`} style={campaign.bannerUrl ? { backgroundImage: `linear-gradient(90deg, rgba(21,21,21,.9), rgba(21,21,21,.25)), url("${campaign.bannerUrl}")` } : undefined} key={campaign.id}>
                <span className="campaign-overline"><Icon name={index % 2 === 0 ? 'sparkle' : 'tag'} size={16}/> CAMPANHA ATIVA</span>
                <h3>{campaign.title}</h3>
                <p>{campaign.description || `${campaign.productIds.length} produtos selecionados para esta campanha.`}</p>
                <button type="button" className={`button ${index % 2 === 0 ? 'button-yellow' : 'button-dark'}`} onClick={() => onOpenCampaign(campaign.id, campaign.productIds)}>Ver produtos <Icon name="arrow-right" size={18}/></button>
                <div className={`campaign-decoration ${index % 2 === 0 ? 'campaign-decoration-shirt' : 'campaign-decoration-star'}`} aria-hidden="true">{index % 2 === 0 ? 'CAASO' : '✦'}</div>
              </article>
            ))}
          </div>
        </div>
      </section>
    )
  }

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
