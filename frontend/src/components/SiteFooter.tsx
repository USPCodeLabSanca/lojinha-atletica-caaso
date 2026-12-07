import { Link } from 'react-router'
import caasoLogo from '../assets/caaso-logo.png'
import { Icon } from './Icon'

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container footer-main">
        <div className="footer-brand">
          <Link to="/" className="brand footer-brand-link" aria-label="Voltar para a página inicial">
            <img src={caasoLogo} alt="" className="brand-logo" />
            <span className="brand-name">ATLÉTICA <strong>CAASO</strong><small>LOJINHA OFICIAL</small></span>
          </Link>
          <p>O orgulho de fazer parte do CAASO, em cada detalhe.</p>
        </div>
        <div className="footer-links">
          <h3>Explore</h3>
          <Link to="/#categorias">Categorias</Link>
          <Link to="/#campanhas">Campanhas</Link>
          <Link to="/#produtos">Produtos</Link>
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
