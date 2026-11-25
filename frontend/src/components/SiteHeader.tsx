import { type FormEvent } from 'react';
import { Link } from 'react-router';
import { useAuth } from '../hooks/useAuth';
import { useCart } from '../contexts/CartContext';
import { CartDrawer } from '../routes/CartDrawer/CartDrawer';
import { Icon } from './Icon';
import caasoLogo from '../assets/caaso-logo.png';

type Props = {
  search: string;
  onSearchChange: (value: string) => void;
  onSearchSubmit: () => void;
  loginHref?: string;
};

export function SiteHeader({
  search,
  onSearchChange,
  onSearchSubmit,
  loginHref,
}: Props) {
  const { user, signOut } = useAuth();
  const { items, totalItems, isOpen, openCart, closeCart } = useCart();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSearchSubmit();
  }

  return (
    <header className="site-header" id="topo">
      <div className="header-inner container">
        <Link className="brand" to="/" aria-label="CAASO Store — início">
          <img className="brand-logo" src={caasoLogo} alt="" />
          <span className="brand-name">
            ATLÉTICA <strong>CAASO</strong>
            <small>LOJA OFICIAL</small>
          </span>
        </Link>

        <form
          className="header-search"
          role="search"
          onSubmit={handleSubmit}
        >
          <Icon name="search" size={19} />
          <label className="visually-hidden" htmlFor="search-products">
            Buscar produtos
          </label>
          <input
            id="search-products"
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="O que você está procurando?"
          />
          {search.trim() && (
            <button
              type="button"
              className="clear-search"
              onClick={() => onSearchChange('')}
              aria-label="Limpar busca"
            >
              <Icon name="close" size={16} />
            </button>
          )}
          <button className="search-submit" type="submit">
            Buscar
          </button>
        </form>

        <nav
          className="header-actions"
          aria-label="Acesso à conta e compras"
        >
          {user ? (
            <div className="header-actions" style={{ gap: '12px' }}>
              <span
                className="header-action"
                style={{ cursor: 'default' }}
              >
                <Icon name="user" size={21} />
                <span>
                  {user.name ? user.name.split(' ')[0] : user.email}
                </span>
              </span>
              <button
                type="button"
                onClick={signOut}
                className="header-action"
                style={{
                  background: 'transparent',
                  border: 0,
                  cursor: 'pointer',
                  color: '#F5C518',
                }}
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
            style={{
              background: 'transparent',
              border: 0,
              cursor: 'pointer',
              color: 'inherit',
            }}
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
          <span className="secondary-nav-note">
            Vista o orgulho de ser CAASO.
          </span>
        </div>
      </nav>

      <CartDrawer isOpen={isOpen} onClose={closeCart} items={items} />
    </header>
  );
}