import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { orderService } from '../services/api';

const OrderSuccess = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadOrder = async () => {
      try {
        setLoading(true);
        setError(null);
        console.log('🔄 Carregando pedido:', id);
        const response = await orderService.getById(id);
        console.log('✅ Pedido carregado:', response.data);
        setOrder(response.data);
      } catch (err) {
        console.error('❌ Erro ao carregar pedido:', err);
        console.error('❌ Detalhes do erro:', {
          status: err.response?.status,
          statusText: err.response?.statusText,
          data: err.response?.data,
          message: err.message,
          url: err.config?.url
        });
        
        // Tratamento específico para 404
        if (err.response?.status === 404) {
          setError('Pedido não encontrado. O pedido pode ter sido removido ou o ID está incorreto.');
        } else if (err.response?.status === 401 || err.response?.status === 403) {
          setError('Você precisa estar logado para ver os detalhes do pedido.');
        } else if (err.message?.includes('Network Error') || err.message?.includes('Failed to fetch')) {
          setError('Erro de conexão. Verifique se o servidor está rodando.');
        } else {
          const errorMessage = err.response?.data?.message || err.response?.data?.error || err.message || 'Erro ao carregar pedido';
          setError(errorMessage);
        }
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      loadOrder();
    } else {
      setError('ID do pedido não fornecido.');
      setLoading(false);
    }
  }, [id]);

  if (loading) {
    return (
      <div className="w-full max-w-2xl text-center">
        <div className="text-lg text-gray-600">Carregando detalhes do pedido...</div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="w-full max-w-2xl">
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <div className="text-6xl mb-4">❌</div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Pedido Não Encontrado</h1>
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            <p className="font-semibold mb-2">{error || 'Pedido não encontrado'}</p>
            <p className="text-sm text-red-600 mb-3">
              Verifique o console (F12) para mais detalhes.
            </p>
          </div>
          <div className="space-x-4">
            <Link
              to="/"
              className="inline-block bg-blue-600 text-white px-6 py-3 rounded hover:bg-blue-700 transition-colors font-semibold"
            >
              Voltar para Produtos
            </Link>
            <Link
              to="/"
              className="inline-block bg-gray-600 text-white px-6 py-3 rounded hover:bg-gray-700 transition-colors font-semibold"
            >
              Ver Meus Pedidos
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl">
      <div className="bg-white rounded-lg shadow-md p-8 text-center">
        <div className="text-6xl mb-4">✅</div>
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Pedido Confirmado!</h1>
        <p className="text-gray-600 mb-6">
          Seu pedido foi processado com sucesso.
        </p>

        <div className="bg-gray-50 rounded-lg p-6 mb-6 text-left">
          <div className="mb-4">
            <p className="text-sm text-gray-600">Número do Pedido</p>
            <p className="text-xl font-bold text-gray-800">#{order.id}</p>
          </div>

          <div className="mb-4">
            <p className="text-sm text-gray-600">Data</p>
            <p className="text-lg text-gray-800">
              {new Date(order.createdAt).toLocaleString('pt-BR')}
            </p>
          </div>

          <div className="mb-4">
            <p className="text-sm text-gray-600 mb-2">Itens do Pedido</p>
            <div className="space-y-2">
              {order.items?.map((item, index) => (
                <div key={index} className="flex justify-between text-sm">
                  <span className="text-gray-700">
                    {item.productName || 'Produto'} x {item.quantity}
                  </span>
                  <span className="font-medium text-gray-800">
                    R$ {((item.unitPrice || 0) * (item.quantity || 0)).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t pt-4">
            <div className="flex justify-between items-center">
              <span className="text-lg font-semibold text-gray-800">Total:</span>
              <span className="text-2xl font-bold text-blue-600">
                R$ {order.total?.toFixed(2) || '0.00'}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-6 mb-6 text-left">
          <h4 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            📦 Informações de Logística e Entrega
          </h4>
          <div className="space-y-4">
            <div className="bg-white rounded p-3">
              <p className="text-sm text-gray-600 mb-1">Transportadora</p>
              <p className="text-lg font-semibold text-gray-800">
                {order.shippingCompany || 'Correios'}
              </p>
            </div>
            
            <div className="bg-white rounded p-3">
              <p className="text-sm text-gray-600 mb-1">Código de Rastreio</p>
              {(order.trackingCode || order.tracking_code) ? (
                <p className="text-xl font-mono font-bold text-blue-600">
                  {order.trackingCode || order.tracking_code}
                </p>
              ) : (
                <p className="text-base text-gray-500 italic">Código será gerado em breve</p>
              )}
            </div>
            
            <div className="bg-white rounded p-3">
              <p className="text-sm text-gray-600 mb-1">Status da Entrega</p>
              <p className={`text-xl font-bold ${
                (order.shippingStatus || order.shipping_status) === 'Entregue' ? 'text-green-600' :
                (order.shippingStatus || order.shipping_status) === 'Saiu para entrega' ? 'text-blue-600' :
                (order.shippingStatus || order.shipping_status) === 'Em trânsito' ? 'text-purple-600' :
                'text-yellow-600'
              }`}>
                {order.shippingStatus || order.shipping_status || 'Em preparação'}
              </p>
            </div>
            
            <div className="bg-white rounded p-3">
              <p className="text-sm text-gray-600 mb-1">Endereço de Entrega</p>
              <p className="text-base font-medium text-gray-800">
                {order.shippingAddress || order.shipping_address || 'Endereço não informado'}
              </p>
            </div>
          </div>
        </div>

        <Link
          to="/"
          className="inline-block bg-blue-600 text-white px-6 py-3 rounded hover:bg-blue-700 transition-colors font-semibold"
        >
          Continuar Comprando
        </Link>
      </div>
    </div>
  );
};

export default OrderSuccess;

