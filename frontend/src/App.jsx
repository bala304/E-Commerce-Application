import { useState, useEffect } from 'react';
import { CartProvider } from './context/CartContext';
import Navbar from './components/Navbar';
import ProductCard from './components/ProductCard';
import Cart from './components/Cart';
import { getProducts, getCategories } from './api';

export default function App() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [cartOpen, setCartOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getCategories().then(setCategories).catch(console.error);
  }, []);

  useEffect(() => {
    setLoading(true);
    setError('');
    const params = {};
    if (searchQuery) params.search = searchQuery;
    if (selectedCategory) params.category = selectedCategory;

    getProducts(params)
      .then(setProducts)
      .catch(err => setError(err.message || 'Failed to load products'))
      .finally(() => setLoading(false));
  }, [searchQuery, selectedCategory]);

  return (
    <CartProvider>
      <div style={styles.app}>
        <Navbar
          onCartOpen={() => setCartOpen(true)}
          searchQuery={searchQuery}
          onSearch={setSearchQuery}
        />

        <main style={styles.main}>
          {/* Category Filter */}
          <div style={styles.filters}>
            <button
              style={{ ...styles.filterBtn, ...(selectedCategory === '' ? styles.filterActive : {}) }}
              onClick={() => setSelectedCategory('')}
            >All</button>
            {categories.map(cat => (
              <button
                key={cat}
                style={{ ...styles.filterBtn, ...(selectedCategory === cat ? styles.filterActive : {}) }}
                onClick={() => setSelectedCategory(cat)}
              >{cat}</button>
            ))}
          </div>

          {/* Results Header */}
          <div style={styles.resultsHeader}>
            <h2 style={styles.sectionTitle}>
              {searchQuery ? `Results for "${searchQuery}"` : selectedCategory || 'All Products'}
            </h2>
            <span style={styles.count}>{products.length} items</span>
          </div>

          {/* States */}
          {loading && <div style={styles.state}>Loading products...</div>}
          {error && <div style={{ ...styles.state, color: '#ef4444' }}>⚠️ {error} — Is the backend running?</div>}
          {!loading && !error && products.length === 0 && (
            <div style={styles.state}>No products found. Try a different search.</div>
          )}

          {/* Product Grid */}
          {!loading && !error && (
            <div style={styles.grid}>
              {products.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </main>

        {cartOpen && <Cart onClose={() => setCartOpen(false)} />}
      </div>
    </CartProvider>
  );
}

const styles = {
  app: { minHeight:'100vh', background:'#f5f3ff', fontFamily:"'Segoe UI', sans-serif" },
  main: { maxWidth:'1200px', margin:'0 auto', padding:'2rem 1.5rem' },
  filters: { display:'flex', gap:'0.5rem', flexWrap:'wrap', marginBottom:'1.5rem' },
  filterBtn: { padding:'0.4rem 1.1rem', borderRadius:'20px', border:'1.5px solid #c4b5fd', background:'#fff', color:'#7c3aed', cursor:'pointer', fontWeight:600, fontSize:'0.85rem', transition:'all 0.15s' },
  filterActive: { background:'#7c3aed', color:'#fff', borderColor:'#7c3aed' },
  resultsHeader: { display:'flex', alignItems:'baseline', gap:'1rem', marginBottom:'1rem' },
  sectionTitle: { margin:0, fontSize:'1.3rem', fontWeight:700, color:'#1a1a2e' },
  count: { color:'#9ca3af', fontSize:'0.9rem' },
  grid: { display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(240px, 1fr))', gap:'1.5rem' },
  state: { textAlign:'center', padding:'4rem', color:'#9ca3af', fontSize:'1rem' },
};
