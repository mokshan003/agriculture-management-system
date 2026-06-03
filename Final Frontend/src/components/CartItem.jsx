import { useDispatch } from 'react-redux';
import { fetchCart, removeFromCart } from '../features/cartSlice';
import API from '../services/api';

const CartItem = ({ item }) => {
  const dispatch = useDispatch();

  const updateQuantity = async (newQty) => {
    if (newQty < 1) return; // Prevent quantity < 1
    await API.put(`/cart/update/${item.productId._id}`, { quantity: newQty });
    dispatch(fetchCart()); // Refresh cart
  };

  return (
    <div className="flex flex-col md:flex-row justify-between items-start border-b border-green-300 py-4 px-2 md:px-4 bg-green-50 rounded-lg shadow-sm mb-4 transition hover:shadow-lg">
      
      {/* Product Info */}
      <div className="flex items-start space-x-4 w-full md:w-2/3">
        <img 
          src={item.productId.productimage} 
          alt={item.productId.name} 
          className="w-24 h-24 md:w-32 md:h-32 object-cover rounded-lg border border-green-200" 
        />
        <div className="flex flex-col justify-between">
          <h4 className="text-lg md:text-xl font-semibold text-green-800">{item.productId.name}</h4>
          <p className="text-green-700 text-sm md:text-base mt-1">{item.productId.description}</p>
          <p className="text-green-900 font-medium mt-1">Price: ${item.productId.price}</p>
          
          {/* Quantity Controls */}
          <div className="flex items-center space-x-2 mt-2">
            <button 
              onClick={() => updateQuantity(item.quantity - 1)} 
              className="bg-green-200 hover:bg-green-300 px-3 py-1 rounded-full transition font-bold"
            >
              -
            </button>
            <span className="font-semibold">{item.quantity}</span>
            <button 
              onClick={() => updateQuantity(item.quantity + 1)} 
              className="bg-green-200 hover:bg-green-300 px-3 py-1 rounded-full transition font-bold"
            >
              +
            </button>
          </div>
        </div>
      </div>

      {/* Price & Remove */}
      <div className="mt-4 md:mt-0 flex flex-col items-end w-full md:w-1/3">
        <p className="text-green-900 font-semibold text-lg md:text-xl">
          Total: ${item.productId.price * item.quantity}
        </p>
        <button 
          onClick={() => dispatch(removeFromCart(item.productId._id))} 
          className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg mt-2 md:mt-4 transition font-semibold"
        >
          Remove
        </button>
      </div>
    </div>
  );
};

export default CartItem;
