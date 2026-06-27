# 🛒 ShopEase — E-Commerce App

## Project Structure

```
ecommerce/
├── backend/               ← Node.js + Express + SQLite
│   ├── db/
│   │   └── database.js    ← DB setup & seed data
│   ├── routes/
│   │   ├── products.js    ← GET /api/products
│   │   └── orders.js      ← POST /api/orders
│   ├── server.js          ← Entry point
│   └── package.json
│
└── frontend/              ← React + Vite
    ├── src/
    │   ├── api.js          ← All backend calls (single file)
    │   ├── App.jsx         ← Main page
    │   ├── main.jsx        ← React entry
    │   ├── context/
    │   │   └── CartContext.jsx
    │   └── components/
    │       ├── Navbar.jsx
    │       ├── ProductCard.jsx
    │       └── Cart.jsx
    ├── index.html
    ├── vite.config.js
    └── package.json
```

---

## ✅ Step-by-Step: Run the App

### STEP 1 — Set up the Backend

```bash
cd ecommerce/backend
npm install
npm run dev
```

✅ You should see: `Backend running at http://localhost:5000`
✅ And: `Database seeded with sample products`

**Test it works:**
Open your browser → `http://localhost:5000/api/products`
You should see a JSON list of 8 products.

---

### STEP 2 — Set up the Frontend

Open a **second terminal** (keep the backend running):

```bash
cd ecommerce/frontend
npm install
npm run dev
```

✅ You should see: `Local: http://localhost:3000`

Open your browser → `http://localhost:3000`
The shop should load with products fetched from your backend.

---

## 🔗 How Frontend Connects to Backend

The connection happens in **one file**: `frontend/src/api.js`

```js
const BASE_URL = 'http://localhost:5000/api';

export const getProducts = (params) =>
  fetch(`${BASE_URL}/products?${new URLSearchParams(params)}`);
```

Every time the React app needs data, it calls these functions — which
make HTTP requests to your Express server on port 5000.

**CORS** is configured in `backend/server.js` to allow requests from port 3000:
```js
app.use(cors({ origin: 'http://localhost:3000' }));
```

---

## 📡 API Endpoints Reference

| Method | Endpoint                        | Description              |
|--------|---------------------------------|--------------------------|
| GET    | /api/products                   | List all products        |
| GET    | /api/products?search=shoes      | Search products          |
| GET    | /api/products?category=Electronics | Filter by category    |
| GET    | /api/products/categories        | All category names       |
| GET    | /api/products/:id               | Single product           |
| POST   | /api/orders                     | Place an order           |
| GET    | /api/orders/:id                 | Get order details        |
| GET    | /api/health                     | Server health check      |

### POST /api/orders — Request Body

```json
{
  "customer": {
    "name": "Jane Smith",
    "email": "jane@example.com",
    "address": "123 Main St, Mumbai"
  },
  "items": [
    { "productId": 1, "quantity": 2 },
    { "productId": 3, "quantity": 1 }
  ]
}
```

---

## 🗄️ Database Tables

```sql
products      → id, name, description, price, image, category, stock
customers     → id, name, email, address
orders        → id, customer_id, total, status
order_items   → id, order_id, product_id, quantity, price
```

The SQLite database file (`shop.db`) is auto-created on first run.

---

## ⚠️ Troubleshooting

| Problem | Solution |
|---------|----------|
| "Failed to load products" | Make sure backend is running on port 5000 |
| CORS error in browser console | Check `cors({ origin: 'http://localhost:3000' })` in server.js |
| `better-sqlite3` install fails | Run: `npm install --build-from-source` |
| Port already in use | Change PORT in server.js or kill the process |
