import { useState } from 'react';
import { useCart } from '../context/CartContext';

export default function Navbar({ onCartOpen, searchQuery, onSearch }) {
  const { itemCount } = useCart();
  const [input, setInput] = useState(searchQuery || '');

  const handleSearch = (e) => {
    e.preventDefault();
    onSearch(input);
  };

  return (
    <nav style={styles.nav}>
      <div style={styles.logo}>🛒 ShopEase</div>

      <form onSubmit={handleSearch} style={styles.searchForm}>
        <input
          type="text"
          placeholder="Search products..."
          value={input}
          onChange={e => setInput(e.target.value)}
          style={styles.searchInput}
        />
        <button type="submit" style={styles.searchBtn}>Search</button>
      </form>

      <button onClick={onCartOpen} style={styles.cartBtn}>
        🛍️ Cart
        {itemCount > 0 && <span style={styles.badge}>{itemCount}</span>}
      </button>
    </nav>
  );
}

const styles = {
  nav: { display:'flex', alignItems:'center', gap:'1rem', padding:'1rem 2rem', background:'#1a1a2e', color:'#fff', position:'sticky', top:0, zIndex:100 },
  logo: { fontSize:'1.4rem', fontWeight:700, whiteSpace:'nowrap', color:'#e0b0ff' },
  searchForm: { display:'flex', flex:1, gap:'0.5rem', maxWidth:'500px' },
  searchInput: { flex:1, padding:'0.5rem 1rem', borderRadius:'8px', border:'none', fontSize:'0.95rem', outline:'none' },
  searchBtn: { padding:'0.5rem 1.2rem', borderRadius:'8px', background:'#7c3aed', color:'#fff', border:'none', cursor:'pointer', fontWeight:600 },
  cartBtn: { position:'relative', padding:'0.5rem 1.2rem', borderRadius:'8px', background:'#7c3aed', color:'#fff', border:'none', cursor:'pointer', fontWeight:600, whiteSpace:'nowrap' },
  badge: { position:'absolute', top:'-6px', right:'-6px', background:'#ef4444', color:'#fff', borderRadius:'50%', width:'20px', height:'20px', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'0.7rem', fontWeight:700 },
};
