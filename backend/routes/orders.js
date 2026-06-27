const express = require('express');
const router = express.Router();
const { query, run } = require('../db/database');

// POST /api/orders
router.post('/', (req, res) => {
  const { customer, items } = req.body;

  if (!customer?.name || !customer?.email)
    return res.status(400).json({ success: false, message: 'Customer name and email are required' });
  if (!items?.length)
    return res.status(400).json({ success: false, message: 'Order must have at least one item' });

  try {
    // Upsert customer
    let cust = query('SELECT * FROM customers WHERE email = ?', [customer.email]);
    let custId;
    if (cust.length) {
      custId = cust[0].id;
    } else {
      custId = run('INSERT INTO customers (name, email, address) VALUES (?, ?, ?)',
        [customer.name, customer.email, customer.address || '']);
    }

    // Verify products & calculate total
    let total = 0;
    const resolvedItems = items.map(item => {
      const rows = query('SELECT * FROM products WHERE id = ?', [item.productId]);
      if (!rows.length) throw new Error(`Product ${item.productId} not found`);
      const product = rows[0];
      if (product.stock < item.quantity) throw new Error(`Insufficient stock for ${product.name}`);
      total += product.price * item.quantity;
      return { product, quantity: item.quantity };
    });

    // Create order
    const orderId = run('INSERT INTO orders (customer_id, total, status) VALUES (?, ?, ?)',
      [custId, total, 'confirmed']);

    // Insert items & update stock
    resolvedItems.forEach(({ product, quantity }) => {
      run('INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)',
        [orderId, product.id, quantity, product.price]);
      run('UPDATE products SET stock = stock - ? WHERE id = ?', [quantity, product.id]);
    });

    res.status(201).json({ success: true, message: 'Order placed successfully', data: { orderId, total } });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// GET /api/orders/:id
router.get('/:id', (req, res) => {
  try {
    const rows = query(`
      SELECT o.*, c.name as customer_name, c.email as customer_email
      FROM orders o JOIN customers c ON o.customer_id = c.id
      WHERE o.id = ?`, [req.params.id]);
    if (!rows.length) return res.status(404).json({ success: false, message: 'Order not found' });

    const items = query(`
      SELECT oi.*, p.name as product_name, p.image
      FROM order_items oi JOIN products p ON oi.product_id = p.id
      WHERE oi.order_id = ?`, [req.params.id]);

    res.json({ success: true, data: { ...rows[0], items } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
