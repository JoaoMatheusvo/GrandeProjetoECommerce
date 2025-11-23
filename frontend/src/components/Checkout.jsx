import { useState } from 'react';
import { useCart } from '../context/CartContext';
import { orderService } from '../services/api';
import { useNavigate } from 'react-router-dom';

const Checkout = () => {
  const { cartItems, getTotalPrice, clearCart } = useCart();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    address: '',
    addressNumber: '',
    city: '',
    zipCode: '',
    paymentMethod: 'credit',
    installments: 1,
    cardNumber: '',
    cardName: '',
    cardExpiry: '',
    cardCvv: '',
    cardCpf: '',
  });
  const [pixCode, setPixCode] = useState('');
  const [boletoCode, setBoletoCode] = useState('');

  const generatePixCode = () => {
    // Gera um código PIX falso no formato correto (QR Code)
    const randomCode = Math.random().toString(36).substring(2, 15) + 
                      Math.random().toString(36).substring(2, 15);
    const pixCode = `00020126580014BR.GOV.BCB.PIX0136${randomCode}520400005303986540${getTotalPrice().toFixed(2)}5802BR5925ECOMMERCE HIGH TECH6009SAO PAULO62070503***6304`;
    setPixCode(pixCode);
  };

  const generateBoletoCode = () => {
    // Gera um código de barras falso no formato de boleto (44 dígitos)
    const randomDigits = Array.from({ length: 44 }, () => 
      Math.floor(Math.random() * 10)
    ).join('');
    setBoletoCode(randomDigits);
  };

  const handleChange = (e) => {
    const { name } = e.target;
    let { value } = e.target;

    if (name === 'zipCode') {
      value = value.replace(/\D/g, '').slice(0, 8);
    }

    if (name === 'addressNumber') {
      value = value.replace(/\D/g, '').slice(0, 4);
    }

    setFormData((prev) => ({ ...prev, [name]: value }));
    
    // Gerar códigos quando selecionar PIX ou Boleto
    if (name === 'paymentMethod') {
      if (value === 'pix') {
        generatePixCode();
      } else if (value === 'boleto') {
        generateBoletoCode();
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // Validação: carrinho não pode estar vazio
    if (!cartItems || cartItems.length === 0) {
      setError('Seu carrinho está vazio. Adicione produtos antes de finalizar a compra.');
      setLoading(false);
      return;
    }

    // Validação: verificar se todos os produtos têm ID válido
    const invalidItems = cartItems.filter(item => !item.product || !item.product.id);
    if (invalidItems.length > 0) {
      setError('Alguns produtos no carrinho são inválidos. Por favor, recarregue a página.');
      setLoading(false);
      return;
    }

    // Validação customizada do CEP
    const zipCodeDigits = formData.zipCode.replace(/\D/g, '');
    if (zipCodeDigits.length !== 8) {
      setError('CEP deve conter exatamente 8 dígitos');
      setLoading(false);
      return;
    }

    try {
      // Monta o endereço completo com todas as informações
      const addressParts = [];
      if (formData.address) {
        const addressLine = formData.addressNumber
          ? `${formData.address}, Nº ${formData.addressNumber}`
          : formData.address;
        addressParts.push(addressLine);
      }
      if (formData.city) addressParts.push(formData.city);
      if (formData.zipCode) addressParts.push(`CEP: ${formData.zipCode}`);
      const fullAddress = addressParts.join(', ');
      
      const orderData = {
        items: cartItems.map((item) => ({
          productId: item.product.id,
          quantity: item.quantity,
        })),
        shippingAddress: fullAddress || `${formData.name}, ${formData.email}`,
      };

      console.log('📦 Enviando pedido:', orderData);
      console.log('📦 Itens do carrinho:', cartItems);
      
      const response = await orderService.create(orderData);
      console.log('✅ Pedido criado com sucesso:', response.data);
      clearCart();
      navigate(`/order-success/${response.data.id}`);
    } catch (err) {
      console.error('❌ Erro ao processar pedido:', err);
      console.error('❌ Detalhes do erro:', {
        status: err.response?.status,
        statusText: err.response?.statusText,
        data: err.response?.data,
        message: err.message
      });
      
      // Mensagens de erro mais específicas
      let errorMessage = 'Erro ao processar pedido';
      
      // Erro de conexão (backend não está rodando)
      if (!err.response) {
        if (err.message.includes('Network Error') || err.message.includes('Failed to fetch') || err.code === 'ECONNREFUSED') {
          errorMessage = 'Backend não está rodando. Por favor, inicie o servidor backend:\n\n1. Abra um terminal\n2. Navegue até a pasta: ecommerce\n3. Execute: mvn spring-boot:run\n\nO servidor deve estar rodando em http://localhost:8080';
        } else {
          errorMessage = `Erro de conexão: ${err.message}`;
        }
      } else if (err.response?.status === 404) {
        // Endpoint não encontrado
        errorMessage = 'Endpoint de pedidos não encontrado (404). Verifique se:\n\n1. O backend está rodando em http://localhost:8080\n2. O endpoint /api/orders está configurado corretamente\n3. Você está usando a versão monolítica (não microserviços)';
      } else if (err.response?.data) {
        const errorData = err.response.data;
        
        // Erro do backend com mensagem específica
        if (errorData.message) {
          errorMessage = errorData.message;
        } else if (errorData.error) {
          errorMessage = errorData.error;
        } else if (typeof errorData === 'string') {
          errorMessage = errorData;
        }
        
        // Erros de validação
        if (errorData.items) {
          errorMessage = 'Erro de validação: ' + JSON.stringify(errorData);
        }
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="w-full max-w-4xl">
        <div className="bg-white rounded-lg shadow-md p-12 text-center">
          <p className="text-gray-600 text-lg mb-4">Seu carrinho está vazio</p>
          <button
            onClick={() => navigate('/')}
            className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 transition-colors"
          >
            Continuar Comprando
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl">
      <h1 className="text-3xl font-bold text-gray-800 mb-6 text-center">Finalizar Compra</h1>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Informações de Entrega</h2>
          
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nome Completo *
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                E-mail *
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="grid grid-cols-[1fr_120px] gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Endereço *
                </label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Número *
                </label>
                <input
                  type="text"
                  name="addressNumber"
                  value={formData.addressNumber}
                  onChange={handleChange}
                  onInput={(e) => {
                    e.target.value = e.target.value.replace(/\D/g, '').slice(0, 4);
                  }}
                  placeholder="1234"
                  maxLength={4}
                  required
                  inputMode="numeric"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Cidade *
                </label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  CEP *
                </label>
                <input
                  type="text"
                  name="zipCode"
                  value={formData.zipCode}
                  onChange={handleChange}
                  onInput={(e) => {
                    const value = e.target.value.replace(/\D/g, '').slice(0, 8);
                    e.target.value = value;
                    setFormData((prev) => ({ ...prev, zipCode: value }));
                  }}
                  maxLength={8}
                  required
                  inputMode="numeric"
                  placeholder="00000000"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Método de Pagamento *
              </label>
              <select
                name="paymentMethod"
                value={formData.paymentMethod}
                onChange={handleChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="credit">Cartão de Crédito</option>
                <option value="debit">Cartão de Débito</option>
                <option value="pix">PIX</option>
                <option value="boleto">Boleto</option>
              </select>
            </div>

            {(formData.paymentMethod === 'credit' || formData.paymentMethod === 'debit') && (
              <>
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 space-y-4">
                  <h3 className="text-lg font-semibold text-gray-800 mb-3">
                    Dados do Cartão
                  </h3>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Número do Cartão *
                    </label>
                    <input
                      type="text"
                      name="cardNumber"
                      value={formData.cardNumber}
                      onChange={handleChange}
                      placeholder="0000 0000 0000 0000"
                      maxLength="19"
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      onInput={(e) => {
                        let value = e.target.value.replace(/\s/g, '');
                        value = value.replace(/(.{4})/g, '$1 ').trim();
                        e.target.value = value;
                        handleChange({ target: { name: 'cardNumber', value: value.replace(/\s/g, '') } });
                      }}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Nome no Cartão *
                    </label>
                    <input
                      type="text"
                      name="cardName"
                      value={formData.cardName}
                      onChange={handleChange}
                      placeholder="NOME COMO ESTÁ NO CARTÃO"
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 uppercase"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Validade *
                      </label>
                      <input
                        type="text"
                        name="cardExpiry"
                        value={formData.cardExpiry}
                        onChange={handleChange}
                        placeholder="MM/AA"
                        maxLength="5"
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        onInput={(e) => {
                          let value = e.target.value.replace(/\D/g, '');
                          if (value.length >= 2) {
                            value = value.substring(0, 2) + '/' + value.substring(2, 4);
                          }
                          e.target.value = value;
                          handleChange({ target: { name: 'cardExpiry', value: value.replace(/\//g, '') } });
                        }}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        CVV *
                      </label>
                      <input
                        type="text"
                        name="cardCvv"
                        value={formData.cardCvv}
                        onChange={handleChange}
                        placeholder="123"
                        maxLength="3"
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        onInput={(e) => {
                          e.target.value = e.target.value.replace(/\D/g, '').substring(0, 3);
                          handleChange(e);
                        }}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      CPF do Titular *
                    </label>
                    <input
                      type="text"
                      name="cardCpf"
                      value={formData.cardCpf}
                      onChange={handleChange}
                      placeholder="000.000.000-00"
                      maxLength="14"
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      onInput={(e) => {
                        let value = e.target.value.replace(/\D/g, '');
                        if (value.length <= 11) {
                          value = value.replace(/(\d{3})(\d)/, '$1.$2');
                          value = value.replace(/(\d{3})(\d)/, '$1.$2');
                          value = value.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
                          e.target.value = value;
                          handleChange({ target: { name: 'cardCpf', value: value.replace(/\D/g, '') } });
                        }
                      }}
                    />
                  </div>
                </div>

                {formData.paymentMethod === 'credit' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Parcelas
                    </label>
                    <select
                      name="installments"
                      value={formData.installments}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      {Array.from({ length: 10 }, (_, i) => i + 1).map((num) => {
                        const installmentValue = getTotalPrice() / num;
                        return (
                          <option key={num} value={num}>
                            {num}x de R$ {installmentValue.toFixed(2)} sem juros
                          </option>
                        );
                      })}
                    </select>
                  </div>
                )}
              </>
            )}

            {formData.paymentMethod === 'pix' && pixCode && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Código PIX (Copie e cole no app do seu banco)
                </label>
                <div className="bg-white border border-gray-300 rounded p-3 mb-2">
                  <p className="text-xs font-mono break-all text-gray-800">{pixCode}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(pixCode);
                    alert('Código PIX copiado!');
                  }}
                  className="w-full bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 transition-colors text-sm"
                >
                  📋 Copiar Código PIX
                </button>
                <p className="text-xs text-gray-600 mt-2">
                  O pagamento será confirmado automaticamente após a aprovação.
                </p>
              </div>
            )}

            {formData.paymentMethod === 'boleto' && boletoCode && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Código de Barras do Boleto
                </label>
                <div className="bg-white border border-gray-300 rounded p-3 mb-2">
                  <p className="text-sm font-mono text-gray-800 break-all">{boletoCode}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(boletoCode);
                    alert('Código de barras copiado!');
                  }}
                  className="w-full bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition-colors text-sm"
                >
                  📋 Copiar Código de Barras
                </button>
                <p className="text-xs text-gray-600 mt-2">
                  O boleto vence em 3 dias úteis. Após o pagamento, a confirmação pode levar até 2 dias úteis.
                </p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-green-600 text-white px-6 py-3 rounded hover:bg-green-700 disabled:bg-gray-400 transition-colors font-semibold"
            >
              {loading ? 'Processando...' : 'Confirmar Pedido'}
            </button>
          </form>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 h-fit">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Resumo do Pedido</h2>
          
          <div className="space-y-3 mb-4">
            {cartItems.map((item) => (
              <div key={item.product.id} className="flex justify-between text-sm">
                <span className="text-gray-600">
                  {item.product.name} x {item.quantity}
                </span>
                <span className="font-medium">
                  R$ {(item.product.price * item.quantity).toFixed(2)}
                </span>
              </div>
            ))}
          </div>

          <div className="border-t pt-4">
            <div className="flex justify-between items-center">
              <span className="text-lg font-semibold text-gray-800">Total:</span>
              <span className="text-2xl font-bold text-blue-600">
                R$ {getTotalPrice().toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;



