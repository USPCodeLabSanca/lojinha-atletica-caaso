import { Navigate, Outlet, Route, Routes } from 'react-router';

import HomePage from './routes/HomePage/homepage';

import ProductPage from './routes/ProductPage/ProductPage';

import CheckoutPage from './routes/CheckoutPage/CheckoutPage';
import MyOrdersPage from './routes/MyOrdersPage/MyOrdersPage';
import OrderDetailPage from './routes/MyOrdersPage/OrderDetailPage';

import Login from './pages/Login';
import Register from './pages/Register';

import ForgotPassword from './pages/ForgotPassword';

import AdminProductsPage from './routes/AdminProducts/AdminProductsPage';
import AdminCampaignsPage from './routes/AdminCampaigns/AdminCampaignsPage';
import AdminOrdersPage from './routes/AdminOrders/AdminOrdersPage';

import { AuthProvider } from './contexts/AuthContext';
import { PrivateRoute } from './components/PrivateRoute';
import { CartProvider } from './contexts/CartContext';

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Routes>
          {/* Rotas públicas */}
          <Route element={<Outlet />}>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
          </Route>

          {/* Vitrine pública para visitantes e usuários */}
          <Route element={<Outlet />}>
            <Route path="/" element={<HomePage />} />
          </Route>

          {/* Rotas para usuários autenticados */}
          <Route element={<PrivateRoute />}>
            <Route path="/produtos/:id" element={<ProductPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/meus-pedidos" element={<MyOrdersPage/>} />
            <Route path="/meus-pedidos/:id" element={<OrderDetailPage />} />
          </Route>

          {/* Rotas exclusivas de ADMIN */}
          <Route element={<PrivateRoute requiredRole="ADMIN" />}>
            <Route path="/admin/products" element={<AdminProductsPage />} />
            <Route path="/admin/campaigns" element={<AdminCampaignsPage />} />
            <Route path="/admin/orders" element={<AdminOrdersPage />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </CartProvider>
    </AuthProvider>
  );
}
