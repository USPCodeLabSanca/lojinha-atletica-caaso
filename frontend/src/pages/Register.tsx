import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authService } from '../services/auth.service';

export default function Register() {
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
    general?: string;
  }>({});
  const [isLoading, setIsLoading] = useState(false);

  const validateForm = () => {
    const newErrors: typeof errors = {};

    if (!name.trim()) {
      newErrors.name = 'O nome é obrigatório.';
    }

    if (!email.trim()) {
      newErrors.email = 'O e-mail é obrigatório.';
    } else if (!/^[a-zA-Z0-9._%+-]+@usp\.br$/.test(email.trim())) {
      // Validando se o email é USP
      newErrors.email = 'Informe um e-mail institucional válido (@usp.br).';
    }

    if (!password) {
      newErrors.password = 'A senha é obrigatória.';
    } else if (password.length < 6) {
      newErrors.password = 'A senha deve ter pelo menos 6 caracteres.';
    }

    if (password !== confirmPassword) {
      newErrors.confirmPassword = 'As senhas não coincidem.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsLoading(true);
    setErrors({});

    try {
      await authService.register({
        name: name.trim(),
        email: email.trim(),
        password,
      });
      // Redireciona para a tela de login após cadastrar
      navigate('/login');
    } catch (err) {
      setErrors({
        general: err instanceof Error ? err.message : 'Erro ao criar conta.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-screen w-screen items-center justify-center bg-[#151515] px-4">
      <div className="w-full max-w-md rounded-2xl bg-[#292929] p-8 shadow-2xl border border-[#F5C518]/30">
        <h2 className="text-3xl font-bold text-center text-[#FFFDF7] mb-6">Criar Conta</h2>

        {errors.general && (
          <div className="mb-4 rounded-lg bg-red-500/10 border border-red-500/50 p-3 text-sm text-red-400">
            {errors.general}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {/* Nome */}
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-[#E8E5DA] mb-1">
              Nome Completo
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Seu nome"
              disabled={isLoading}
              className={`w-full rounded-lg bg-[#151515] px-4 py-2 text-[#FFFDF7] placeholder-[#62625E] border transition focus:outline-none focus:ring-2 ${
                errors.name
                  ? 'border-red-500 focus:ring-red-500'
                  : 'border-[#62625E]/50 focus:border-[#F5C518] focus:ring-[#F5C518]'
              }`}
            />
            {errors.name && <p className="mt-1 text-xs text-red-400">{errors.name}</p>}
          </div>

          {/* E-mail */}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-[#E8E5DA] mb-1">
              E-mail
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seuemail@usp.br"
              disabled={isLoading}
              className={`w-full rounded-lg bg-[#151515] px-4 py-2 text-[#FFFDF7] placeholder-[#62625E] border transition focus:outline-none focus:ring-2 ${
                errors.email
                  ? 'border-red-500 focus:ring-red-500'
                  : 'border-[#62625E]/50 focus:border-[#F5C518] focus:ring-[#F5C518]'
              }`}
            />
            {errors.email && <p className="mt-1 text-xs text-red-400">{errors.email}</p>}
          </div>

          {/* Senha */}
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-[#E8E5DA] mb-1">
              Senha
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              disabled={isLoading}
              className={`w-full rounded-lg bg-[#151515] px-4 py-2 text-[#FFFDF7] placeholder-[#62625E] border transition focus:outline-none focus:ring-2 ${
                errors.password
                  ? 'border-red-500 focus:ring-red-500'
                  : 'border-[#62625E]/50 focus:border-[#F5C518] focus:ring-[#F5C518]'
              }`}
            />
            {errors.password && <p className="mt-1 text-xs text-red-400">{errors.password}</p>}
          </div>

          {/* Confirmar Senha */}
          <div>
            <label htmlFor="confirmPassword" className="block text-sm font-medium text-[#E8E5DA] mb-1">
              Confirmar Senha
            </label>
            <input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              disabled={isLoading}
              className={`w-full rounded-lg bg-[#151515] px-4 py-2 text-[#FFFDF7] placeholder-[#62625E] border transition focus:outline-none focus:ring-2 ${
                errors.confirmPassword
                  ? 'border-red-500 focus:ring-red-500'
                  : 'border-[#62625E]/50 focus:border-[#F5C518] focus:ring-[#F5C518]'
              }`}
            />
            {errors.confirmPassword && (
              <p className="mt-1 text-xs text-red-400">{errors.confirmPassword}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-lg bg-[#F5C518] py-2.5 font-bold text-[#151515] transition hover:bg-[#FFDE21] focus:outline-none focus:ring-2 focus:ring-[#FFDE21] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-2"
          >
            {isLoading ? (
              <>
                <svg className="animate-spin h-5 w-5 text-[#151515]" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                <span>Cadastrando...</span>
              </>
            ) : (
              'Cadastrar'
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#E8E5DA]/80">
          Já tem uma conta?{' '}
          <Link to="/login" className="font-semibold text-[#F5C518] hover:underline hover:text-[#FFDE21]">
            Entrar
          </Link>
        </p>
      </div>
    </div>
  );
}