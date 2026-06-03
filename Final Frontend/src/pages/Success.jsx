import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import { toast } from 'react-toastify';
import { FaTruck, FaCheckCircle, FaMoneyBillWave } from 'react-icons/fa';

const Success = () => {
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const response = await API.get('/orders');
        const latestOrder = response.data[response.data.length - 1];
        setOrder(latestOrder);
      } catch (err) {
        console.error('Error fetching order:', err);
        toast.error('Failed to load order details');
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, []);

  return (
    <div className="container mx-auto p-6 max-h flex flex-col items-center">
      <h2 className="text-4xl font-extrabold text-green-900 mb-8 flex items-center gap-2">
        <FaCheckCircle className="text-green-500"/> Order Placed Successfully
      </h2>

      {loading ? (
        <div className="flex justify-center mt-10">
          <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-green-600"></div>
        </div>
      ) : order ? (
        <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-2xl border-l-4 border-green-600">
          <p className="text-green-900 font-semibold mb-2"><strong>Order ID:</strong> {order._id}</p>
          <p className="text-green-900 font-semibold mb-2 flex items-center gap-2">
            <FaMoneyBillWave className="text-green-500"/> <strong>Payment:</strong> {order.paymentMethod}
          </p>
          <p className="text-green-900 font-bold text-xl mb-2">Total: ${order.total}</p>
          <p className="text-green-700 mb-4"><strong>Status:</strong> {order.status}</p>

          {order.paymentMethod === 'COD' && (
            <div className="mb-4 p-4 bg-green-100 rounded-lg">
              <h3 className="text-green-900 font-semibold mb-2 flex items-center gap-2"><FaTruck className="text-green-500"/> Delivery Details</h3>
              <p className="text-green-800">Name: {order.deliveryDetails.name}</p>
              <p className="text-green-800">Address: {order.deliveryDetails.address}</p>
              <p className="text-green-800">Phone: {order.deliveryDetails.phone}</p>
            </div>
          )}

          <div className="mb-4">
            <h3 className="text-green-900 font-semibold mb-2">Items:</h3>
            <ul className="list-disc pl-5 text-green-800">
              {order.items.map(item => (
                <li key={item.productId._id}>
                  {item.productId.name} - Quantity: {item.quantity} - Price: ${item.price}
                </li>
              ))}
            </ul>
          </div>

          {/* <Link
            to="/"
            className="mt-4 inline-block bg-green-600 hover:bg-green-700 text-white font-bold px-6 py-3 rounded-full transition transform hover:scale-105"
          >
            Back to Home
          </Link> */}
        </div>
      ) : (
        <p className="text-red-500 text-center mt-10">No order found.</p>
      )}
    </div>
  );
};

export default Success;
