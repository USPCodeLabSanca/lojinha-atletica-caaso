import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { GoogleLogin } from '@react-oauth/google';
import { authService } from '../services/auth.service';

function decodeJwtPayload(token: string) {
  const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
  return JSON.parse(decodeURIComponent(escape(atob(base64))));
}

export default function RegisterPage() {
  const navigate = useNavigate();

  const [credential, setCredential] = useState('');
  const [verifiedEmail, setVerifiedEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{
    name?: string;
    password?: string;
    general?: string;
  }>({});

  function handleGoogleVerify(token?: string) {
    if (!token) {
      setErrors({ general: 'Não foi possível obter a validação do Google.' });
      return;
    }

    try {
      const payload = decodeJwtPayload(token);
      const email = String(payload.email ?? '').toLowerCase();

      if (!email.endsWith('@usp.br')) {
        setErrors({ general: 'Selecione uma conta institucional válida (@usp.br).' });
        return;
      }

      setErrors({});
      setCredential(token);
      setVerifiedEmail(email);
      if (payload.name && !name) setName(payload.name);
    } catch {
      setErrors({ general: 'Erro ao ler os dados da conta Google.' });
    }
  }

  function validateForm() {
    const newErrors: { name?: string; password?: string } = {};

    if (!name.trim()) {
      newErrors.name = 'O nome é obrigatório.';
    }

    if (!password) {
      newErrors.password = 'A senha é obrigatória.';
    } else if (password.length < 8) {
      newErrors.password = 'A senha deve ter pelo menos 8 caracteres.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!credential || loading || !validateForm()) return;

    setLoading(true);
    setErrors({});

    try {
      await authService.register({
        credential,
        name: name.trim(),
        password,
      });
      navigate('/login');
    } catch (err) {
      setErrors({
        general: err instanceof Error ? err.message : 'Erro ao concluir o cadastro.',
      });
    } finally {
      setLoading(false);
    }
  }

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

        {!credential ? (
          <div className="space-y-5">
            <p className="text-center text-sm text-[#c0c0c0]">
              Para começar, valide seu e-mail institucional{' '}
              <strong className="text-[#FFFDF7]">@usp.br</strong> pelo Google:
            </p>

            <div className="flex justify-center">
              <GoogleLogin
                hosted_domain="usp.br"
                theme="filled_black"
                shape="pill"
                size="large"
                text="continue_with"
                onSuccess={(res) => handleGoogleVerify(res.credential)}
                onError={() =>
                  setErrors({ general: 'Falha ao conectar com o Google.' })
                }
              />
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="email" className="block text-sm font-bold text-[#e8e8e8]">
                  E-mail USP verificado
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setCredential('');
                    setVerifiedEmail('');
                    setErrors({});
                  }}
                  className="text-xs font-semibold text-[#F5C518] hover:underline hover:text-[#FFDE21]"
                >
                  Trocar conta
                </button>
              </div>
              <input
                id="email"
                type="email"
                value={verifiedEmail}
                disabled
                className="w-full rounded-xl bg-[#151515]/60 px-4 py-2.5 text-[#85847D] border border-[#363636] cursor-not-allowed"
              />
            </div>

            <div>
              <label htmlFor="name" className="block text-sm font-bold text-[#e8e8e8] mb-1">
                Nome completo
              </label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Seu nome"
                disabled={loading}
                className={`w-full rounded-xl bg-[#151515] px-4 py-2.5 text-[#FFFDF7] placeholder-[#85847D] border transition focus:outline-none focus:ring-2 ${
                  errors.name
                    ? 'border-red-500 focus:ring-red-500'
                    : 'border-[#363636] focus:border-[#F5C518] focus:ring-[#F5C518]'
                }`}
              />
              {errors.name && (
                <p className="mt-1 text-xs font-medium text-red-400">{errors.name}</p>
              )}
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-bold text-[#e8e8e8] mb-1">
                Crie sua senha
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                disabled={loading}
                className={`w-full rounded-xl bg-[#151515] px-4 py-2.5 text-[#FFFDF7] placeholder-[#85847D] border transition focus:outline-none focus:ring-2 ${
                  errors.password
                    ? 'border-red-500 focus:ring-red-500'
                    : 'border-[#363636] focus:border-[#F5C518] focus:ring-[#F5C518]'
                }`}
              />
              {errors.password && (
                <p className="mt-1 text-xs font-medium text-red-400">{errors.password}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#F5C518] py-3 font-extrabold text-[#151515] transition hover:bg-[#FFDE21] hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-[#FFDE21] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-5 w-5 text-[#151515]" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  <span>Criando conta...</span>
                </>
              ) : (
                'Criar conta'
              )}
            </button>
          </form>
        )}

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