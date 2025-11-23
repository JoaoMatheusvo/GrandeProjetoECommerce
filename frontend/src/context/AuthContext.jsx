import { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/api';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve ser usado dentro de AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    if (saved && token) {
      return JSON.parse(saved);
    }
    return null;
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem('user', JSON.stringify(user));
    } else {
      localStorage.removeItem('user');
      localStorage.removeItem('token');
    }
  }, [user]);

  const register = async (name, email, password) => {
    try {
      const response = await authService.register(name, email, password);
      const { token, email: userEmail, name: userName, role } = response.data;
      
      const userData = {
        email: userEmail,
        role: role.toLowerCase(),
        name: userName
      };
      
      localStorage.setItem('token', token);
      setUser(userData);
      return { success: true, user: userData };
    } catch (error) {
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.error || 
                          'Erro ao realizar cadastro. Verifique os dados e tente novamente.';
      return { success: false, error: errorMessage };
    }
  };

  const login = async (email, password) => {
    try {
      console.log('🔐 Tentando fazer login com:', email);
      const response = await authService.login(email, password);
      console.log('✅ Resposta completa do servidor:', response);
      console.log('📦 response.data:', response.data);
      console.log('📦 Tipo de response.data:', typeof response.data);
      console.log('📦 Keys de response.data:', Object.keys(response.data || {}));
      
      // Tenta diferentes formatos de resposta
      const data = response.data;
      const token = data?.token || data?.Token;
      const userEmail = data?.email || data?.Email;
      const userName = data?.name || data?.Name;
      const role = data?.role || data?.Role;
      
      console.log('🔍 Valores extraídos:', { token: token ? '[PRESENTE]' : '[AUSENTE]', userEmail, userName, role });
      
      if (!token) {
        console.error('❌ Token não encontrado na resposta');
        console.error('📋 Resposta completa:', JSON.stringify(data, null, 2));
        return { success: false, error: 'Token não recebido do servidor. Verifique os logs do console.' };
      }
      
      const userData = {
        email: userEmail || email,
        role: role ? (typeof role === 'string' ? role.toLowerCase() : role.toString().toLowerCase()) : 'user',
        name: userName || 'Usuário'
      };
      
      console.log('👤 Dados do usuário criados:', userData);
      localStorage.setItem('token', token);
      setUser(userData);
      console.log('✅ Login concluído com sucesso!');
      return { success: true, user: userData };
    } catch (error) {
      console.error('❌ Erro no login:', error);
      console.error('📋 Detalhes completos do erro:', {
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        headers: error.response?.headers,
        message: error.message,
        stack: error.stack
      });
      
      // Verifica se é um erro de rede
      if (!error.response) {
        console.error('❌ Erro de rede - servidor não respondeu');
        return { success: false, error: 'Erro de conexão. Verifique se o servidor está rodando.' };
      }
      
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.error || 
                          error.message ||
                          'Credenciais inválidas. Verifique seu email e senha.';
      return { success: false, error: errorMessage };
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  const isAdmin = () => {
    return user?.role === 'ADMIN' || user?.role === 'admin';
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        register,
        logout,
        isAdmin,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};



