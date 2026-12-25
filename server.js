// 189 Grocery Delivery App (GharBasket) - Express REST API backend
// Built by MITHAIGHAR TOUFIQ
// Demo store: sample products and prices in INR, no real order or delivery.
const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data.json');

function seed() {
  return {
    nextProductId: 7, nextOrderId: 2,
    products: [
      { id: 1, name: 'Tomato Desi', category: 'Vegetables', unit: '500 g', price: 24, mrp: 32, stock: 60, veg: true },
      { id: 2, name: 'Banana Robusta', category: 'Fruits', unit: '1 dozen', price: 58, mrp: 72, stock: 40, veg: true },
      { id: 3, name: 'Toned Milk', category: 'Dairy and Eggs', unit: '500 ml', price: 27, mrp: 27, stock: 100, veg: true },
      { id: 4, name: 'Basmati Rice', category: 'Staples', unit: '5 kg', price: 449, mrp: 560, stock: 25, veg: true },
      { id: 5, name: 'Masala Chips', category: 'Snacks', unit: '150 g', price: 35, mrp: 40, stock: 80, veg: true },
      { id: 6, name: 'Chicken Curry Cut', category: 'Meat and Seafood', unit: '500 g', price: 165, mrp: 190, stock: 15, veg: false }
    ],
    orders: [
      { id: 1, customerName: 'Demo Customer', phone: '9876543210', address: 'Demo address, Tadipatri', items: [{ productId: 1, name: 'Tomato Desi', qty: 2, price: 24 }], subtotal: 48, deliveryFee: 40, total: 88, status: 'delivered', createdAt: new Date().toISOString() }
    ]
  };
}
let db;
try { db = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')); }
catch { db = seed(); save(); }
function save() { fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2)); }

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const bad = (res, msg) => res.status(400).json({ error: msg });
const notFound = (res, what) => res.status(404).json({ error: what + ' not found' });

app.get('/health', (req, res) => res.json({ status: 'ok', service: '189-grocery-delivery-app' }));

app.get('/api/products', (req, res) => {
  let list = db.products;
  if (req.query.category) list = list.filter(p => p.category.toLowerCase() === String(req.query.category).toLowerCase());
  if (req.query.search) list = list.filter(p => p.name.toLowerCase().includes(String(req.query.search).toLowerCase()));
  if (req.query.inStock === 'true') list = list.filter(p => p.stock > 0);
  res.json(list);
});

app.get('/api/products/:id', (req, res) => {
  const p = db.products.find(x => x.id === Number(req.params.id));
  if (!p) return notFound(res, 'Product');
  res.json(p);
});

function validateProduct(b) {
  if (!b || !b.name || typeof b.name !== 'string' || !b.name.trim()) return 'name is required';
  if (!b.category || typeof b.category !== 'string' || !b.category.trim()) return 'category is required';
  if (typeof b.price !== 'number' || b.price < 0) return 'price must be a non-negative number';
  if (b.stock !== undefined && (!Number.isInteger(b.stock) || b.stock < 0)) return 'stock must be a non-negative integer';
  return null;
}

app.post('/api/products', (req, res) => {
  const err = validateProduct(req.body);
  if (err) return bad(res, err);
  if (db.products.some(p => p.name.toLowerCase() === req.body.name.trim().toLowerCase()))
    return res.status(409).json({ error: 'A product with this name already exists' });
  const p = {
    id: db.nextProductId++, name: req.body.name.trim(), category: req.body.category.trim(),
    unit: req.body.unit || '1 pc', price: req.body.price,
    mrp: typeof req.body.mrp === 'number' ? req.body.mrp : req.body.price,
    stock: req.body.stock === undefined ? 0 : req.body.stock,
    veg: req.body.veg !== false
  };
  db.products.push(p); save();
  res.status(201).json(p);
});

app.put('/api/products/:id', (req, res) => {
  const p = db.products.find(x => x.id === Number(req.params.id));
  if (!p) return notFound(res, 'Product');
  const err = validateProduct({ ...p, ...req.body });
  if (err) return bad(res, err);
  Object.assign(p, {
    name: (req.body.name || p.name).trim(), category: (req.body.category || p.category).trim(),
    unit: req.body.unit || p.unit,
    price: req.body.price === undefined ? p.price : req.body.price,
    mrp: req.body.mrp === undefined ? p.mrp : req.body.mrp,
    stock: req.body.stock === undefined ? p.stock : req.body.stock,
    veg: req.body.veg === undefined ? p.veg : req.body.veg
  });
  save(); res.json(p);
});

app.delete('/api/products/:id', (req, res) => {
  const i = db.products.findIndex(x => x.id === Number(req.params.id));
  if (i === -1) return notFound(res, 'Product');
  const [removed] = db.products.splice(i, 1); save();
  res.json({ deleted: removed });
});

app.get('/api/orders', (req, res) => {
  let list = db.orders;
  if (req.query.status) list = list.filter(o => o.status === req.query.status);
  res.json(list);
});

app.get('/api/orders/:id', (req, res) => {
  const o = db.orders.find(x => x.id === Number(req.params.id));
  if (!o) return notFound(res, 'Order');
  res.json(o);
});

app.post('/api/orders', (req, res) => {
  const { customerName, phone, address, items } = req.body || {};
  if (!customerName || typeof customerName !== 'string' || !customerName.trim()) return bad(res, 'customerName is required');
  if (!phone || !/^[6-9]\d{9}$/.test(String(phone))) return bad(res, 'phone must be a 10-digit Indian mobile starting with 6-9');
  if (!address || typeof address !== 'string' || !address.trim()) return bad(res, 'address is required');
  if (!Array.isArray(items) || items.length === 0) return bad(res, 'items must be a non-empty array of {productId, qty}');
  const lines = [];
  for (const item of items) {
    if (!Number.isInteger(item.qty) || item.qty < 1) return bad(res, 'each item qty must be a positive integer');
    const p = db.products.find(x => x.id === Number(item.productId));
    if (!p) return notFound(res, 'Product ' + item.productId);
    if (p.stock < item.qty) return res.status(409).json({ error: 'Insufficient stock for ' + p.name + ' (available: ' + p.stock + ')' });
    lines.push({ product: p, qty: item.qty });
  }
  let subtotal = 0;
  const orderItems = lines.map(({ product, qty }) => {
    product.stock -= qty; subtotal += product.price * qty;
    return { productId: product.id, name: product.name, qty, price: product.price };
  });
  const deliveryFee = subtotal >= 499 ? 0 : 40;
  const order = {
    id: db.nextOrderId++, customerName: customerName.trim(), phone: String(phone),
    address: address.trim(), items: orderItems, subtotal, deliveryFee,
    total: subtotal + deliveryFee, status: 'placed', createdAt: new Date().toISOString()
  };
  db.orders.push(order); save();
  res.status(201).json(order);
});

const TRANSITIONS = { placed: ['packed', 'cancelled'], packed: ['out_for_delivery', 'cancelled'], out_for_delivery: ['delivered'], delivered: [], cancelled: [] };
app.patch('/api/orders/:id', (req, res) => {
  const o = db.orders.find(x => x.id === Number(req.params.id));
  if (!o) return notFound(res, 'Order');
  const { status } = req.body || {};
  if (!status || !(status in TRANSITIONS)) return bad(res, 'status must be one of: ' + Object.keys(TRANSITIONS).join(', '));
  if (!TRANSITIONS[o.status].includes(status))
    return res.status(409).json({ error: 'Cannot move order from ' + o.status + ' to ' + status });
  if (status === 'cancelled') {
    for (const item of o.items) {
      const p = db.products.find(x => x.id === item.productId);
      if (p) p.stock += item.qty;
    }
  }
  o.status = status; save();
  res.json(o);
});

app.use('/api', (req, res) => notFound(res, 'Endpoint'));
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') return bad(res, 'Invalid JSON body');
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => console.log('189 Grocery Delivery App running on http://localhost:' + PORT));
