import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../services/api';
import { toast } from 'react-toastify';
import { useSelector } from 'react-redux';

const OrderDetails = (selectedOrder) => {
  const orderId  = selectedOrder?.order?._id;
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useSelector((state) => state.auth);
  console.log("selectedOrder",selectedOrder?.order?._id);
  

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const token = localStorage.getItem('adminToken');
        const response = await API.get(`/orders/${orderId}`,{
          headers: { Authorization: `Bearer ${token}` },
        });
        setOrder(response.data);
        setLoading(false);
      } catch (err) {
        console.error('Fetch order error:', err.response?.data?.message || err.message);
        toast.error(err.response?.data?.message || 'Failed to fetch order');
        setLoading(false);
      }
    };
    fetchOrder();
  }, [orderId]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-green-600"></div>
      </div>
    );
  }

  if (!user || user.role !== "admin") {
    return <div className="text-red-500 text-center mt-20">Admin access required</div>;
  }

  if (!order) {
    return <div className="text-red-500 text-center mt-20">Order not found</div>;
  }

  return (
    <div className="container mx-auto p-6">
      <h2 className="text-3xl font-bold text-green-900 mb-4">Order #{order._id.substring(0, 8)}</h2>
      

      {/* Order Details Card */}
      <div className="bg-green-50 p-6 rounded-xl shadow-lg mb-6 border border-green-200">
        <h3 className="text-xl font-semibold text-green-800 mb-4">Order Details</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <p><strong>User:</strong> {order.userId.username} ({order.userId.email})</p>
            <p>
              <strong>Payment Method:</strong>{" "}
              <span
                className={`px-2 py-1 rounded-full text-xs font-semibold ${
                  order.paymentMethod === "COD"
                    ? "bg-yellow-100 text-yellow-800"
                    : "bg-blue-100 text-blue-800"
                }`}
              >
                {order.paymentMethod}
              </span>
            </p>
            <p><strong>Total:</strong> ${order.total}</p>
            <p>
              <strong>Status:</strong>{" "}
              <span
                className={`px-2 py-1 rounded-full text-xs font-semibold ${
                  order.status === "PENDING"
                    ? "bg-yellow-100 text-yellow-800"
                    : order.status === "DONE"
                    ? "bg-green-100 text-green-800"
                    : "bg-red-100 text-red-800"
                }`}
              >
                {order.status.toUpperCase()}
              </span>
            </p>
            {order.status === "REFUND" && <p><strong>Refund Reason:</strong> {order.refundReason}</p>}
            <p><strong>Created:</strong> {new Date(order.createdAt).toLocaleString()}</p>
          </div>

          {order.paymentMethod === "COD" && (
            <div className="space-y-2 bg-green-100 p-4 rounded-lg border border-green-200">
              <h4 className="font-semibold text-green-900">Delivery Details</h4>
              <p><strong>Name:</strong> {order?.deliveryDetails?.name}</p>
              <p><strong>Phone:</strong> {order?.deliveryDetails?.phone}</p>
              <p><strong>Address:</strong> {order?.deliveryDetails?.address}</p>
            </div>
          )}
        </div>
      </div>

      {/* Items Table */}
      <div className="bg-white p-4 rounded-xl shadow-lg border border-green-200 overflow-x-auto">
        <h3 className="text-xl font-semibold text-green-800 mb-4">Items in Order</h3>
        <table className="min-w-full divide-y divide-green-200">
          <thead className="bg-green-100">
            <tr>
              {["Product","Quantity","Price","Subtotal"].map((title, idx) => (
                <th key={idx} className="px-4 py-2 text-left text-green-900 text-sm font-semibold">{title}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-green-100">
            {order.items.map(item => (
              <tr key={item.productId._id} className="hover:bg-green-50 transition">
                <td className="px-4 py-2">{item.productId.name}</td>
                <td className="px-4 py-2">{item.quantity}</td>
                <td className="px-4 py-2">${item.price}</td>
                <td className="px-4 py-2">${(item.quantity * item.price).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default OrderDetails;