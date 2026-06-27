import { useCart } from '../context/CartContext';

export default function ProductCard({ product }) {
  const { addToCart, cart } = useCart();
  const inCart = cart.find(i => i.id === product.id);

  return (
    <div style={styles.card}>
      <img src={product.image} alt={product.name} style={styles.image} />
      <div style={styles.body}>
        <span style={styles.category}>{product.category}</span>
        <h3 style={styles.name}>{product.name}</h3>
        <p style={styles.desc}>{product.description}</p>
        <div style={styles.footer}>
          <span style={styles.price}>${product.price.toFixed(2)}</span>
          <button
            onClick={() => addToCart(product)}
            style={{ ...styles.btn, ...(inCart ? styles.btnActive : {}) }}
          >
            {inCart ? `In Cart (${inCart.quantity})` : 'Add to Cart'}
          </button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  card: { background:'#fff', borderRadius:'12px', overflow:'hidden', boxShadow:'0 2px 12px rgba(0,0,0,0.08)', transition:'transform 0.2s', display:'flex', flexDirection:'column' },
  image: { width:'100%', height:'200px', objectFit:'cover' },
  body: { padding:'1rem', display:'flex', flexDirection:'column', flex:1 },
  category: { fontSize:'0.72rem', color:'#7c3aed', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.05em' },
  name: { margin:'0.4rem 0', fontSize:'1rem', fontWeight:700, color:'#1a1a2e' },
  desc: { fontSize:'0.85rem', color:'#6b7280', flex:1, margin:'0 0 1rem' },
  footer: { display:'flex', alignItems:'center', justifyContent:'space-between', gap:'0.5rem' },
  price: { fontSize:'1.1rem', fontWeight:700, color:'#1a1a2e' },
  btn: { padding:'0.45rem 1rem', borderRadius:'8px', background:'#7c3aed', color:'#fff', border:'none', cursor:'pointer', fontSize:'0.85rem', fontWeight:600 },
  btnActive: { background:'#059669' },
};
