import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { CartProvider, CartContext } from './context/CartContext';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import LoginPage from './pages/LoginPage';
import ClientMenu from './pages/ClientMenu';
import ClientCart from './pages/ClientCart';
import ClientOrders from './pages/ClientOrders';
import AdminDashboard from './pages/AdminDashboard';

const Navigation = () => {
    const { user, logout } = useContext(AuthContext);
    const { cart } = useContext(CartContext);

    if (!user) return null;

    return (
        <nav className="navbar flex-between">
            <div style={{ display: 'flex', gap: '32px', alignItems: 'center' }}>
                <h2 style={{ margin: 0, color: 'var(--primary)', fontWeight: '700', letterSpacing: '-0.5px' }}>🍔 FoodOrder</h2>
                {user.role === 'client' && (
                    <div style={{ display: 'flex', gap: '24px' }}>
                        <Link to="/menu" className="nav-link">Меню</Link>
                        <Link to="/my-orders" className="nav-link">Мої замовлення</Link>
                        <Link to="/cart" className="nav-link" style={{ color: 'var(--warning)', fontWeight: '600' }}>
                            Кошик ({cart.reduce((sum, item) => sum + item.quantity, 0)})
                        </Link>
                    </div>
                )}
                {user.role === 'admin' && (
                    <Link to="/admin" className="nav-link">Дашборд Адміністратора</Link>
                )}
            </div>
            <div className="flex-center gap-4">
                <span style={{ color: 'var(--text-muted)', fontSize: '14px', fontWeight: '500', backgroundColor: 'var(--bg-main)', padding: '6px 12px', borderRadius: '20px' }}>
                    {user.role === 'admin' ? '👑 Адмін' : '👤 Клієнт'}
                </span>
                <button onClick={logout} className="btn btn-outline" style={{ padding: '6px 12px', fontSize: '14px' }}>Вийти</button>
            </div>
        </nav>
    );
};

const AppRoutes = () => {
    const { user } = useContext(AuthContext);

    return (
        <Router>
            <Navigation />
            <Routes>
                {!user ? (
                    <Route path="*" element={<LoginPage />} />
                ) : user.role === 'admin' ? (
                    <>
                        <Route path="/admin" element={<AdminDashboard />} />
                        <Route path="*" element={<Navigate to="/admin" />} />
                    </>
                ) : (
                    <>
                        <Route path="/menu" element={<ClientMenu />} />
                        <Route path="/cart" element={<ClientCart />} />
                        <Route path="/my-orders" element={<ClientOrders />} />
                        <Route path="*" element={<Navigate to="/menu" />} />
                    </>
                )}
            </Routes>
        </Router>
    );
};

function App() {
    return (
        <AuthProvider>
            <CartProvider>
                <AppRoutes />
                <ToastContainer position="bottom-right" autoClose={3000} theme="colored" />
            </CartProvider>
        </AuthProvider>
    );
}

export default App;