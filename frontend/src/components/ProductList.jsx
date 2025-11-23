import { useState, useEffect } from 'react';
import { productService } from '../services/api';
import ProductCard from './ProductCard';
import ProductForm from './ProductForm';

const ProductList = ({ showAdminActions = false }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingProduct, setEditingProduct] = useState(null);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      console.log('🔄 Carregando produtos...');
      const response = await productService.getAll();
      console.log('✅ Produtos carregados:', response.data);
      setProducts(response.data || []);
      setError(null);
    } catch (err) {
      console.error('❌ Erro ao carregar produtos:', err);
      console.error('❌ Detalhes do erro:', {
        status: err.response?.status,
        statusText: err.response?.statusText,
        data: err.response?.data,
        message: err.message,
        url: err.config?.url
      });
      
      // Mensagens de erro mais específicas
      let errorMessage = 'Erro ao carregar produtos';
      
      if (err.response?.data) {
        const errorData = err.response.data;
        if (errorData.message) {
          errorMessage = errorData.message;
        } else if (errorData.error) {
          errorMessage = errorData.error;
        }
      } else if (err.message) {
        if (err.message.includes('Network Error') || err.message.includes('Failed to fetch')) {
          errorMessage = 'Erro de conexão. Verifique se o servidor está rodando em http://localhost:8080';
        } else if (err.message.includes('timeout')) {
          errorMessage = 'Tempo de espera esgotado. O servidor pode estar lento.';
        } else {
          errorMessage = err.message;
        }
      }
      
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setEditingProduct(null);
    setShowForm(true);
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Tem certeza que deseja excluir este produto?')) {
      return;
    }

    try {
      await productService.delete(id);
      loadProducts();
    } catch (err) {
      alert('Erro ao excluir produto');
      console.error(err);
    }
  };

  const handleFormClose = () => {
    setShowForm(false);
    setEditingProduct(null);
  };

  const handleFormSuccess = () => {
    loadProducts();
    handleFormClose();
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="text-lg text-gray-600">Carregando produtos...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          <p className="font-semibold mb-2">❌ {error}</p>
          <p className="text-sm text-red-600 mb-3">
            Verifique o console do navegador (F12) para mais detalhes.
          </p>
          <button
            onClick={loadProducts}
            className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 transition-colors text-sm"
          >
            🔄 Tentar Novamente
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      {showAdminActions ? (
        <div className="mb-6 flex justify-between items-center w-full">
          <h2 className="text-2xl font-bold text-gray-800">Gerenciar Produtos</h2>
          <button
            onClick={handleCreate}
            className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700 transition-colors"
          >
            + Novo Produto
          </button>
        </div>
      ) : (
        <div className="mb-6 w-full">
          <h2 className="text-2xl font-bold text-gray-800 text-center">Produtos</h2>
        </div>
      )}

      {showForm && (
        <ProductForm
          product={editingProduct}
          onClose={handleFormClose}
          onSuccess={handleFormSuccess}
        />
      )}

      {products.length === 0 ? (
        <div className="text-center py-12 text-gray-600">
          Nenhum produto encontrado.
        </div>
      ) : (
        <div className="w-full flex justify-center">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 items-stretch justify-items-center w-full">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onEdit={handleEdit}
                onDelete={handleDelete}
                showAdminActions={showAdminActions}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductList;



