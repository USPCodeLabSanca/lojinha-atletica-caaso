import { useState } from 'react';
import type { SubmitEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string; general?: string }>({});
  const [isLoading, setIsLoading] = useState(false);

  const validateForm = () => {
    const newErrors: { email?: string; password?: string } = {};

    if (!email) {
      newErrors.email = 'O e-mail é obrigatório.';
    } else if (!/^[a-zA-Z0-9._%+-]+@usp\.br$/.test(email)) {
      // Validando se o email é USP
      newErrors.email = 'Informe um e-mail institucional válido (@usp.br).';

      // TODO else if validando se já existe no banco de dados
    }

    if (!password) {
      newErrors.password = 'A senha é obrigatória.';
    } else if (password.length < 6) {
      newErrors.password = 'A senha deve ter pelo menos 6 caracteres.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: SubmitEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsLoading(true);
    setErrors({});

    try {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      // TODO Fazer a procura no banco de dados para a vaidação
      // Esse if vai ser substituido pela busca no banco
      if (email === 'useremail@usp.br' && password === '123456') {
        navigate('/dashboard');
      } else {
        setErrors({ general: 'E-mail ou senha incorretos.' });
      }
    } catch {
      setErrors({ general: 'Ocorreu um erro ao tentar entrar. Tente novamente.' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-screen w-screen items-center justify-center bg-black px-4">
        <div className="w-full max-w-md rounded-2xl bg-zinc-950 p-8 shadow-2xl border border-yellow-500/30">
        <h2 className="text-3xl font-bold text-center text-white mb-6">
            Entrar na Conta
        </h2>

        {errors.general && (
            <div className="mb-4 rounded-lg bg-red-500/10 border border-red-500/50 p-3 text-sm text-red-400">
            {errors.general}
            </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
            <label htmlFor="email" className="block text-sm font-medium text-zinc-300 mb-1">
                E-mail
            </label>
            <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seuemail@usp.br"
                disabled={isLoading}
                className={`w-full rounded-lg bg-zinc-900 px-4 py-2 text-white placeholder-zinc-500 border transition focus:outline-none focus:ring-2 ${
                errors.email
                    ? 'border-red-500 focus:ring-red-500'
                    : 'border-zinc-800 focus:border-yellow-400 focus:ring-yellow-400'
                }`}
            />
            {errors.email && <p className="mt-1 text-xs text-red-400">{errors.email}</p>}
            </div>

            <div>
            <label htmlFor="password" className="block text-sm font-medium text-zinc-300 mb-1">
                Senha
            </label>
            <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                disabled={isLoading}
                className={`w-full rounded-lg bg-zinc-900 px-4 py-2 text-white placeholder-zinc-500 border transition focus:outline-none focus:ring-2 ${
                errors.password
                    ? 'border-red-500 focus:ring-red-500'
                    : 'border-zinc-800 focus:border-yellow-400 focus:ring-yellow-400'
                }`}
            />
            {errors.password && <p className="mt-1 text-xs text-red-400">{errors.password}</p>}
            </div>

            <div className="flex justify-end">
            <Link
                to="/forgot-password"
                className="text-sm text-yellow-400 hover:underline hover:text-yellow-300"
            >
                Esqueci minha senha
            </Link>
            </div>

            <button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-lg bg-yellow-400 py-2.5 font-bold text-black transition hover:bg-yellow-300 focus:outline-none focus:ring-2 focus:ring-yellow-400 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
            {isLoading ? (
                <>
                <svg className="animate-spin h-5 w-5 text-black" viewBox="0 0 24 24" fill="none">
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

        <p className="mt-6 text-center text-sm text-zinc-400">
            Ainda não tem uma conta?{' '}
            <Link to="/register" className="font-semibold text-yellow-400 hover:underline hover:text-yellow-300">
            Cadastre-se
            </Link>
        </p>
        </div>
    </div>
    );
}