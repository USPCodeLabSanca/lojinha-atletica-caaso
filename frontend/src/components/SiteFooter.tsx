import caasoLogo from '../assets/caaso-logo.png'
import { Icon } from './Icon'

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container footer-main">
        <div className="footer-brand">
          <a href="#topo" className="brand footer-brand-link" aria-label="Voltar ao topo">
            <img src={caasoLogo} alt="" className="brand-logo" />
            <span className="brand-name">ATLÉTICA <strong>CAASO</strong><small>LOJINHA OFICIAL</small></span>
          </a>
          <p>O orgulho de fazer parte do CAASO, em cada detalhe.</p>
        </div>
        <div className="footer-links">
          <h3>Explore</h3>
          <a href="#categorias">Categorias</a>
          <a href="#campanhas">Campanhas</a>
          <a href="#produtos">Produtos</a>
        </div>
        <div className="footer-links">
          <h3>Sobre a lojinha</h3>
          <p>Uma iniciativa da Atlética CAASO em São Carlos, SP.</p>
          <a href="#topo" className="footer-top-link">Voltar ao topo <Icon name="arrow-up-right" size={16} /></a>
        </div>
      </div>
      <div className="footer-bottom container"><span>© {new Date().getFullYear()} Atlética CAASO.</span><span>Feito para a comunidade CAASO.</span></div>
    </footer>
  )
}
