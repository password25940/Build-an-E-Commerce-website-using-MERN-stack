// App start: menu bar and page routes

import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Link, Navigate } from 'react-router-dom';
import { Shop, Product, Cart, Checkout } from './Shop';
import { Login, Orders, OrderDetail, Profile } from './Account';
import Admin from './Admin';
import './styles.css';

function App() {
  const user = JSON.parse(localStorage.getItem('user') || sessionStorage.getItem('user') || 'null');
  const logout = () => {
    localStorage.clear();
    sessionStorage.clear();
    location.href = '/login';
  };
  const guard = (page) => (user ? page : <Navigate to="/login" />);
  return (
    <BrowserRouter>
      <nav>
        <Link to="/">
          <b>🧺 GreenBasket</b>
        </Link>
        {user ? (
          <>
            <Link to="/cart">Cart</Link>
            <Link to="/orders">Orders</Link>
            <Link to="/profile">Profile</Link>
            {user.role === 'admin' && <Link to="/admin">Admin</Link>}
            <button onClick={logout}>Log out</button>
          </>
        ) : (
          <Link to="/login">Log in</Link>
        )}
      </nav>
      <main>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={guard(<Shop />)} />
          <Route path="/products/:id" element={guard(<Product />)} />
          <Route path="/cart" element={guard(<Cart />)} />
          <Route path="/checkout" element={guard(<Checkout />)} />
        <Route path="/orders" element={guard(<Orders />)} />
          <Route path="/orders/:id" element={guard(<OrderDetail />)} />
          <Route path="/profile" element={guard(<Profile />)} />
          <Route
            path="/admin"
            element={guard(
              user?.role === 'admin' ? <Admin /> : <p className="error">Access denied</p>,
            )}
          />
          <Route path="*" element={<p>Page not found</p>} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}
createRoot(document.getElementById('root')).render(<App />);
