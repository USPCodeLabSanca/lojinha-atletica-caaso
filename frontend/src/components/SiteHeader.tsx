import type { FormEvent } from 'react'
import { Icon } from './Icon'
import caasoLogo from '../assets/caaso-logo.png'

type Props = {
  search: string
  onSearchChange: (value: string) => void
  onSearchSubmit: () => void
  /** Futuras rotas de autenticação/carrinho: passar os hrefs quando existirem. */
  loginHref?: string
  cartHref?: string
}

export function SiteHeader({ search, onSearchChange, onSearchSubmit, loginHref, cartHref }: Props) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSearchSubmit()
  }

  return (
    <header className="site-header" id="topo">
      <div className="header-inner container">
        <a className="brand" href="#topo" aria-label="CAASO Store — início">
          <img className="brand-logo" src={caasoLogo} alt="" />
          <span className="brand-name">ATLÉTICA <strong>CAASO</strong><small>LOJA OFICIAL</small></span>
        </a>

        <form className="header-search" role="search" onSubmit={handleSubmit}>
          <Icon name="search" size={19} />
          <label className="visually-hidden" htmlFor="search-products">Buscar produtos</label>
          <input
            id="search-products"
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="O que você está procurando?"
          />
          {search.trim() && (
            <button type="button" className="clear-search" onClick={() => onSearchChange('')} aria-label="Limpar busca">
              <Icon name="close" size={16} />
            </button>
          )}
          <button className="search-submit" type="submit">Buscar</button>
        </form>

        <nav className="header-actions" aria-label="Acesso à conta e compras">
          {loginHref ? (
            <a className="header-action" href={loginHref}><Icon name="user" size={21} /><span>Entrar</span></a>
          ) : (
            <span className="header-action is-unavailable" title="Integração com login será feita em outra issue" aria-label="Login em desenvolvimento">
              <Icon name="user" size={21} /><span>Entrar</span>
            </span>
          )}
          {cartHref ? (
            <a className="header-action" href={cartHref}><Icon name="cart" size={22} /><span>Carrinho</span></a>
          ) : (
            <span className="header-action is-unavailable" title="Carrinho será implementado em outra issue" aria-label="Carrinho em desenvolvimento">
              <Icon name="cart" size={22} /><span>Carrinho</span>
            </span>
          )}
        </nav>
      </div>
      <nav className="secondary-nav" aria-label="Seções da loja">
        <div className="container secondary-nav-inner">
          <a href="#categorias">Categorias</a>
          <a href="#campanhas">Campanhas</a>
          <a href="#produtos">Produtos</a>
          <span className="secondary-nav-note">Vista o orgulho de ser CAASO.</span>
        </div>
      </nav>
    </header>
  )
}
