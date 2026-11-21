import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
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
    } else if (password.length < 8) {
      newErrors.password = 'A senha deve ter pelo menos 8 caracteres.';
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
    <div className="flex min-h-screen w-full items-center justify-center bg-[#151515] px-4 py-8 text-[#FFFDF7]">
      <div className="w-full max-w-md rounded-2xl bg-[#202020] p-8 shadow-2xl border border-[#363636]">
        <div className="mb-6 text-center">
          <span className="inline-block rounded bg-[#F5C518] px-2.5 py-1 text-[10px] font-extrabold tracking-widest text-[#151515] uppercase mb-3">
            Atlética CAASO
          </span>
          <h2 className="text-3xl font-extrabold tracking-tight text-[#FFFDF7]">
            Criar Conta
          </h2>
        </div>

        {errors.general && (
          <div className="mb-4 rounded-lg bg-red-500/10 border border-red-500/40 p-3 text-sm text-red-400">
            {errors.general}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {/* Nome */}
          <div>
            <label htmlFor="name" className="block text-sm font-bold text-[#e8e8e8] mb-1">
              Nome Completo
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Seu nome"
              disabled={isLoading}
              className={`w-full rounded-xl bg-[#151515] px-4 py-2.5 text-[#FFFDF7] placeholder-[#85847D] border transition focus:outline-none focus:ring-2 ${
                errors.name
                  ? 'border-red-500 focus:ring-red-500'
                  : 'border-[#363636] focus:border-[#F5C518] focus:ring-[#F5C518]'
              }`}
            />
            {errors.name && <p className="mt-1 text-xs font-medium text-red-400">{errors.name}</p>}
          </div>

          {/* E-mail */}
          <div>
            <label htmlFor="email" className="block text-sm font-bold text-[#e8e8e8] mb-1">
              E-mail
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seuemail@usp.br"
              disabled={isLoading}
              className={`w-full rounded-xl bg-[#151515] px-4 py-2.5 text-[#FFFDF7] placeholder-[#85847D] border transition focus:outline-none focus:ring-2 ${
                errors.email
                  ? 'border-red-500 focus:ring-red-500'
                  : 'border-[#363636] focus:border-[#F5C518] focus:ring-[#F5C518]'
              }`}
            />
            {errors.email && <p className="mt-1 text-xs font-medium text-red-400">{errors.email}</p>}
          </div>

          {/* Senha */}
          <div>
            <label htmlFor="password" className="block text-sm font-bold text-[#e8e8e8] mb-1">
              Senha
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              disabled={isLoading}
              className={`w-full rounded-xl bg-[#151515] px-4 py-2.5 text-[#FFFDF7] placeholder-[#85847D] border transition focus:outline-none focus:ring-2 ${
                errors.password
                  ? 'border-red-500 focus:ring-red-500'
                  : 'border-[#363636] focus:border-[#F5C518] focus:ring-[#F5C518]'
              }`}
            />
            {errors.password && <p className="mt-1 text-xs font-medium text-red-400">{errors.password}</p>}
          </div>

          {/* Confirmar Senha */}
          <div>
            <label htmlFor="confirmPassword" className="block text-sm font-bold text-[#e8e8e8] mb-1">
              Confirmar Senha
            </label>
            <input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              disabled={isLoading}
              className={`w-full rounded-xl bg-[#151515] px-4 py-2.5 text-[#FFFDF7] placeholder-[#85847D] border transition focus:outline-none focus:ring-2 ${
                errors.confirmPassword
                  ? 'border-red-500 focus:ring-red-500'
                  : 'border-[#363636] focus:border-[#F5C518] focus:ring-[#F5C518]'
              }`}
            />
            {errors.confirmPassword && (
              <p className="mt-1 text-xs font-medium text-red-400">{errors.confirmPassword}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-xl bg-[#F5C518] py-3 font-extrabold text-[#151515] transition hover:bg-[#FFDE21] hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-[#FFDE21] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 flex items-center justify-center gap-2 mt-2"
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

        <p className="mt-6 text-center text-sm text-[#c0c0c0]">
          Já tem uma conta?{' '}
          <Link to="/login" className="font-bold text-[#F5C518] hover:underline hover:text-[#FFDE21]">
            Entrar
          </Link>
        </p>
      </div>
    </div>
  );
}