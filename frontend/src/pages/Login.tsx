import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { useAuth } from '../hooks/useAuth';

export default function Login() {
  const navigate = useNavigate();
  const { signIn } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<{
    email?: string;
    password?: string;
    general?: string;
  }>({});

  const validateForm = () => {
    const newErrors: { email?: string; password?: string } = {};

    if (!email.trim()) {
      newErrors.email = 'O e-mail é obrigatório.';
    } else if (!/^[a-zA-Z0-9._%+-]+@usp\.br$/.test(email.trim())) {
      newErrors.email = 'Informe um e-mail institucional válido (@usp.br).';
    }

    if (!password) {
      newErrors.password = 'A senha é obrigatória.';
    } else if (password.length < 8) {
      newErrors.password = 'A senha deve ter pelo menos 8 caracteres.';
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
      await signIn({ email: email.trim(), password });
      navigate('/');
    } catch (err) {
      setErrors({
        general: err instanceof Error ? err.message : 'Erro ao realizar login.',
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
            Entrar na Conta
          </h2>
        </div>

        {errors.general && (
          <div className="mb-4 rounded-lg bg-red-500/10 border border-red-500/40 p-3 text-sm text-red-400">
            {errors.general}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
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

          <div className="flex justify-end">
            <Link
              to="/forgot-password"
              className="text-sm font-semibold text-[#F5C518] hover:underline hover:text-[#FFDE21]"
            >
              Esqueci minha senha
            </Link>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-xl bg-[#F5C518] py-3 font-extrabold text-[#151515] transition hover:bg-[#FFDE21] hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-[#FFDE21] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <>
                <svg className="animate-spin h-5 w-5 text-[#151515]" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                <span>Entrando...</span>
              </>
            ) : (
              'Entrar'
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#c0c0c0]">
          Ainda não tem uma conta?{' '}
          <Link to="/register" className="font-bold text-[#F5C518] hover:underline hover:text-[#FFDE21]">
            Cadastre-se
          </Link>
        </p>
      </div>
    </div>
  );
}