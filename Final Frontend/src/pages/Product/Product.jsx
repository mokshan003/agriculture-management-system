import React, { useEffect, useMemo, useState } from "react";
import { Routes, Route, useNavigate } from "react-router-dom";

import {
  fetchProducts,
  addToCart,
  getCart,
  updateCartItem,
  removeCartItem,
  clearCart,
} from "../../api";

import SearchBar from "../../components/Product/SearchBar";
import ProductGrid from "../../components/Product/ProductGrid";
import CartDrawer from "../../components/Product/CartDrawer";
import Toast from "../../components/Product/Toast";

import Checkout from "../../pages/Product/Checkout";
import OrderSummary from "../../pages/Product/OrderSummary";

const USER = import.meta.env.REACT_APP_USER || "user1";

function ProductHome() {
  const [all, setAll] = useState([]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [cart, setCart] = useState(null);
  const [drawer, setDrawer] = useState(false);
  const [toast, setToast] = useState("");

  const navigate = useNavigate();

  // Load cart on mount
  useEffect(() => {
    (async () => setCart(await getCart(USER)))();
  }, []);

  // Fetch products based on filters
  useEffect(() => {
    (async () => setAll(await fetchProducts({ q: query, category })))();
  }, [query, category]);

  const filtered = useMemo(() => all, [all]);

  // Cart handlers
  const onAdd = async (product) => {
    try {
      const pid = product?._id || product?.id;
      if (!pid) {
        alert("Product id missing.");
        return;
      }
      const updated = await addToCart({ userId: USER, productId: pid, quantity: 1 });
      setCart(updated);
      setToast(`✔ ${product.name} added to cart`);
      setTimeout(() => setToast(""), 1500);
    } catch (e) {
      alert(e?.response?.data?.message || e?.message || "Add to cart failed");
      console.error("addToCart error:", e);
    }
  };

  const onInc = async (pid) => {
    const item = cart.items.find((i) => (i.productId._id || i.productId) === pid);
    setCart(await updateCartItem({ userId: USER, productId: pid, quantity: (item?.quantity || 0) + 1 }));
  };

  const onDec = async (pid) => {
    const item = cart.items.find((i) => (i.productId._id || i.productId) === pid);
    setCart(await updateCartItem({ userId: USER, productId: pid, quantity: Math.max((item?.quantity || 1) - 1, 1) }));
  };

  const onRemove = async (pid) => setCart(await removeCartItem({ userId: USER, productId: pid }));
  const onClear = async () => setCart(await clearCart(USER));

  const goCheckout = () => {
    setDrawer(false);
    navigate("/checkout");
  };

  return (
    <div className="page">
      {/* Header */}
      <header className="header">
        <div className="brand">
          Agri Connect
          <img src="/images/Picture1.png" alt="logo" className="logo-icon" />
        </div>

        <SearchBar query={query} setQuery={setQuery} category={category} setCategory={setCategory} />

        <button className="cartbtn" onClick={() => setDrawer(true)}>
          🛒 <span className="pill">{cart?.items?.length || 0}</span>
        </button>
      </header>

      {/* Main */}
      <main className="main">
        <div className="hero">
          <div className="hero-title">Fresh, fast, and local</div>
          <div className="hero-sub">Vegetables • Fruits • Eggs • Dairy</div>
        </div>

        {/* <ProductGrid products={filtered} onAdd={onAdd} /> */}
      </main>

      {/* Cart Drawer */}
      <CartDrawer
        open={drawer}
        onClose={() => setDrawer(false)}
        cart={cart}
        onInc={onInc}
        onDec={onDec}
        onRemove={onRemove}
        onClear={onClear}
        onCheckout={goCheckout}
      />

      {/* Toast */}
      <Toast message={toast} onClose={() => setToast("")} />
    </div>
  );
}

export default function Product() {
  return (
    <Routes>
      <Route path="/" element={<ProductHome />} />
      <Route path="/checkout" element={<Checkout />} />
      <Route path="/order-summary" element={<OrderSummary />} />
    </Routes>
  );
}
