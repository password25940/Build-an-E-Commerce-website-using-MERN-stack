// Catalogue, product page, cart and checkout
import { useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { api, useData, form } from './api';

const SHIPPING = 50;
const pics = { rice: '🍚', dal: '🫘', mango: '🥭', banana: '🍌', tomato: '🍅', milk: '🥛' };
const Pic = ({ name }) => (
  <div className="pic" aria-hidden="true">
    {Object.entries(pics).find(([key]) => name.toLowerCase().includes(key))?.[1] || '🛒'}
  </div>
);
const subtotal = (items) => items.reduce((s, i) => s + i.product.price * i.quantity, 0);

export function Shop() {
  const [f, setF] = useState({ search: '', category: '', sort: '' });
  const [max, setMax] = useState(1000);
  const [inStock, setInStock] = useState(false);
  const { data, run, status } = useData('/user/products?' + new URLSearchParams(f));
  const [cats, setCats] = useState([]);
  if (data && data.categories.join() !== cats.join()) setCats(data.categories);
  const set = (e) => setF({ ...f, [e.target.name]: e.target.value });
  // At the top of the slider, show every price
  const list = data?.products.filter((p) => (max === 1000 || p.price <= max) && (!inStock || p.stock));
  return (
    <>
      <section className="banner">
        <h1>From the market to your door</h1>
        <p>Fresh picks for your kitchen. Pay when they arrive.</p>
        <a className="btn accent" href="#products">Shop now</a>
      </section>
      <div className="head" id="products">
        <h2>Shop products</h2>
        <input name="search" placeholder="Search products" value={f.search} onChange={set} />
        <select name="sort" value={f.sort} onChange={set}>
          <option value="">Newest</option>
          <option value="low">Price: low to high</option>
          <option value="high">Price: high to low</option>
        </select>
      </div>
      {status}
      <div className="split left">
        <aside className="box">
          <h3>Category</h3>
          {['', ...cats].map((c) => (
            <label key={c}>
              <input type="radio" name="category" value={c} checked={f.category === c} onChange={set} /> {c || 'All products'}
            </label>
          ))}
          <h3>{max === 1000 ? 'Any price' : `Up to ₹${max}`}</h3>
          <input type="range" min="50" max="1000" step="50" value={max} onChange={(e) => setMax(+e.target.value)} />
          <h3>Availability</h3>
          <label>
            <input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} /> In stock
          </label>
        </aside>
        <div className="grid">
          {list && !list.length && <p>No products match. Try changing the filters.</p>}
          {list?.map((p) => (
            <article className="card" key={p._id}>
              <Pic name={p.name} />
              <h3><Link to={`/products/${p._id}`}>{p.name}</Link></h3>
              <p>{p.description}</p>
              <b className="price">₹{p.price}</b>
              <button disabled={!p.stock} onClick={() => run(() => api('/user/cart', 'POST', { productId: p._id }), `${p.name} added to cart`)}>
                {p.stock ? 'Add to cart' : 'Out of stock'}
              </button>
            </article>
          ))}
        </div>
      </div>
    </>
  );
}

export function Product() {
  const { id } = useParams();
  const { data, run, status } = useData(`/user/products/${id}`);
  if (!data) return status;
  const { product: p, reviews } = data;
  return (
    <div className="box narrow">
      <Pic name={p.name} />
      <h1>{p.name}</h1>
      <p>{p.description}</p>
      <b className="price">₹{p.price}</b>
      <p>{p.category}, {p.stock} in stock</p>
      <button disabled={!p.stock} onClick={() => run(() => api('/user/cart', 'POST', { productId: id }), 'Added to cart')}>Add to cart</button>
      {status}
      <h2>Reviews</h2>
      {!reviews.length && <p>No reviews yet.</p>}
      {reviews.map((r) => <p key={r._id}><b>{r.user?.name}</b>, {r.rating}/5: {r.comment}</p>)}
      <form className="form" onSubmit={(e) => { const v = form(e); run(() => api('/user/reviews', 'POST', { ...v, productId: id }), 'Review added'); }}>
        <select name="rating">{[5, 4, 3, 2, 1].map((n) => <option key={n}>{n}</option>)}</select>
        <textarea name="comment" placeholder="Your review" required />
        <button>Post review</button>
      </form>
    </div>
  );
}

function Summary({ items, children }) {
  const sum = subtotal(items);
  return (
    <aside className="box">
      <h2>Order summary</h2>
      {items.map((i) => <p className="line" key={i.product._id}><span>{i.product.name} × {i.quantity}</span><span>₹{i.product.price * i.quantity}</span></p>)}
      <p className="line"><span>Subtotal</span><span>₹{sum}</span></p>
      <p className="line"><span>Shipping</span><span>₹{SHIPPING}</span></p>
      <p className="line total"><span>Total</span><span>₹{sum + SHIPPING}</span></p>
      {children}
    </aside>
  );
}

export function Cart() {
  const { data, run, status } = useData('/user/cart');
  const [agree, setAgree] = useState(false);
  const nav = useNavigate();
  if (!data) return status;
  const items = data.items.filter((i) => i.product);
  const change = (id, quantity) => run(() => api(`/user/cart/${id}`, 'PUT', { quantity }), 'Cart updated');
  return (
    <>
      <h1>Your shopping cart ({items.length} items)</h1>
      {status}
      {!items.length ? <p>Your cart is empty. <Link to="/">Browse products</Link></p> : (
        <div className="split">
          <div>
            {items.map(({ product: p, quantity }) => (
              <div className="box item" key={p._id}>
                <Pic name={p.name} />
                <div><b>{p.name}</b><p>₹{p.price} each</p>
                  <button className="link" onClick={() => run(() => api(`/user/cart/${p._id}`, 'DELETE'), 'Removed')}>Remove</button></div>
                <div className="qty">
                  <button disabled={quantity < 2} onClick={() => change(p._id, quantity - 1)} aria-label="Decrease">−</button>
                  {quantity}
                  <button onClick={() => change(p._id, quantity + 1)} aria-label="Increase">+</button>
                </div>
                <b>₹{p.price * quantity}</b>
              </div>
            ))}
          </div>
          <Summary items={items}>
            <label><input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} /> I agree to the store's terms and conditions</label>
            <button disabled={!agree} onClick={() => nav('/checkout')}>Proceed to checkout</button>
          </Summary>
        </div>
      )}
    </>
  );
}

export function Checkout() {
  const { data, run, status } = useData('/user/cart');
  const me = useData('/user/profile').data;
  const [busy, setBusy] = useState(false);
  const nav = useNavigate();
  if (!data || !me) return status;
  const items = data.items.filter((i) => i.product);
  if (!items.length) return <p>Your cart is empty. <Link to="/">Browse products</Link></p>;
  const order = async (e) => {
    const v = form(e);
    setBusy(true);
    const address = `${v.fullName}, ${v.street}, ${v.city} - ${v.pin} (${me.email})`;
    await run(async () => {
      const o = await api('/user/orders', 'POST', { address, phone: v.phone });
      nav(`/orders/${o._id}`, { state: { placed: true } });
    });
    setBusy(false);
  };
  return (
    <>
      <p className="steps">Cart → <b>Checkout</b> → Confirmation</p>
      <h1>Checkout</h1>
      {status}
      <form className="split" onSubmit={order}>
        <div className="box form wide">
          <h2>1. Delivery information</h2>
          <input name="fullName" placeholder="Full name" defaultValue={me.name} required />
          <input type="email" aria-label="Email" value={me.email} readOnly />
          <input name="phone" placeholder="10-digit mobile number" pattern="\d{10}" defaultValue={me.phone} required />
          <input name="street" placeholder="House / street / area" defaultValue={me.address} required />
          <input name="city" placeholder="City" required />
          <input name="pin" placeholder="6-digit PIN" pattern="\d{6}" required />
          <h2>2. Payment method</h2>
          <label><input type="radio" defaultChecked /> Cash on Delivery</label>
          <label className="off"><input type="radio" disabled /> UPI and card (coming later)</label>
        </div>
        <Summary items={items}>
          <label><input type="checkbox" required /> I confirm my address and order details</label>
          <button disabled={busy}>Place order</button>
        </Summary>
      </form>
    </>
  );
}
