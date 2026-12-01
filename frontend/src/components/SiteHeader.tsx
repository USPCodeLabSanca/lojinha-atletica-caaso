import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router';
import { useAuth } from '../hooks/useAuth';
import { CartDrawer } from '../routes/CartDrawer/CartDrawer';
import { useCart } from '../hooks/useCart';
import { Icon } from './Icon'
import caasoLogo from '../assets/caaso-logo.png'

type Props = {
  search: string
  onSearchChange: (value: string) => void
  onSearchSubmit: () => void
  loginHref?: string
}

export function SiteHeader({ search, onSearchChange, onSearchSubmit, loginHref }: Props) {
  const { user, signOut } = useAuth();
  const { items, totalItems, isOpen, openCart, closeCart } = useCart()
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSearchSubmit()
  }
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="site-header" id="topo">
      <div className="header-inner container">
        <Link className="brand" to="/" aria-label="CAASO Store — início">
          <img className="brand-logo" src={caasoLogo} alt="" />
          <span className="brand-name">ATLÉTICA <strong>CAASO</strong><small>LOJA OFICIAL</small></span>
        </Link>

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
          {user ? (
            <div className="header-actions" style={{ gap: '12px' }}>
              <div ref={menuRef} style={{ position: 'relative', display: 'inline-block' }}>
                <button
                  type="button"
                  className="header-action"
                  onClick={() => setMenuOpen((prev) => !prev)}
                  style={{ cursor: 'pointer', background: 'none', border: 'none' }}
                >
                  <Icon name="user" size={21} />
                  <span>{user.name ? user.name.split(' ')[0] : user.email}</span>
                </button>

                {menuOpen && (
                  <div
                    style={{
                      position: 'absolute',
                      right: 0,
                      top: '100%',
                      marginTop: '8px',
                      minWidth: '190px',
                      backgroundColor: '#fff',
                      border: '1px solid #e4e4e7',
                      borderRadius: '8px',
                      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
                      zIndex: 50,
                      overflow: 'hidden',
                    }}
                  >
                    {user.role === 'ADMIN' ? (
                      <Link
                        to="/admin/products"
                        onClick={() => setMenuOpen(false)}
                        style={{
                          display: 'block',
                          padding: '10px 14px',
                          fontSize: '14px',
                          color: '#18181b',
                          textDecoration: 'none',
                        }}
                      >
                        Painel do Administrador
                      </Link>
                    ) : (
                      <Link
                        to="/meus-pedidos"
                        onClick={() => setMenuOpen(false)}
                        style={{
                          display: 'block',
                          padding: '10px 14px',
                          fontSize: '14px',
                          color: '#18181b',
                          textDecoration: 'none',
                        }}
                      >
                        Meus Pedidos
                      </Link>
                    )}
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={signOut}
                className="header-action"
                style={{ background: 'transparent', border: 0, cursor: 'pointer', color: '#F5C518' }}
                title="Sair da conta"
              >
                Sair
              </button>
            </div>
          ) : loginHref ? (
            <a className="header-action" href={loginHref}>
              <Icon name="user" size={21} />
              <span>Entrar</span>
            </a>
          ) : (
            <Link className="header-action" to="/login">
              <Icon name="user" size={21} />
              <span>Entrar</span>
            </Link>
          )}
         <button
            type="button"
            className="header-action"
            onClick={openCart}
            style={{ background: 'transparent', border: 0, cursor: 'pointer', color: 'inherit' }}
            aria-label="Abrir carrinho"
          >
            <Icon name="cart" size={22} />
            <span>Carrinho {totalItems > 0 ? `(${totalItems})` : ''}</span>
          </button>
        </nav>
      </div>
      <nav className="secondary-nav" aria-label="Seções da loja">
        <div className="container secondary-nav-inner">
          <Link to="/#categorias">Categorias</Link>
          <Link to="/#campanhas">Campanhas</Link>
          <Link to="/#produtos">Produtos</Link>
          <span className="secondary-nav-note">Vista o orgulho de ser CAASO.</span>
        </div>
      </nav>
      <CartDrawer isOpen={isOpen} onClose={closeCart} items={items} />
    </header>
  )
}
