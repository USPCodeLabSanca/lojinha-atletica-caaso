import caasoLogo from '../assets/caaso-logo.png'
import { Icon } from './Icon'

export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="container hero-inner">
        <div className="hero-copy">
          <span className="hero-kicker"><Icon name="sparkle" size={16} /> A ATLÉTICA É NOSSA. O ESTILO TAMBÉM.</span>
          <h1 id="hero-title">Vista o orgulho de ser <span>CAASO.</span></h1>
          <p>Camisetas, moletons e acessórios para levar o CAASO com você, dentro e fora da universidade.</p>
          <a href="#produtos" className="button button-dark">Explorar produtos <Icon name="arrow-right" size={19}/></a>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="hero-halo hero-halo-outer" />
          <div className="hero-halo hero-halo-inner" />
          <img src={caasoLogo} alt="" className="hero-mascot" />
          <span className="hero-art-label">ORGULHO CAASO</span>
        </div>
      </div>
    </section>
  )
}
