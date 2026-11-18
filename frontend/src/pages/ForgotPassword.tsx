import { useState } from 'react';
import type { SubmitEvent } from 'react';
import { Link } from 'react-router-dom';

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

  const handleSubmit = async (e: SubmitEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsLoading(true);

    try {
      // Simulação do envio de e-mail de recuperação
      await new Promise((resolve) => setTimeout(resolve, 1500));
      setSuccess(true);
    } catch {
      setError('Erro ao enviar o e-mail de recuperação. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-screen w-screen items-center justify-center bg-[#151515] px-4">
      <div className="w-full max-w-md rounded-2xl bg-[#292929] p-8 shadow-2xl border border-[#F5C518]/30">
        <h2 className="text-3xl font-bold text-center text-[#FFFDF7] mb-2">Recuperar Senha</h2>
        <p className="text-sm text-center text-[#E8E5DA]/80 mb-6">
          Informe seu e-mail institucional para receber as instruções de redefinição.
        </p>

        {success ? (
          <div className="space-y-6">
            <div className="rounded-lg bg-green-500/10 border border-green-500/50 p-4 text-center text-sm text-green-400">
              Enviamos um link de redefinição para <strong>{email.trim()}</strong>. Verifique sua caixa de entrada e spam.
            </div>

            <Link
              to="/login"
              className="block w-full rounded-lg bg-[#F5C518] py-2.5 font-bold text-[#151515] text-center transition hover:bg-[#FFDE21] focus:outline-none focus:ring-2 focus:ring-[#FFDE21]"
            >
              Voltar para o Login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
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
                  error
                    ? 'border-red-500 focus:ring-red-500'
                    : 'border-[#62625E]/50 focus:border-[#F5C518] focus:ring-[#F5C518]'
                }`}
              />
              {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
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
                  <span>Enviando...</span>
                </>
              ) : (
                'Enviar e-mail'
              )}
            </button>

            <p className="mt-6 text-center text-sm text-[#E8E5DA]/80">
              Lembrou a senha?{' '}
              <Link to="/login" className="font-semibold text-[#F5C518] hover:underline hover:text-[#FFDE21]">
                Entrar
              </Link>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}