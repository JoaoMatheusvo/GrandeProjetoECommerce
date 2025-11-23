import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const Header = () => {
  const { getTotalItems } = useCart();
  const { user, logout, isAdmin } = useAuth();

  return (
    <header className="bg-black text-white shadow-lg">
      <div className="w-full px-4 py-4">
        <div className="flex justify-between items-center">
          <Link to="/" className="text-2xl font-bold hover:text-gray-300 transition-colors">
            🛒 E-Commerce High-Tech
          </Link>
          
          <nav className="flex items-center gap-6">
            <Link
              to="/"
              className="hover:text-gray-300 transition-colors font-medium"
            >
              Produtos
            </Link>
            <Link
              to="/cart"
              className="relative hover:text-gray-300 transition-colors font-medium"
            >
              Carrinho
              {getTotalItems() > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {getTotalItems()}
                </span>
              )}
            </Link>
            <Link
              to="/orders"
              className="hover:text-gray-300 transition-colors font-medium"
            >
              Meus Pedidos
            </Link>
            {isAdmin() && (
              <Link
                to="/admin"
                className="hover:text-gray-300 transition-colors font-medium"
              >
                Administrador
              </Link>
            )}
            {user && (
              <div className="flex items-center gap-4 ml-4">
                <span className="text-sm">Olá, {user.name}</span>
                <button
                  onClick={logout}
                  className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded transition-colors text-sm font-medium"
                >
                  Sair
                </button>
              </div>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;

