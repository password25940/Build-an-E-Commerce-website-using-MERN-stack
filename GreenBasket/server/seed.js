// Run once (npm run seed) to create the admin and sample products

require('dotenv').config();
const mongoose = require('mongoose'),
  bcrypt = require('bcryptjs');
const { User, Product } = require('./models');
(async () => {
  const { MONGO_URI, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD)
    throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD in .env');
  await mongoose.connect(MONGO_URI);
  await User.findOneAndUpdate(
    { email: ADMIN_EMAIL.toLowerCase() },
    { name: 'Admin', role: 'admin', password: await bcrypt.hash(ADMIN_PASSWORD, 10) },
    { upsert: true },
  );
  if (!(await Product.countDocuments()))
    await Product.insertMany(
      [
        ['Basmati rice 1 kg', 'Grains', 120, 40],
        ['Toor dal 1 kg', 'Grains', 160, 30],
        ['Alphonso mangoes 1 kg', 'Fruits', 350, 15],
        ['Bananas, 1 dozen', 'Fruits', 60, 50],
        ['Tomatoes 1 kg', 'Vegetables', 40, 60],
        ['Milk 1 litre', 'Dairy', 66, 25],
      ].map(([name, category, price, stock]) => ({
        name,
        category,
        price,
        stock,
        description: `Fresh ${name}`,
      })),
    );
  console.log('Admin and sample products ready');
  await mongoose.disconnect();
})().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
