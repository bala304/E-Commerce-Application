import { useState } from 'react';
import { useCart } from '../context/CartContext';
import { placeOrder } from '../api';

export default function Cart({ onClose }) {
  const { cart, removeFromCart, updateQty, clearCart, total } = useCart();
  const [step, setStep] = useState('cart'); // 'cart' | 'checkout' | 'success'
  const [customer, setCustomer] = useState({ name: '', email: '', address: '' });
  const [orderId, setOrderId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCheckout = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const items = cart.map(i => ({ productId: i.id, quantity: i.quantity }));
      const result = await placeOrder({ customer, items });
      setOrderId(result.orderId);
      clearCart();
      setStep('success');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.panel} onClick={e => e.stopPropagation()}>
        <div style={styles.header}>
          <h2 style={styles.title}>
            {step === 'cart' && '🛍️ Your Cart'}
            {step === 'checkout' && '📦 Checkout'}
            {step === 'success' && '✅ Order Confirmed!'}
          </h2>
          <button onClick={onClose} style={styles.closeBtn}>✕</button>
        </div>

        {step === 'cart' && (
          <>
            {cart.length === 0 ? (
              <p style={styles.empty}>Your cart is empty.</p>
            ) : (
              <>
                <div style={styles.items}>
                  {cart.map(item => (
                    <div key={item.id} style={styles.item}>
                      <img src={item.image} alt={item.name} style={styles.thumb} />
                      <div style={styles.itemInfo}>
                        <p style={styles.itemName}>{item.name}</p>
                        <p style={styles.itemPrice}>${(item.price * item.quantity).toFixed(2)}</p>
                        <div style={styles.qtyRow}>
                          <button style={styles.qtyBtn} onClick={() => updateQty(item.id, item.quantity - 1)}>−</button>
                          <span style={styles.qty}>{item.quantity}</span>
                          <button style={styles.qtyBtn} onClick={() => updateQty(item.id, item.quantity + 1)}>+</button>
                          <button style={styles.removeBtn} onClick={() => removeFromCart(item.id)}>Remove</button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <div style={styles.footer}>
                  <div style={styles.total}>Total: <strong>${total.toFixed(2)}</strong></div>
                  <button style={styles.primaryBtn} onClick={() => setStep('checkout')}>
                    Proceed to Checkout
                  </button>
                </div>
              </>
            )}
          </>
        )}

        {step === 'checkout' && (
          <form onSubmit={handleCheckout} style={styles.form}>
            <label style={styles.label}>Full Name</label>
            <input style={styles.input} required value={customer.name} onChange={e => setCustomer({...customer, name: e.target.value})} placeholder="Jane Smith" />
            <label style={styles.label}>Email</label>
            <input style={styles.input} required type="email" value={customer.email} onChange={e => setCustomer({...customer, email: e.target.value})} placeholder="jane@example.com" />
            <label style={styles.label}>Delivery Address</label>
            <textarea style={{...styles.input, height:'80px', resize:'vertical'}} value={customer.address} onChange={e => setCustomer({...customer, address: e.target.value})} placeholder="123 Main St, Mumbai..." />
            {error && <p style={styles.error}>{error}</p>}
            <div style={styles.total}>Order Total: <strong>${total.toFixed(2)}</strong></div>
            <div style={{ display:'flex', gap:'0.75rem' }}>
              <button type="button" style={styles.secondaryBtn} onClick={() => setStep('cart')}>Back</button>
              <button type="submit" style={styles.primaryBtn} disabled={loading}>
                {loading ? 'Placing Order...' : 'Place Order'}
              </button>
            </div>
          </form>
        )}

        {step === 'success' && (
          <div style={styles.success}>
            <p style={{ fontSize:'3rem' }}>🎉</p>
            <p style={{ fontWeight:700, fontSize:'1.1rem' }}>Order #{orderId} placed!</p>
            <p style={{ color:'#6b7280' }}>A confirmation will be sent to {customer.email}</p>
            <button style={styles.primaryBtn} onClick={onClose}>Continue Shopping</button>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  overlay: { position:'fixed', inset:0, background:'rgba(0,0,0,0.5)', zIndex:200, display:'flex', justifyContent:'flex-end' },
  panel: { width:'420px', maxWidth:'100vw', background:'#fff', height:'100%', display:'flex', flexDirection:'column', overflowY:'auto' },
  header: { display:'flex', alignItems:'center', justifyContent:'space-between', padding:'1.25rem 1.5rem', borderBottom:'1px solid #e5e7eb' },
  title: { margin:0, fontSize:'1.2rem', fontWeight:700, color:'#1a1a2e' },
  closeBtn: { background:'none', border:'none', fontSize:'1.2rem', cursor:'pointer', color:'#6b7280' },
  empty: { padding:'2rem', textAlign:'center', color:'#9ca3af' },
  items: { flex:1, overflowY:'auto', padding:'1rem 1.5rem', display:'flex', flexDirection:'column', gap:'1rem' },
  item: { display:'flex', gap:'1rem', paddingBottom:'1rem', borderBottom:'1px solid #f3f4f6' },
  thumb: { width:'70px', height:'70px', objectFit:'cover', borderRadius:'8px' },
  itemInfo: { flex:1 },
  itemName: { margin:'0 0 4px', fontWeight:600, fontSize:'0.9rem', color:'#1a1a2e' },
  itemPrice: { margin:'0 0 8px', color:'#7c3aed', fontWeight:700 },
  qtyRow: { display:'flex', alignItems:'center', gap:'0.5rem' },
  qtyBtn: { width:'26px', height:'26px', borderRadius:'6px', border:'1px solid #d1d5db', background:'#f9fafb', cursor:'pointer', fontWeight:700 },
  qty: { minWidth:'24px', textAlign:'center', fontWeight:600 },
  removeBtn: { marginLeft:'auto', fontSize:'0.75rem', color:'#ef4444', background:'none', border:'none', cursor:'pointer' },
  footer: { padding:'1rem 1.5rem', borderTop:'1px solid #e5e7eb' },
  total: { fontWeight:600, fontSize:'1rem', marginBottom:'1rem', color:'#1a1a2e' },
  primaryBtn: { width:'100%', padding:'0.75rem', borderRadius:'10px', background:'#7c3aed', color:'#fff', border:'none', cursor:'pointer', fontWeight:700, fontSize:'0.95rem' },
  secondaryBtn: { flex:1, padding:'0.75rem', borderRadius:'10px', background:'#f3f4f6', color:'#374151', border:'1px solid #d1d5db', cursor:'pointer', fontWeight:600 },
  form: { padding:'1.5rem', display:'flex', flexDirection:'column', gap:'0.75rem' },
  label: { fontSize:'0.85rem', fontWeight:600, color:'#374151' },
  input: { width:'100%', padding:'0.6rem 0.9rem', borderRadius:'8px', border:'1px solid #d1d5db', fontSize:'0.95rem', boxSizing:'border-box', outline:'none' },
  error: { color:'#ef4444', fontSize:'0.85rem', background:'#fef2f2', padding:'0.5rem 0.75rem', borderRadius:'8px' },
  success: { display:'flex', flexDirection:'column', alignItems:'center', gap:'1rem', padding:'3rem 2rem', textAlign:'center' },
};
