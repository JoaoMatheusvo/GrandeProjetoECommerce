import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const { login, register, isAuthenticated, isAdmin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    // Se já estiver autenticado, redireciona
    if (isAuthenticated) {
      if (isAdmin()) {
        navigate('/admin');
      } else {
        navigate('/');
      }
    }
  }, [isAuthenticated, isAdmin, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (isRegistering) {
      // Cadastro de novo usuário
      if (!name || !email || !password || !confirmPassword) {
        setError('Por favor, preencha todos os campos');
        return;
      }

      if (password !== confirmPassword) {
        setError('As senhas não coincidem');
        return;
      }

      if (password.length < 6) {
        setError('A senha deve ter pelo menos 6 caracteres');
        return;
      }

      const result = await register(name, email, password);
      if (result.success) {
        setSuccess('Cadastro realizado com sucesso! Redirecionando...');
        setTimeout(() => {
          navigate('/');
        }, 1500);
      } else {
        setError(result.error || 'Erro ao realizar cadastro');
      }
    } else {
      // Login
        if (!email || !password) {
          setError('Por favor, preencha todos os campos');
          return;
        }

      const result = await login(email, password);
        if (result.success) {
        // Redireciona baseado no role do usuário
        if (result.user?.role === 'ADMIN' || result.user?.role === 'admin') {
          navigate('/admin');
        } else {
          navigate('/');
        }
      } else {
        setError(result.error || 'Erro ao fazer login');
      }
    }
  };

  const resetForm = () => {
    setEmail('');
    setPassword('');
    setName('');
    setConfirmPassword('');
    setError('');
    setSuccess('');
  };

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center px-4 py-8" style={{ backgroundColor: '#000000' }}>
      {/* Logo e Nome do Site - Acima do Card */}
      <div className="text-center mb-8">
        <div className="text-6xl mb-4">🛒</div>
        <h1 className="text-4xl font-bold text-white mb-2">
          E-Commerce High-Tech
        </h1>
        <p className="text-gray-400 text-lg">
          {isRegistering ? 'Crie sua conta' : 'Bem-vindo! Faça login para continuar'}
        </p>
      </div>

      {/* Card de Login */}
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8">

        {!isRegistering && (
          <div className="mb-6">
            <button
              onClick={() => {
                setIsRegistering(true);
                resetForm();
              }}
              className="w-full py-2 px-4 rounded-lg font-semibold transition-colors text-sm bg-gray-200 text-gray-700 hover:bg-gray-300"
            >
              Não tem conta? Cadastre-se aqui
            </button>
          </div>
        )}

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
            {success}
          </div>
        )}


        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegistering && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nome Completo
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Seu nome completo"
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              E-mail
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu@email.com"
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Senha
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Sua senha"
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {isRegistering && (
              <p className="mt-1 text-xs text-gray-500">Mínimo de 6 caracteres</p>
            )}
          </div>

          {isRegistering && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Confirmar Senha
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirme sua senha"
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
          )}

          <button
            type="submit"
            className={`w-full py-3 px-4 rounded-lg transition-colors font-semibold text-lg ${
              isRegistering
                ? 'bg-green-600 text-white hover:bg-green-700'
                : 'bg-blue-600 text-white hover:bg-blue-700'
            }`}
          >
            {isRegistering ? 'Cadastrar' : 'Entrar'}
          </button>
        </form>

        {isRegistering && (
          <p className="mt-4 text-center text-sm text-gray-600">
            Já tem conta?{' '}
            <button
              onClick={() => {
                setIsRegistering(false);
                resetForm();
              }}
              className="text-blue-600 hover:text-blue-800 font-semibold underline"
            >
              Faça login aqui
            </button>
          </p>
        )}
      </div>
    </div>
  );
};

export default Login;

