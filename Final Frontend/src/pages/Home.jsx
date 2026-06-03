import { useEffect, useState } from 'react';
import { Search, ShoppingCart } from 'lucide-react';
import ProductItem from '../components/ProductItem';
import CartPage from '../pages/CartPage';
import { GetAllProducts } from '../api';

const Home = () => {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [cartCount, setCartCount] = useState(0);
  const [showCart, setShowCart] = useState(false); // 👈 toggle for cart visibility

  const fetchProducts = async (search = "", page = 1, limit = 5) => {
    try {
      const response = await GetAllProducts(search, page, limit);
      setProducts(response.products || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchProducts();

    // Example cart items count (you can replace with your real logic)
    const cartItems = JSON.parse(localStorage.getItem('cart') || '[]');
    setCartCount(cartItems.length);
  }, []);

  // Debounced search
  useEffect(() => {
    const delay = setTimeout(() => {
      fetchProducts(search);
    }, 500);
    return () => clearTimeout(delay);
  }, [search]);

  return (
    <div className="container mx-auto p-6">

      {/* 🌿 Header Section (Hidden when Cart is open) */}
      {!showCart && (
        <div className="flex justify-between items-center mb-8">
          {/* 🔍 Search Bar */}
          <div className="flex items-center w-full max-w-lg bg-green-50 border-2 border-green-200 rounded-full shadow-md px-5 py-3 transition-all duration-300 focus-within:border-green-500">
            <Search className="text-green-700 mr-3" size={22} />
            <input
              type="text"
              placeholder="Search fresh farm products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-transparent focus:outline-none text-green-900 placeholder-green-400 font-medium"
            />
          </div>

          {/* 🛒 Cart Icon */}
          <button
            onClick={() => setShowCart(true)} 
            className="ml-4 relative group"
          >
            <div className="bg-green-600 hover:bg-green-700 text-white p-3 rounded-full shadow-md transition duration-200 flex items-center justify-center">
              <ShoppingCart size={22} />
            </div>

            {/* 🔢 Cart Count Badge */}
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-semibold rounded-full w-5 h-5 flex items-center justify-center">
                {cartCount}
              </span>
            )}

            {/* Tooltip */}
            <span className="absolute -bottom-7 left-1/2 -translate-x-1/2 bg-green-700 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition">
              View Cart
            </span>
          </button>
        </div>
      )}

      {/* 🧺 Cart Section */}
      {showCart ? (
        <div className="animate-fadeIn">
          {/* Back Button */}
          <div className="mt-8 flex justify-start">
            <button
              onClick={() => setShowCart(false)} // 👈 go back to products
              className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-full transition-all duration-200 shadow-md"
            >
              ← Back to Products
            </button>
          </div>
          <CartPage />

          
        </div>
      ) : (
        /* 🌾 Product Grid */
        <div
          style={{ gridTemplateColumns: 'repeat(auto-fill,minmax(230px,1fr))' }}
          className="grid gap-6 items-stretch"
        >
          {products.length > 0 ? (
            products.map((p) => <ProductItem key={p._id} product={p} />)
          ) : (
            <div className="col-span-full flex flex-col items-center justify-center text-center py-16">
              {/* 🌱 Cute Agriculture-Themed SVG */}
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 64 64"
                className="w-24 h-24 mb-4 text-green-600"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path
                  d="M32 60V36M32 36c0-8 8-16 16-16s14 8 14 16c0 12-10 22-22 22M32 36c0-8-8-16-16-16S2 28 2 36c0 12 10 22 22 22"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M32 36c0-6 3-12 8-12s8 6 8 12"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>

              <p className="text-gray-600 text-lg font-medium">
                🌱 No products found.
              </p>
              <p className="text-gray-400 text-sm">
                Try searching for another farm product.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Home;
