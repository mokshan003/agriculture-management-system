import { useSelector, useDispatch } from 'react-redux';
import { fetchCart } from '../features/cartSlice';
import { useEffect, useState } from 'react';
import API from '../services/api';
import CartItem from '../components/CartItem';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import Success from '../pages/Success'; 


const CartPage = () => {
  const { items, total, status, error } = useSelector((state) => state.cart);
  const { user, token } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [discountCode, setDiscountCode] = useState('');
  const [discount, setDiscount] = useState(0);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState(null);
  const [deliveryDetails, setDeliveryDetails] = useState({ name: '', address: '', phone: '' });
  const [showSuccessModal, setShowSuccessModal] = useState(false); 


  useEffect(() => {
    console.log("Token",token);
    console.log("User",user);
    
    if (!token || !user) {
      toast.error('Please login to view cart');
      navigate('/login');
      return;
    }
    dispatch(fetchCart());
  }, [dispatch, token, user, navigate]);

  const applyDiscount = async () => {
    try {
      const response = await API.post('/cart/apply-discount', { code: discountCode });
      setDiscount(response.data.cart.discount || 0);
      toast.success('Discount applied!');
    } catch (err) {
      toast.error('Invalid code');
    }
  };

  const handlePlaceOrder = () => {
    if (!token || !user) {
      toast.error('Please login to place order');
      navigate('/login');
      return;
    }
    setShowPaymentModal(true);
  };

  const handlePaymentSelection = (method) => {
    setPaymentMethod(method);
    if (method === 'CARD') {
      handleCardPayment();
    }
  };

  const handleCardPayment = async () => {
    try {
      const response = await API.post('/payments/create-checkout-session');
      window.location.href = response.data.url;
    } catch (err) {
      console.error('Card payment error:', err.response?.data?.message || err.message);
      toast.error(err.response?.data?.message || 'Checkout failed');
      setShowPaymentModal(false);
    }
  };

  const handleCODSubmit = async (e) => {
  e.preventDefault();
  if (!deliveryDetails.name || !deliveryDetails.address || !deliveryDetails.phone) {
    toast.error('Please fill all delivery details');
    return;
  }

  try {
    await API.post('/orders/cod', deliveryDetails);
    toast.success('COD order placed successfully!');
    setShowPaymentModal(false);

    // ✅ Instead of navigate('/success')
    setShowSuccessModal(true);
  } catch (err) {
    console.error('COD order error:', err.response?.data?.message || err.message);
    toast.error(err.response?.data?.message || 'Failed to place COD order');
  }
};


  return (
    <div className="container mx-auto p-6  min-h-screen">
      <h2 className="text-3xl font-bold text-green-900 mb-6">Your Shopping Cart</h2>

      {status === 'loading' ? (
        <div className="flex justify-center mt-20">
          <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-green-600"></div>
        </div>
      ) : error ? (
        <p className="text-red-500 text-center">{error}</p>
      ) : items.length === 0 ?  (
  <div className="flex flex-col items-center justify-center mt-20">
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-48 w-48 mb-6 animate-bounce-slow"
    viewBox="0 0 64 64"
    fill="none"
  >
    <circle cx="32" cy="32" r="30" fill="#E6F4EA"/>
    <path
      d="M20 40c0-6 8-10 12-10s12 4 12 10"
      stroke="#34A853"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="stroke-green-500"
    />
    <path
      d="M24 40l-4 10h24l-4-10"
      stroke="#F4B400"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className=" stroke-yellow-400"
    />
    <circle cx="28" cy="30" r="2" fill="#EA4335" className="animate-bounce-slow"/>
    <circle cx="36" cy="30" r="2" fill="#FBBC05" className="animate-bounce-slow delay-150"/>
    <circle cx="32" cy="26" r="2" fill="#4285F4" className="animate-bounce-slow delay-300"/>
  </svg>

  <h3 className="text-2xl font-semibold text-green-900 mb-2 animate-pulse">Oops! Your Cart is Empty</h3>
  <p className="text-green-800 mb-4 text-center">
    Looks like your farm basket is waiting for some veggies 🌽🥕
  </p>
  
</div>
) : (
        <div>
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {items.map((item) => (
              <CartItem key={item.productId._id} item={item} />
            ))}
          </div>

          {/* Order Summary */}
          <div className="bg-green-200 p-6 rounded-xl shadow-xl border-l-4 border-green-600">
            <h3 className="text-xl font-semibold text-green-800 mb-4">Order Summary</h3>
            <div className="space-y-2 mb-4 text-green-900">
              <p>Subtotal: ${total}</p>
              <p>Discount: -${discount}</p>
              <p className="text-xl font-bold">Total: ${total - discount}</p>
            </div>

            {/* Discount Code */}
            <div className="space-y-2 mb-4">
              <input
                type="text"
                placeholder="Enter discount code"
                value={discountCode}
                onChange={(e) => setDiscountCode(e.target.value)}
                className="border border-green-300 p-2 w-full rounded"
              />
              <button
                onClick={applyDiscount}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded w-full"
              >
                Apply Voucher
              </button>
            </div>

            {/* Place Order */}
            <button
              onClick={handlePlaceOrder}
              className="bg-yellow-500 hover:bg-yellow-600 text-white px-6 py-3 rounded-lg w-full transition"
            >
              Place Order
            </button>
          </div>
        </div>
      )}

      {/* Payment Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-green-50 p-6 rounded-lg shadow-lg max-w-md w-full">
            <h3 className="text-xl font-semibold text-green-800 mb-4">Select Payment Method</h3>
            <div className="space-y-4">
              <button
                onClick={() => handlePaymentSelection('COD')}
                className={`w-full p-3 rounded-lg font-semibold ${paymentMethod === 'COD' ? 'bg-yellow-500 text-white' : 'bg-green-200'}`}
              >
                Cash on Delivery
              </button>
              <button
                onClick={() => handlePaymentSelection('CARD')}
                className={`w-full p-3 rounded-lg font-semibold ${paymentMethod === 'CARD' ? 'bg-yellow-500 text-white' : 'bg-green-200'}`}
              >
                Card Payment
              </button>
            </div>

            {/* COD Form */}
            {paymentMethod === 'COD' && (
              <form onSubmit={handleCODSubmit} className="mt-4 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-green-800">Full Name<span className="text-red-500">*</span></label>
                 <input
                    type="text"
                    value={deliveryDetails.name}
                    onChange={(e) => {
                      const value = e.target.value;
                      if (/^[A-Za-z\s]*$/.test(value)) {
                        setDeliveryDetails({ ...deliveryDetails, name: value });
                      }
                    }}
                    className="border border-green-300 p-2 w-full rounded"
                    placeholder="Enter your name"
                    required
                  /> 
                </div>
                <div>
                  <label className="block text-sm font-medium text-green-800">Address<span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    value={deliveryDetails.address}
                    onChange={(e) => setDeliveryDetails({ ...deliveryDetails, address: e.target.value })}
                    className="border border-green-300 p-2 w-full rounded"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-green-800">Phone Number<span className="text-red-500">*</span></label>
                  <input
                    type="tel"
                    value={deliveryDetails.phone}
                    onChange={(e) => {
                      // Allow only numbers
                      const value = e.target.value.replace(/\D/g, '');
                      if (value.length <= 10) {
                        setDeliveryDetails({ ...deliveryDetails, phone: value });
                      }
                    }}
                    pattern="\d{10}"
                    title="Please enter a valid 10-digit phone number"
                    className="border border-green-300 p-2 w-full rounded"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded w-full"
                >
                  Confirm COD Order
                </button>
              </form>
            )}

            <button
              onClick={() => setShowPaymentModal(false)}
              className="mt-4 text-green-700 hover:underline"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* ✅ Success Modal */}
{showSuccessModal && (
  <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
    <div className="bg-white rounded-2xl shadow-2xl p-6 max-w relative animate-fadeIn">
      {/* Close button */}
      <button
        onClick={() => setShowSuccessModal(false)}
        className="absolute top-3 right-3 text-gray-400 hover:text-gray-600"
      >
        ✕
      </button>

      {/* Your Success component inside modal */}
      <Success />

      {/* Optional Continue Shopping button */}
      <div className="mt-6 flex justify-center">
        <button
          onClick={() => setShowSuccessModal(false)}
          className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-full transition"
        >
          Continue Shopping
        </button>
      </div>
    </div>
  </div>
)}

    </div>
  );
};

export default CartPage;
