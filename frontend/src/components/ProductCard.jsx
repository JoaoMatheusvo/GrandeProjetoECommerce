import { useCart } from '../context/CartContext';

const ProductCard = ({ product, onEdit, onDelete, showAdminActions = false }) => {
  const { addToCart } = useCart();

  const handleAddToCart = () => {
    if (product.stock > 0) {
      addToCart(product, 1);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-xl border-2 border-gray-200 overflow-hidden hover:shadow-2xl hover:border-gray-300 transition-all flex flex-col h-full w-full">
      {product.imageUrl ? (
        <div className="w-full h-80 bg-gray-200 overflow-hidden flex-shrink-0">
          <img 
            src={product.imageUrl} 
            alt={product.name}
            className="w-full h-full object-cover"
            onError={(e) => {
              e.target.style.display = 'none';
            }}
          />
        </div>
      ) : (
        <div className="w-full h-80 bg-gray-200 flex-shrink-0"></div>
      )}
      <div className="p-4 flex flex-col flex-grow min-h-0">
        <div className="flex-grow flex flex-col justify-start min-h-[80px]">
          <h3 className="text-xl font-semibold text-gray-800 mb-1 text-center">{product.name}</h3>
          {product.description && (
            <p className="text-gray-600 text-sm mb-4 line-clamp-2 text-center">{product.description}</p>
          )}
        </div>
        
        <div className="flex flex-col items-center my-4">
          <span className="text-4xl font-bold text-blue-600 mb-3">
            R$ {product.price?.toFixed(2)}
          </span>
          <span className={`text-sm px-2 py-1 rounded ${
            product.stock > 0 
              ? 'bg-green-100 text-green-800' 
              : 'bg-red-100 text-red-800'
          }`}>
            {product.stock > 0 ? `Estoque: ${product.stock}` : 'Sem estoque'}
          </span>
        </div>
        
        <div className="mt-auto pt-4">
          <div className="flex gap-2">
            {!showAdminActions && (
              <button
                onClick={handleAddToCart}
                disabled={product.stock === 0}
                className="flex-1 bg-green-600 text-white px-4 py-3 rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors font-semibold text-lg shadow-md hover:shadow-lg"
              >
                Comprar Agora
              </button>
            )}
            
            {showAdminActions && (
              <>
                <button
                  onClick={() => onEdit(product)}
                  className="flex-1 bg-yellow-500 text-white px-4 py-2 rounded hover:bg-yellow-600 transition-colors"
                >
                  Editar
                </button>
                <button
                  onClick={() => onDelete(product.id)}
                  className="flex-1 bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 transition-colors"
                >
                  Excluir
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;


