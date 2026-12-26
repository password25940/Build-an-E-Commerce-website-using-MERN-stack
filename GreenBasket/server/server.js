// The API: login, catalogue, cart, orders, profile, reviews and admin tasks

require('dotenv').config();
const express = require('express'),
  cors = require('cors'),
  mongoose = require('mongoose');
const bcrypt = require('bcryptjs'),
  jwt = require('jsonwebtoken');
const { User, Product, Cart, Order, Review } = require('./models');
if (!process.env.JWT_SECRET) throw new Error('Set JWT_SECRET in server/.env');

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL }), express.json());
const fail = (status, message) => {
  throw Object.assign(new Error(message), { status });
};
const body = (req) => req.body || {};

const session = (u) => ({
  token: jwt.sign({ id: u._id }, process.env.JWT_SECRET, { expiresIn: '1d' }),
  user: { name: u.name, email: u.email, role: u.role },
});
app.post('/api/auth/register', async (req, res) => {
  const { name, email, password } = body(req);
  if (String(password || '').length < 6)
    fail(400, 'Password needs at least 6 characters');
  const u = await User.create({
    name,
    email,
    password: await bcrypt.hash(String(password), 10),
  });
  res.status(201).json(session(u));
});
app.post('/api/auth/login', async (req, res) => {
  const u = await User.findOne({ email: String(body(req).email).toLowerCase() }).select(
    '+password',
  );
  if (!u || !(await bcrypt.compare(String(body(req).password), u.password)))
    fail(401, 'Invalid email or password');
  res.json(session(u));
});

async function auth(req, res, next) {
  try {
    const { id } = jwt.verify(
      (req.headers.authorization || '').slice(7),
      process.env.JWT_SECRET,
    );
    req.user = await User.findById(id);
  } catch {}
  if (!req.user) fail(401, 'Please log in');
  next();
}
const user = express.Router(),
  admin = express.Router();
app.use('/api/user', auth, user);
app.use(
  '/api/admin',
  auth,
  (req, res, next) =>
    req.user.role === 'admin' ? next() : fail(403, 'Admin access only'),
  admin,
);

// Catalogue
user.get('/products', async (req, res) => {
  const { search, category, sort } = req.query,
    q = { active: true };
  if (search)
    q.name = {
      $regex: String(search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
      $options: 'i',
    };
  if (category) q.category = String(category);
  const order = { low: { price: 1 }, high: { price: -1 } }[sort] || { createdAt: -1 };
  res.json({
    products: await Product.find(q).sort(order),
    categories: await Product.distinct('category', { active: true }),
  });
});
user.get('/products/:id', async (req, res) => {
  const product =
    (await Product.findOne({ _id: req.params.id, active: true })) ||
    fail(404, 'Product not found');
  res.json({
    product,
    reviews: await Review.find({ product: product._id }).populate('user', 'name'),
  });
});

// Cart
const getCart = async (uid) =>
  (await Cart.findOne({ user: uid }).populate('items.product')) || { items: [] };
async function setQty(req, productId, quantity, add) {
  if (!Number.isInteger(quantity) || quantity < 1)
    fail(400, 'Quantity must be a whole number, 1 or more');
  const p =
    (await Product.findOne({ _id: productId, active: true })) ||
    fail(404, 'Product not found');
  const cart =
    (await Cart.findOne({ user: req.user._id })) ||
    new Cart({ user: req.user._id, items: [] });
  let item = cart.items.find((i) => i.product.equals(p._id));
  const next = add && item ? item.quantity + quantity : quantity;
  if (next > p.stock) fail(400, `Insufficient stock: only ${p.stock} available`);
  if (item) item.quantity = next;
  else cart.items.push({ product: p._id, quantity: next });
  await cart.save();
}
user.get('/cart', async (req, res) => res.json(await getCart(req.user._id)));
user.post('/cart', async (req, res) => {
  await setQty(req, body(req).productId, Number(body(req).quantity ?? 1), true);
  res.json(await getCart(req.user._id));
});
user.put('/cart/:productId', async (req, res) => {
  await setQty(req, req.params.productId, Number(body(req).quantity));
  res.json(await getCart(req.user._id));
});
user.delete('/cart/:productId', async (req, res) => {
  await Cart.updateOne(
    { user: req.user._id },
    { $pull: { items: { product: req.params.productId } } },
  );
  res.json(await getCart(req.user._id));
});

// Orders (COD)
const restock = (items) =>
  Promise.all(
    items.map((i) =>
      Product.updateOne({ _id: i.product }, { $inc: { stock: i.quantity } }),
    ),
  );
user.post('/orders', async (req, res) => {
  const address = String(body(req).address || '').trim(),
    phone = String(body(req).phone || '').trim();
  if (!address || !/^\d{10}$/.test(phone))
    fail(400, 'Enter an address and a 10-digit phone number');
  // Claim the cart first so a double click cannot create two orders
  const cart = await Cart.findOneAndDelete({ user: req.user._id });
  if (!cart?.items.length) fail(400, 'Your cart is empty');
  const items = [];
  try {
    for (const { product, quantity } of cart.items) {
      const p = await Product.findOneAndUpdate(
        { _id: product, active: true, stock: { $gte: quantity } },
        { $inc: { stock: -quantity } },
      );
      if (!p)
        fail(
          400,
          'Insufficient stock for an item in your cart. Change the quantity and try again',
        );
      items.push({ product, quantity, name: p.name, price: p.price });
    }
    // Items plus a flat ₹50 shipping charge
    const total = items.reduce((s, i) => s + i.price * i.quantity, 50);
    res
      .status(201)
      .json(await Order.create({ user: req.user._id, items, total, address, phone }));
  } catch (e) {
    await restock(items);
    await Cart.create({ user: req.user._id, items: cart.items });
    throw e;
  }
});
user.get('/orders', async (req, res) =>
  res.json(await Order.find({ user: req.user._id }).sort({ createdAt: -1 })),
);
user.get('/orders/:id', async (req, res) =>
  res.json(
    (await Order.findOne({ _id: req.params.id, user: req.user._id })) ||
      fail(404, 'Order not found'),
  ),
);
user.patch('/orders/:id/cancel', async (req, res) => {
  const o = await Order.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id, status: { $in: ['Placed', 'Confirmed'] } },
    { status: 'Cancelled' },
    { new: true },
  );
  if (!o) fail(400, 'This order cannot be cancelled');
  await restock(o.items);
  res.json(o);
});
user.patch('/orders/:id/return', async (req, res) => {
  const reason = String(body(req).reason || '').trim();
  if (!reason) fail(400, 'Give a reason for the return');
  const o = await Order.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id, status: 'Delivered' },
    { status: 'Return requested', returnReason: reason },
    { new: true },
  );
  res.json(o || fail(400, 'Only delivered orders can be returned'));
});

// Profile and reviews
user.get('/profile', (req, res) => res.json(req.user));
user.put('/profile', async (req, res) => {
  const { name, phone, address } = body(req);
  Object.assign(req.user, { name, phone, address });
  res.json(await req.user.save());
});
user.post('/reviews', async (req, res) => {
  const { productId, rating, comment } = body(req);
  if (
    !(await Order.exists({
      user: req.user._id,
      status: 'Delivered',
      'items.product': productId,
    }))
  )
    fail(400, 'You can review a product after it is delivered');
  res
    .status(201)
    .json(
      await Review.create({ user: req.user._id, product: productId, rating, comment }),
    );
});

// Admin
const fields = ({ name, category, description, price, stock, active }) => ({
  name,
  category,
  description,
  price,
  stock,
  active,
});
admin.get('/products', async (req, res) =>
  res.json(await Product.find().sort({ createdAt: -1 })),
);
admin.post('/products', async (req, res) =>
  res.status(201).json(await Product.create(fields(body(req)))),
);
admin.put('/products/:id', async (req, res) =>
  res.json(
    (await Product.findByIdAndUpdate(req.params.id, fields(body(req)), {
      new: true,
      runValidators: true,
    })) || fail(404, 'Product not found'),
  ),
);
admin.delete('/products/:id', async (req, res) =>
  res.json(
    (await Product.findByIdAndUpdate(req.params.id, { active: false }, { new: true })) ||
      fail(404, 'Product not found'),
  ),
);
admin.get('/orders', async (req, res) =>
  res.json(await Order.find().populate('user', 'name email').sort({ createdAt: -1 })),
);
const moves = {
  Placed: ['Confirmed', 'Cancelled'],
  Confirmed: ['Shipped', 'Cancelled'],
  Shipped: ['Delivered'],
  'Return requested': ['Returned', 'Return rejected'],
};
admin.patch('/orders/:id', async (req, res) => {
  const o = (await Order.findById(req.params.id)) || fail(404, 'Order not found'),
    status = body(req).status;
  if (!moves[o.status]?.includes(status)) fail(400, 'That status change is not allowed');
  const done =
    (await Order.findOneAndUpdate(
      { _id: o._id, status: o.status },
      { status },
      { new: true },
    )) || fail(409, 'Order changed, refresh and try again');
  if (['Cancelled', 'Returned'].includes(status)) await restock(done.items);
  res.json(done);
});

app.use((req, res) => res.status(404).json({ message: 'Not found' }));
app.use((e, req, res, next) => {
  const status =
    e.status ||
    (e.code === 11000
      ? 409
      : ['ValidationError', 'CastError'].includes(e.name)
        ? 400
        : 500);
  if (status === 500) console.error(e);
  res
    .status(status)
    .json({
      message:
        e.code === 11000
          ? 'This already exists (email or review)'
          : status === 500
            ? 'Something went wrong on the server'
            : e.message,
    });
});
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => app.listen(process.env.PORT || 5000, () => console.log('API running')))
  .catch((e) => {
    console.error('Database connection failed:', e.message);
    process.exit(1);
  });
