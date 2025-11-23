import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import { AuthProvider } from './context/AuthContext';
import Header from './components/Header';
import Login from './components/Login';
import ProductList from './components/ProductList';
import Cart from './components/Cart';
import Checkout from './components/Checkout';
import OrderSuccess from './components/OrderSuccess';
import MyOrders from './components/MyOrders';
import ProtectedRoute from './components/ProtectedRoute';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route
              path="/"
              element={
                <div className="min-h-screen bg-white">
                  <Header />
                  <main className="w-full px-4 pt-32 pb-8">
                    <ProtectedRoute>
                      <ProductList showAdminActions={false} />
                    </ProtectedRoute>
                  </main>
                </div>
              }
            />
            <Route
              path="/admin"
              element={
                <div className="min-h-screen bg-white">
                  <Header />
                  <main className="w-full px-4 pt-32 pb-8">
                    <ProtectedRoute requireAdmin={true}>
                      <ProductList showAdminActions={true} />
                    </ProtectedRoute>
                  </main>
                </div>
              }
            />
            <Route
              path="/cart"
              element={
                <div className="min-h-screen bg-white">
                  <Header />
                  <main className="w-full px-4 pt-32 pb-8 flex justify-center">
                    <ProtectedRoute>
                      <Cart />
                    </ProtectedRoute>
                  </main>
                </div>
              }
            />
            <Route
              path="/checkout"
              element={
                <div className="min-h-screen bg-white">
                  <Header />
                  <main className="w-full px-4 pt-32 pb-8 flex justify-center">
                    <ProtectedRoute>
                      <Checkout />
                    </ProtectedRoute>
                  </main>
                </div>
              }
            />
            <Route
              path="/order-success/:id"
              element={
                <div className="min-h-screen bg-white">
                  <Header />
                  <main className="w-full px-4 pt-32 pb-8 flex justify-center">
                    <ProtectedRoute>
                      <OrderSuccess />
                    </ProtectedRoute>
                  </main>
                </div>
              }
            />
            <Route
              path="/orders"
              element={
                <div className="min-h-screen bg-white">
                  <Header />
                  <main className="w-full px-4 pt-32 pb-8 flex justify-center">
                    <ProtectedRoute>
                      <MyOrders />
                    </ProtectedRoute>
                  </main>
                </div>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
