// What gets saved in MongoDB

const { Schema, model } = require('mongoose');
const id = (ref) => ({ type: Schema.Types.ObjectId, ref, required: true });
const text = { type: String, required: true, trim: true };
const make = (name, fields) => model(name, new Schema(fields, { timestamps: true }));

exports.User = make('User', {
  name: text,
  email: { ...text, unique: true, lowercase: true, match: /^\S+@\S+\.\S+$/ },
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  phone: String,
  address: String,
});
exports.Product = make('Product', {
  name: text,
  category: text,
  description: String,
  price: { type: Number, required: true, min: 0 },
  stock: { type: Number, required: true, min: 0 },
  active: { type: Boolean, default: true },
});
exports.Cart = make('Cart', {
  user: { ...id('User'), unique: true },
  items: [{ product: id('Product'), quantity: { type: Number, min: 1 } }],
});
exports.Order = make('Order', {
  user: id('User'),
  items: [{ product: id('Product'), name: String, price: Number, quantity: Number }],
  total: Number,
  address: text,
  phone: text,
  paymentMethod: { type: String, default: 'COD' },
  status: { type: String, default: 'Placed' },
  returnReason: String,
});
const review = new Schema(
  {
    user: id('User'),
    product: id('Product'),
    rating: { type: Number, min: 1, max: 5, required: true },
    comment: String,
  },
  { timestamps: true },
);
review.index({ user: 1, product: 1 }, { unique: true });
exports.Review = model('Review', review);
