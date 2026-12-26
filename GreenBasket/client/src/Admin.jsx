// Admin dashboard: products, orders and returns

import { useState } from 'react';
import { api, useData, form } from './api';
const moves = {
  Placed: ['Confirmed', 'Cancelled'],
  Confirmed: ['Shipped', 'Cancelled'],
  Shipped: ['Delivered'],
  'Return requested': ['Returned', 'Return rejected'],
};

export default function Admin() {
  const products = useData('/admin/products'),
    orders = useData('/admin/orders');
  const [edit, setEdit] = useState(null);
  const save = async (e) => {
    const v = form(e),
      el = e.target;
    const ok = await products.run(
      () =>
        api('/admin/products' + (edit ? `/${edit._id}` : ''), edit ? 'PUT' : 'POST', {
          ...v,
          active: true,
        }),
      'Product saved',
    );
    if (ok) {
      setEdit(null);
      el.reset();
    }
  };
  return (
    <>
      <h1>Admin dashboard</h1>
      <p>
        {products.data?.filter((p) => p.active).length} products, {orders.data?.length}{' '}
        orders, {products.data?.filter((p) => p.active && p.stock < 10).length} low on
        stock
      </p>
      <h2>{edit ? 'Edit product' : 'Add product'}</h2>
      <form className="row" key={edit?._id || 'new'} onSubmit={save}>
        {['name', 'category', 'description', 'price', 'stock'].map((f) => (
          <input
            key={f}
            name={f}
            placeholder={f}
            defaultValue={edit?.[f]}
            type={['price', 'stock'].includes(f) ? 'number' : 'text'}
            min="0"
            required={f !== 'description'}
          />
        ))}
        <button>Save product</button>
        {edit && (
          <button type="button" onClick={() => setEdit(null)}>
            Stop editing
          </button>
        )}
      </form>
      <h2>Inventory</h2>
      {products.status}
      {products.data?.map((p) => (
        <div className="row" key={p._id}>
          <b>{p.name}</b> ₹{p.price}, stock {p.stock}
          {!p.active && ' (removed)'}
          <button onClick={() => setEdit(p)}>{p.active ? 'Edit' : 'Restore'}</button>
          {p.active && (
            <button
              onClick={() =>
                products.run(
                  () => api(`/admin/products/${p._id}`, 'DELETE'),
                  'Product removed',
                )
              }
            >
              Delete
            </button>
          )}
        </div>
      ))}
      <h2>Orders and returns</h2>
      {orders.status}
      {orders.data?.map((o) => (
        <div className="row" key={o._id}>
          <b>{o._id.slice(-6)}</b> {o.user?.name}, ₹{o.total}, {o.status}
          {o.returnReason && ` (${o.returnReason})`}
          {moves[o.status]?.map((s) => (
            <button
              key={s}
              onClick={async () => {
                await orders.run(() =>
                  api(`/admin/orders/${o._id}`, 'PATCH', { status: s }),
                );
              }}
            >
              Mark {s}
            </button>
          ))}
        </div>
      ))}
    </>
  );
}
