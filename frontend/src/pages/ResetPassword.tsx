
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { authService } from '../services/auth.service';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: { preventDefault: () => void }) => {
    e.preventDefault();
    setError('');

    if (!token) {
      setError('Link de redefinição inválido.');
      return;
    }

    if (password.length < 8 || password.length > 128) {
      setError('A senha deve ter pelo menos 8 caracteres.');
      return;
    }

    if (password !== confirmPassword) {
      setError('As senhas não coincidem.');
      return;
    }

    setIsLoading(true);

    try {
      await authService.resetPassword({
        token,
        newPassword: password,
      });

      setSuccess(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Erro ao redefinir a senha.',
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#151515] px-4 py-8 text-[#FFFDF7]">
      <div className="w-full max-w-md rounded-2xl border border-[#363636] bg-[#202020] p-8 shadow-2xl">
        <div className="mb-6 text-center">
          <span className="mb-3 inline-block rounded bg-[#F5C518] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-widest text-[#151515]">
            Atlética CAASO
          </span>

          <h2 className="text-3xl font-extrabold tracking-tight">
            Redefinir senha
          </h2>
        </div>

        {success ? (
          <div className="text-center">
            <p className="mb-6 text-sm text-[#c0c0c0]">
              Sua senha foi redefinida com sucesso. Agora você já pode entrar
              na sua conta.
            </p>

            <Link
              to="/login"
              className="block w-full rounded-xl bg-[#F5C518] py-3 text-center font-extrabold text-[#151515] transition hover:bg-[#FFDE21]"
            >
              Ir para o login
            </Link>
          </div>
        ) : (
          <>
            {error && (
              <div className="mb-4 rounded-lg border border-red-500/40 bg-red-500/10 p-3 text-sm text-red-400">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div>
                <label
                  htmlFor="password"
                  className="mb-1 block text-sm font-bold text-[#e8e8e8]"
                >
                  Nova senha
                </label>

                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mínimo de 8 caracteres"
                  disabled={isLoading}
                  required
                  minLength={8}
                  maxLength={128}
                  autoComplete="new-password"
                  className="w-full rounded-xl border border-[#363636] bg-[#151515] px-4 py-2.5 text-[#FFFDF7] placeholder-[#85847D] transition focus:border-[#F5C518] focus:outline-none focus:ring-2 focus:ring-[#F5C518] disabled:opacity-50"
                />
              </div>

              <div>
                <label
                  htmlFor="confirmPassword"
                  className="mb-1 block text-sm font-bold text-[#e8e8e8]"
                >
                  Confirmar nova senha
                </label>

                <input
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Digite a senha novamente"
                  disabled={isLoading}
                  required
                  maxLength={128}
                  autoComplete="new-password"
                  className="w-full rounded-xl border border-[#363636] bg-[#151515] px-4 py-2.5 text-[#FFFDF7] placeholder-[#85847D] transition focus:border-[#F5C518] focus:outline-none focus:ring-2 focus:ring-[#F5C518] disabled:opacity-50"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="flex w-full items-center justify-center rounded-xl bg-[#F5C518] py-3 font-extrabold text-[#151515] transition hover:bg-[#FFDE21] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isLoading ? 'Redefinindo...' : 'Redefinir senha'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}