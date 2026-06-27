// ─── All backend calls live here ─────────────────────────────────────────────
const BASE_URL = 'http://localhost:5000/api';

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json();
  if (!data.success) throw new Error(data.message || 'Something went wrong');
  return data.data;
}

// Products
export const getProducts = (params = {}) => {
  const query = new URLSearchParams(params).toString();
  return request(`/products${query ? '?' + query : ''}`);
};

export const getCategories = () => request('/products/categories');

export const getProduct = (id) => request(`/products/${id}`);

// Orders
export const placeOrder = (orderData) =>
  request('/orders', {
    method: 'POST',
    body: JSON.stringify(orderData),
  });

export const getOrder = (id) => request(`/orders/${id}`);
