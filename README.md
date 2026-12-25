# 189 Grocery Delivery App (GharBasket)

Built by MITHAIGHAR TOUFIQ

Real Node.js backend (Express) for this project, serving the frontend from `public/` and a REST API backed by a JSON file store (`data.json`, auto-created with seed data on first run).

Demo store: sample products and prices in INR. No real order is placed and nothing is delivered.

## How to run

```bash
npm install
npm start
```

Then open http://localhost:3000 in a browser. Set the `PORT` environment variable to use a different port, for example `PORT=4000 npm start`.

## API endpoints

- `GET /health` - health check
- `GET /api/products` - list products (optional ?category=, ?search=, ?inStock=true)
- `GET /api/products/:id` - one product
- `POST /api/products` - body {name, category, unit, price, mrp, stock, veg} (duplicate name returns 409)
- `PUT /api/products/:id` - update a product
- `DELETE /api/products/:id` - delete a product
- `GET /api/orders` - list orders (optional ?status= filter)
- `GET /api/orders/:id` - one order
- `POST /api/orders` - body {customerName, phone, address, items:[{productId, qty}]}; stock is checked (409 if insufficient) and decremented; delivery fee Rs.40, free at subtotal Rs.499 and above
- `PATCH /api/orders/:id` - body {status}: placed -> packed -> out_for_delivery -> delivered, or cancelled (cancel restores stock, invalid move returns 409)

Invalid input returns 400, a missing record returns 404, and a conflicting state change returns 409. Errors are JSON: `{ "error": "..." }`.

## Data store

`data.json` is created automatically with seed data when the server first starts and is updated on every write. Delete it to reset to the seed data. It is gitignored, along with `node_modules/`.
