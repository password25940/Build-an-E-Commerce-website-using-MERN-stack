// Login, orders and profile pages

import { useState } from 'react';
import { Link, useParams, useLocation } from 'react-router-dom';
import { api, useData, form } from './api';

export function Login() {
  const [isNew, setNew] = useState(false);
  const [error, setError] = useState('');
  const [help, setHelp] = useState(false);
  const submit = async (e) => {
    const { remember, ...v } = form(e);
    setError('');
    try {
      const { token, user } = await api(`/auth/${isNew ? 'register' : 'login'}`, 'POST', v);
      const store = remember ? localStorage : sessionStorage;
      store.setItem('token', token);
      store.setItem('user', JSON.stringify(user));
      location.href = user.role === 'admin' ? '/admin' : '/';
    } catch (err) {
      setError(err.message);
    }
  };
  return (
    <form className="box form login" onSubmit={submit}>
      <div className="logo">🧺 GreenBasket</div>
      <h1>{isNew ? 'Create account' : 'Welcome back'}</h1>
      <p>{isNew ? 'It takes less than a minute' : 'Sign in to continue shopping'}</p>
      {isNew && <input name="name" placeholder="Name" required />}
      <input name="email" type="email" placeholder="name@example.com" required />
      <input name="password" type="password" placeholder="Password" minLength="6" required />
      <div className="line">
        <label><input type="checkbox" name="remember" /> Remember me</label>
        {!isNew && <button type="button" className="link" onClick={() => setHelp(true)}>Forgot password?</button>}
      </div>
      {help && <p>Password reset is not available yet. Please contact the store.</p>}
      <button>{isNew ? 'Create account' : 'Log in'}</button>
      {error && <p className="error" role="alert">{error}</p>}
      <button type="button" className="link" onClick={() => setNew(!isNew)}>
        {isNew ? 'I already have an account' : "Don't have an account? Create account"}
      </button>
    </form>
  );
}

export function Orders() {
  const { data, status } = useData('/user/orders');
  return (
    <>
      <h1>Your orders</h1>
      {status}
      {data && !data.length && <p>No orders yet.</p>}
      {data?.map((o) => (
        <p key={o._id}>
          <Link to={`/orders/${o._id}`}>Order {o._id.slice(-6)}</Link>, ₹{o.total},{' '}
          {o.status}
        </p>
      ))}
    </>
  );
}

export function OrderDetail() {
  const placed = useLocation().state?.placed;
  const { id } = useParams(),
    { data: o, run, status } = useData(`/user/orders/${id}`);
  if (!o) return status;
  return (
    <>
      {placed && <div className="banner"><h2>🎉 Order placed successfully</h2><p>Keep cash ready for delivery. You can track the status here.</p></div>}
      <h1>Order {id.slice(-6)}</h1>
      {status}
      <p>
        Status: <b>{o.status}</b>. Cash on Delivery.
      </p>
      {o.items.map((i) => (
        <p key={i._id}>
          <Link to={`/products/${i.product}`}>{i.name}</Link> × {i.quantity} = ₹
          {i.price * i.quantity}
        </p>
      ))}
      <h3>Total ₹{o.total}</h3>
      <p>
        {o.address}, {o.phone}
      </p>
      {['Placed', 'Confirmed'].includes(o.status) && (
        <button
          onClick={() =>
            run(() => api(`/user/orders/${id}/cancel`, 'PATCH'), 'Order cancelled')
          }
        >
          Cancel order
        </button>
      )}
      {o.status === 'Delivered' && (
        <form
          className="form"
          onSubmit={(e) => {
            const v = form(e);
            run(() => api(`/user/orders/${id}/return`, 'PATCH', v), 'Return requested');
          }}
        >
          <input name="reason" placeholder="Reason for return" required />
          <button>Request return</button>
        </form>
      )}
    </>
  );
}

export function Profile() {
  const { data, run, status } = useData('/user/profile');
  if (!data) return status;
  return (
    <form
      className="form"
      onSubmit={(e) => {
        const v = form(e);
        run(() => api('/user/profile', 'PUT', v), 'Profile saved');
      }}
    >
      <h1>Your profile</h1>
      <p>{data.email}</p>
      <input name="name" defaultValue={data.name} required />
      <input name="phone" placeholder="Phone" defaultValue={data.phone} />
      <textarea name="address" placeholder="Address" defaultValue={data.address} />
      <button>Save profile</button>
      {status}
    </form>
  );
}
