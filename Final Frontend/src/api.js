
import axios from "axios";

const API = import.meta.env.VITE_API || "http://localhost:5000";

// PRODUCTS
export async function fetchProducts(params = {}) {
  const { data } = await axios.get(`${API}/api/products`, { params });
  return data ?? [];
}

// CART
export async function getCart(userId) {
  const { data } = await axios.get(`${API}/api/cart/${userId}`);
  return data ?? { userId, items: [] };
}

export async function addToCart({ userId, productId, quantity }) {
  const clean = (v) => (typeof v === "string" ? v.trim() : v);
  const body = {
    userId: clean(userId),
    productId: clean(String(productId)),
    quantity: Number(quantity) || 1,
  };
  const { data } = await axios.post(`${API}/api/cart`, body);
  return data;
}

export async function updateCartItem({ userId, productId, quantity }) {
  const { data } = await axios.put(`${API}/api/cart/item`, {
    userId, productId, quantity: Number(quantity) || 1
  });
  return data;
}

export async function removeCartItem({ userId, productId }) {
  const { data } = await axios.delete(`${API}/api/cart/item`, {
    data: { userId, productId },
  });
  return data;
}

export async function clearCart(userId) {
  const { data } = await axios.delete(`${API}/api/cart/${userId}`);
  return data;
}


export async function placeOrder(payload) {
  const { data } = await axios.post(`${API}/api/orders`, payload);
  return data;
}
export async function getOrder(id) {
  const { data } = await axios.get(`${API}/api/orders/${id}`);
  return data;
}
export async function updateOrder(id, payload) {
  const { data } = await axios.put(`${API}/api/orders/${id}`, payload);
  return data;
}
export async function deleteOrder(id) {
  const { data } = await axios.delete(`${API}/api/orders/${id}`);
  return data;
}


// Pavatharani
const BASE_URL = 'http://localhost:5000/api';

export const GetAllProducts = async (search = '', page = 1, limit = 5) => {
  const url = `${BASE_URL}/products?search=${search}&page=${page}&limit=${limit}`;
  const options = {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json'
    }
  };
  try {
    const result = await fetch(url, options);
    const { data } = await result.json();
    return data;
  } catch (err) {
    return err;
  }
};

export const CreateProduct = async (productOb) => {
  const url = `${BASE_URL}/products`;
  const formData = new FormData();

  for (const key in productOb) {
    formData.append(key, productOb[key]);
  }

  const options = {
    method: 'POST',
    body: formData
  };

  try {
    const result = await fetch(url, options);
    const response = await result.json();
    return response; // Return full response with success, message, data
  } catch (err) {
    return { success: false, message: 'Failed to create product' };
  }
};

export const UpdateProductById = async (productOb, id) => {
  const url = `${BASE_URL}/products/${id}`;
  const formData = new FormData();

  for (const key in productOb) {
    formData.append(key, productOb[key]);
  }

  const options = {
    method: 'PUT',
    body: formData
  };

  try {
    const result = await fetch(url, options);
    const response = await result.json();
    return response; // Return full response with success, message, data
  } catch (err) {
    return { success: false, message: 'Failed to update product' };
  }
};

export const DeleteProductById = async (id) => {
  const url = `${BASE_URL}/products/${id}`;

  const options = {
    method: 'DELETE'
  };

  try {
    const result = await fetch(url, options);

    if (!result.ok) {
      return { success: false, message: `Server error: ${result.status}` };
    }

    const response = await result.json();
    console.log('API Delete response:', response); // Debug log
    return response; // Return full response with success, message
  } catch (err) {
    console.error('Delete API error:', err);
    return { success: false, message: 'Failed to delete product' };
  }
};
export const GetProductById = async (id) => {
  const url = `${BASE_URL}/products/${id}`;



  const options = {
    method: 'GET', // use PUT or PATCH for delete

  };

  try {
    const result = await fetch(url, options);
    const { data } = await result.json();
    return data;
  } catch (err) {
    return err;
  }
};

