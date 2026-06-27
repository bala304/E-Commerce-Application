const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'shop.db');

let db = null;

function saveDb() {
  const data = db.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
}

async function initDb() {
  const SQL = await initSqlJs();

  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  // Create tables
  db.run(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      price REAL NOT NULL,
      image TEXT,
      category TEXT,
      stock INTEGER DEFAULT 100,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS customers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      address TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_id INTEGER,
      total REAL NOT NULL,
      status TEXT DEFAULT 'pending',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (customer_id) REFERENCES customers(id)
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER,
      product_id INTEGER,
      quantity INTEGER NOT NULL,
      price REAL NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id),
      FOREIGN KEY (product_id) REFERENCES products(id)
    );
  `);

  // Seed products if empty
  const result = db.exec('SELECT COUNT(*) as count FROM products');
  const count = result[0].values[0][0];

  if (count === 0) {
    const products = [
      ['Wireless Headphones', 'Premium noise-cancelling over-ear headphones', 89.99, 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400', 'Electronics', 50],
      ['Running Shoes', 'Lightweight breathable running shoes', 64.99, 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400', 'Footwear', 30],
      ['Leather Wallet', 'Slim minimalist genuine leather wallet', 29.99, 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=400', 'Accessories', 80],
      ['Smart Watch', 'Fitness tracker with heart rate monitor', 149.99, 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400', 'Electronics', 20],
      ['Sunglasses', 'Polarized UV400 protection sunglasses', 44.99, 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=400', 'Accessories', 60],
      ['Backpack', '30L waterproof hiking & travel backpack', 74.99, 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400', 'Bags', 40],
      ['Bluetooth Speaker', 'Portable waterproof wireless speaker', 54.99, 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400', 'Electronics', 35],
      ['Yoga Mat', 'Non-slip eco-friendly exercise mat', 34.99, 'https://images.unsplash.com/photo-1601925228046-ef9f90b4cb3e?w=400', 'Fitness', 55],
    ];
    products.forEach(([name, desc, price, image, category, stock]) => {
      db.run(
        'INSERT INTO products (name, description, price, image, category, stock) VALUES (?, ?, ?, ?, ?, ?)',
        [name, desc, price, image, category, stock]
      );
    });
    saveDb();
    console.log('✅ Database seeded with sample products');
  }

  return db;
}

// Helper: run a SELECT and return array of row objects
function query(sql, params = []) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const rows = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject());
  }
  stmt.free();
  return rows;
}

// Helper: run INSERT/UPDATE/DELETE, returns lastInsertRowid
function run(sql, params = []) {
  db.run(sql, params);
  const result = db.exec('SELECT last_insert_rowid() as id');
  saveDb();
  return result[0]?.values[0][0];
}

module.exports = { initDb, query, run, saveDb };
