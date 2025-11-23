import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8080/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para adicionar token JWT em todas as requisições
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para tratar erros de autenticação
api.interceptors.response.use(
  (response) => {
    // Log de respostas bem-sucedidas para debug
    if (response.config.url?.includes('/auth/login')) {
      console.log('🔍 Interceptor - Resposta de login recebida:', {
        status: response.status,
        statusText: response.statusText,
        data: response.data,
        headers: response.headers
      });
    }
    return response;
  },
  (error) => {
    console.error('🔍 Interceptor - Erro capturado:', {
      url: error.config?.url,
      status: error.response?.status,
      statusText: error.response?.statusText,
      data: error.response?.data,
      message: error.message
    });
    
    // Tratamento específico para 404
    if (error.response?.status === 404) {
      const errorData = error.response.data;
      if (errorData && typeof errorData === 'object') {
        // Se o backend retornou uma mensagem, usa ela
        if (errorData.message) {
          error.response.data = { ...errorData, error: errorData.message };
        } else if (!errorData.error) {
          // Se não tem mensagem, adiciona uma genérica
          error.response.data = { ...errorData, error: 'Recurso não encontrado' };
        }
      }
    }
    
    if (error.response?.status === 401 || error.response?.status === 403) {
      // Token inválido ou expirado - mas não redireciona se for login/register
      if (!error.config?.url?.includes('/auth/login') && !error.config?.url?.includes('/auth/register')) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export const authService = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (name, email, password) => api.post('/auth/register', { name, email, password }),
};

export const productService = {
  getAll: () => api.get('/products'),
  getById: (id) => api.get(`/products/${id}`),
  create: (product) => {
    console.log('Criando produto:', product);
    return api.post('/products', product);
  },
  update: (id, product) => {
    console.log('Atualizando produto:', id, product);
    return api.put(`/products/${id}`, product);
  },
  delete: (id) => api.delete(`/products/${id}`),
};

export const orderService = {
  create: (order) => api.post('/orders', order),
  getAll: () => api.get('/orders'),
  getById: (id) => api.get(`/orders/${id}`),
};

export default api;

