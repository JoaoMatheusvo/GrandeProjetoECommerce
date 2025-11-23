import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { orderService } from '../services/api';

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await orderService.getAll();
      
      // Se a resposta for um array vazio ou não existir, trata como sem pedidos
      const ordersData = Array.isArray(response.data) ? response.data : [];
      
      // Ordena por data mais recente primeiro
      const sortedOrders = ordersData.sort((a, b) => 
        new Date(b.createdAt) - new Date(a.createdAt)
      );
      setOrders(sortedOrders);
    } catch (err) {
      // Se for erro 404, 204 ou lista vazia, trata como sem pedidos (não é erro)
      if (err.response?.status === 404 || err.response?.status === 204 || err.response?.status === 200) {
        setOrders([]);
        setError(null);
      } else if (err.response?.status >= 500) {
        // Só mostra erro para erros de servidor (500+)
        setError('Erro ao carregar pedidos. Tente novamente mais tarde.');
        console.error(err);
      } else {
        // Para outros erros (401, 403, etc.), também trata como sem pedidos
        setOrders([]);
        setError(null);
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="w-full max-w-4xl">
        <div className="text-center py-12">
          <div className="text-lg text-gray-600">Carregando pedidos...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl">
      <h1 className="text-3xl font-bold text-gray-800 mb-6 text-center">Meus Pedidos</h1>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
          {error}
        </div>
      )}

      {!error && orders.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-12 text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Sem Pedidos</h2>
          <p className="text-gray-600 text-lg mb-4">Você ainda não fez nenhum pedido</p>
          <Link
            to="/"
            className="inline-block bg-blue-600 text-white px-6 py-3 rounded hover:bg-blue-700 transition-colors font-semibold"
          >
            Ver Produtos
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-semibold text-gray-800">
                    Pedido #{order.id}
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">
                    {new Date(order.createdAt).toLocaleString('pt-BR', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-blue-600">
                    R$ {order.total?.toFixed(2) || '0.00'}
                  </p>
                </div>
              </div>

              <div className="border-t pt-4">
                <h4 className="text-sm font-medium text-gray-700 mb-3">Itens do Pedido:</h4>
                <div className="space-y-2">
                  {order.items?.map((item, index) => (
                    <div
                      key={index}
                      className="flex justify-between items-center text-sm bg-gray-50 p-2 rounded"
                    >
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

              <div className="mt-4 pt-4 border-t">
                <h4 className="text-sm font-semibold text-gray-800 mb-3">📦 Informações de Entrega</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Transportadora:</span>
                    <span className="font-medium text-gray-800">
                      {order.shippingCompany || order.shipping_company || 'Correios'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Código de Rastreio:</span>
                    <span className="font-mono font-medium text-blue-600">
                      {order.trackingCode || order.tracking_code || 'Gerando...'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Status:</span>
                    <span className={`font-medium ${
                      (order.shippingStatus || order.shipping_status) === 'Entregue' ? 'text-green-600' :
                      (order.shippingStatus || order.shipping_status) === 'Saiu para entrega' ? 'text-blue-600' :
                      'text-yellow-600'
                    }`}>
                      {order.shippingStatus || order.shipping_status || 'Em preparação'}
                    </span>
                  </div>
                  <div className="mt-2 pt-2 border-t">
                    <span className="text-gray-600 block mb-1">Endereço de Entrega:</span>
                    <span className="text-gray-800 text-xs">
                      {order.shippingAddress || order.shipping_address || 'Endereço não informado'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t">
                <Link
                  to={`/order-success/${order.id}`}
                  className="text-blue-600 hover:text-blue-800 font-medium text-sm"
                >
                  Ver Detalhes →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyOrders;

