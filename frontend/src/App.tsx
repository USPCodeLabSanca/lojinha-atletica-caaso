import { Navigate, Route, Routes } from 'react-router';
import HomePage from './routes/HomePage/homepage';
import ProductPage from './routes/ProductPage/ProductPage';
import CheckoutPage from './routes/CheckoutPage/CheckoutPage';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';

import { AuthProvider } from './contexts/AuthContext';
import { PrivateRoute } from './components/PrivateRoute';
import { CartProvider } from './contexts/CartContext';

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Routes>
          {/* Rotas públicas */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />

          {/* Rotas para qualquer usuário logado */}
          <Route element={<PrivateRoute />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/produtos/:id" element={<ProductPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
          </Route>

          {/* Rotas exclusivas de ADMIN */}
          {/* Não implementado ainda */}
          <Route element={<PrivateRoute requiredRole="ADMIN" />}>
            <Route path="/admin" element={<div>Painel Admin</div>} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </CartProvider>
    </AuthProvider>
  );
}