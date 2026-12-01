import { Link } from 'react-router'
import { useAuth } from '../hooks/useAuth'
import './AdminSidebar.css'

type Props = {
  current: 'products' | 'campaigns' | 'orders';
};

export function AdminSidebar({ current }: Props) {
  const { signOut } = useAuth()

  return (
    <aside className="admin-sidebar" aria-label="Navegação administrativa">
      <div>
        <p className="admin-sidebar-brand">CAASO</p>
        <span className="admin-sidebar-caption">ADMINISTRAÇÃO</span>

        <nav className="admin-sidebar-nav">
          <Link className="admin-sidebar-item" to="/">Visão Geral</Link>
          <Link className={`admin-sidebar-item ${current === 'products' ? 'admin-sidebar-item-active' : ''}`} to="/admin/products">Produtos</Link>
          <Link className={`admin-sidebar-item ${current === 'campaigns' ? 'admin-sidebar-item-active' : ''}`} to="/admin/campaigns">Campanhas</Link>
          <Link className="admin-sidebar-item" to="/admin/inventory">Estoque</Link>
          <Link to="/admin/orders" className={`admin-sidebar-item ${current === 'orders' ? 'admin-sidebar-item-active' : ''}`}>Pedidos</Link>
        </nav>
      </div>

      <button type="button" className="admin-sidebar-signout" onClick={signOut}>
        Sair
      </button>
    </aside>
  )
}
