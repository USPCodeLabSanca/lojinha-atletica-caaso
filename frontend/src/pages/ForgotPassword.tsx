import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router';
import { authService } from '../services/auth.service';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const validateForm = () => {
    if (!email.trim()) {
      setError('O e-mail é obrigatório.');
      return false;
    }

    if (!/^[a-zA-Z0-9._%+-]+@usp\.br$/.test(email.trim())) {
      setError('Informe um e-mail institucional válido (@usp.br).');
      return false;
    }

    setError('');
    return true;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsLoading(true);

    try {
      await authService.forgotPassword({email: email.trim(),});
      setSuccess(true);
    } catch {
      setError('Erro ao enviar o e-mail de recuperação. Tente novamente.');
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
          <h2 className="text-3xl font-extrabold tracking-tight text-[#FFFDF7] mb-2">
            Recuperar Senha
          </h2>
          <p className="text-sm text-[#c0c0c0]">
            Informe seu e-mail institucional para receber as instruções de redefinição.
          </p>
        </div>

        {success ? (
          <div className="space-y-6">
            <div className="rounded-xl bg-green-500/10 border border-green-500/40 p-4 text-center text-sm text-green-400">
              Caso exista uma conta vinculada a <strong>{email.trim()}</strong>, enviaremos um link para redefinir sua senha. Verifique sua caixa de entrada e spam.
            </div>

            <Link
              to="/login"
              className="block w-full rounded-xl bg-[#F5C518] py-3 font-extrabold text-[#151515] text-center transition hover:bg-[#FFDE21] hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-[#FFDE21]"
            >
              Voltar para o Login
            </Link>
          </div>
        ) : (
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
                  error
                    ? 'border-red-500 focus:ring-red-500'
                    : 'border-[#363636] focus:border-[#F5C518] focus:ring-[#F5C518]'
                }`}
              />
              {error && <p className="mt-1 text-xs font-medium text-red-400">{error}</p>}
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
                  <span>Enviando...</span>
                </>
              ) : (
                'Enviar e-mail'
              )}
            </button>

            <p className="mt-6 text-center text-sm text-[#c0c0c0]">
              Lembrou a senha?{' '}
              <Link to="/login" className="font-bold text-[#F5C518] hover:underline hover:text-[#FFDE21]">
                Entrar
              </Link>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}