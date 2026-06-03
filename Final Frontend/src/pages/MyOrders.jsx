import { useEffect, useState } from 'react';
import API from '../services/api';
import { toast } from 'react-toastify';
import dayjs from 'dayjs';
import { FaMoneyBillWave, FaCreditCard } from 'react-icons/fa';
import FeedbackForm from '../components/Feedback/FeedbackForm';
import UserComplaintForm from '../pages/UserComplaintForm'; 

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedbackOrderId, setFeedbackOrderId] = useState(null);
  const [complaintOrderId, setComplaintOrderId] = useState(null); 
  const [feedbackText, setFeedbackText] = useState('');
  const [confirmAction, setConfirmAction] = useState(null);
  const [refundOrderId, setRefundOrderId] = useState(null);
  const [refundReason, setRefundReason] = useState('');

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await API.get('/orders/user/order');
      setOrders(res.data.orders || []);
    } catch (err) {
      console.error(err);
      toast.error('Failed to fetch orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleCancelOrder = async (orderId) => {
    try {
      await API.put(`/orders/${orderId}/cancel`);
      toast.success('Order cancelled');
      fetchOrders();
    } catch (err) {
      console.error(err);
      toast.error('Failed to cancel order');
    }
  };

  const handleRefund = async (orderId, reason) => {
    if (!reason.trim()) {
      toast.error('Please provide a reason for refund');
      return;
    }
    try {
      await API.post(`/orders/${orderId}/refund`, { reason });
      toast.success('Refund requested successfully');
      setRefundOrderId(null);
      setRefundReason('');
      fetchOrders();
    } catch (err) {
      console.error(err);
      toast.error('Refund failed');
    }
  };

  const handleFeedbackSubmit = async (orderId) => {
    if (!feedbackText.trim()) {
      toast.error('Please enter feedback');
      return;
    }
    try {
      await API.post('/feedback', { orderId, feedback: feedbackText });
      toast.success('Feedback submitted');
      setFeedbackOrderId(null);
      setFeedbackText('');
      fetchOrders();
    } catch (err) {
      console.error(err);
      toast.error('Failed to submit feedback');
    }
  };

  const isRefundAvailable = (order) => {
    if (order.status !== 'DONE') return false;
    const orderDate = dayjs(order.createdAt);
    const diff = dayjs().diff(orderDate, 'month', true);
    return diff <= 1;
  };

  const renderPaymentIcon = (method) => {
    if (method?.toLowerCase() === 'cod')
      return <FaMoneyBillWave className="inline-block mr-2 text-green-700" />;
    if (method?.toLowerCase().includes('card'))
      return <FaCreditCard className="inline-block mr-2 text-blue-700" />;
    return null;
  };

  const confirmAndExecute = async () => {
    if (!confirmAction) return;
    const { type, orderId } = confirmAction;
    if (type === 'cancel') await handleCancelOrder(orderId);
    if (type === 'refund') {
      setRefundOrderId(orderId);
    }
    setConfirmAction(null);
  };

  return (
    <div className="container mx-auto p-6">
      <h2 className="text-3xl font-bold text-green-900 mb-6">My Orders</h2>

      {loading ? (
        <div className="flex justify-center mt-20">
          <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-green-600"></div>
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center mt-16 text-green-800">
          <p className="text-lg font-semibold">🌱 No products found.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <div
              key={order._id}
              className="bg-green-50 p-6 rounded-xl shadow-md border border-green-200"
            >
              {/* Header */}
              <div className="flex justify-between items-center mb-4">
                <p className="text-green-900 font-semibold">Order #{order._id}</p>
                <span
                  className={`px-3 py-1 rounded-full text-sm font-medium 
                  ${
                    order.status === 'DONE'
                      ? 'bg-green-200 text-green-800'
                      : order.status === 'PENDING'
                      ? 'bg-yellow-200 text-yellow-800'
                      : order.status === 'CANCELLED'
                      ? 'bg-red-200 text-red-800'
                      : 'bg-gray-200 text-gray-800'
                  }`}
                >
                  {order.status}
                </span>
              </div>

              {/* Payment & Delivery */}
              <div className="grid md:grid-cols-2 gap-4 mb-4">
                <div>
                  <h4 className="text-green-800 font-semibold mb-1">Payment Method</h4>
                  <p className="text-gray-700 flex items-center capitalize">
                    {renderPaymentIcon(order.paymentMethod)}
                    {order.paymentMethod || 'N/A'}
                  </p>
                </div>
                <div>
                  <h4 className="text-green-800 font-semibold mb-1">Order Date</h4>
                  <p className="text-gray-700">
                    {dayjs(order.createdAt).format('DD MMM YYYY, hh:mm A')}
                  </p>
                </div>
              </div>

              <div className="mb-4 border border-green-200 bg-white rounded-lg p-4">
                <h4 className="text-green-800 font-semibold mb-2">Delivery Details</h4>
                {order.deliveryDetails ? (
                  <div className="text-gray-700 space-y-1">
                    <p><span className="font-medium">Name:</span> {order.deliveryDetails.name}</p>
                    <p><span className="font-medium">Phone:</span> {order.deliveryDetails.phone}</p>
                    <p><span className="font-medium">Address:</span> {order.deliveryDetails.address}</p>
                  </div>
                ) : (
                  <p className="text-gray-500 italic">No delivery details available</p>
                )}
              </div>

              {/* Items */}
              <div className="mb-4">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between border-b border-green-200 py-2">
                    <p>{item.productId?.name || 'Product'} x {item.quantity}</p>
                    <p>${(item.price * item.quantity).toFixed(2)}</p>
                  </div>
                ))}
              </div>

              <p className="text-green-900 font-bold mb-2">
                Total: ${order.total?.toFixed(2)}
              </p>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-3 mt-4">
                {order.status === 'PENDING' && (
                  <button
                    onClick={() => setConfirmAction({ type: 'cancel', orderId: order._id })}
                    className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg"
                  >
                    Cancel Order
                  </button>
                )}

                {order.status === 'DONE' && isRefundAvailable(order) && (
                  <>
                    {order.refundReason ? (
                      <button
                        disabled
                        title={`Refund requested: ${order.refundReason}`}
                        className="bg-gray-300 text-gray-700 cursor-not-allowed px-4 py-2 rounded-lg"
                      >
                        Refund Requested
                      </button>
                    ) : (
                      <button
                        onClick={() => setConfirmAction({ type: 'refund', orderId: order._id })}
                        className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded-lg"
                      >
                        Request Refund
                      </button>
                    )}
                  </>
                )}

                {order.status === 'DONE' && (
                  <>
                    <button
                      onClick={() => setFeedbackOrderId(order._id)}
                      className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg"
                    >
                      Give Feedback
                    </button>

                    {/* ✅ New Add Complaint button */}
                    <button
                      onClick={() => setComplaintOrderId(order._id)}
                      className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg"
                    >
                      Add Complaint
                    </button>
                  </>
                )}
              </div>

              {/* Feedback Modal */}
              {feedbackOrderId && (
                <div
                  className="fixed inset-0 bg-black/30 backdrop-blur-sm flex justify-center items-center z-50"
                  onClick={() => setFeedbackOrderId(null)}
                >
                  <div
                    className="relative"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <FeedbackForm
                      orderId={feedbackOrderId}
                      onClose={() => setFeedbackOrderId(null)}
                    />
                  </div>
                </div>
              )}

              {/* ✅ Complaint Modal */}
              {complaintOrderId && (
                <div
                  className="fixed inset-0 bg-black/30 backdrop-blur-sm flex justify-center items-center z-50"
                  onClick={() => setComplaintOrderId(null)}
                >
                  <div
                    className="relative"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <UserComplaintForm
                      orderId={complaintOrderId}
                      onClose={() => setComplaintOrderId(null)}
                    />
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Confirmation Modal */}
      {confirmAction && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-md flex justify-center items-center z-50">
          <div className="bg-white/80 backdrop-blur-xl rounded-xl p-6 shadow-lg max-w-sm text-center">
            <h3 className="text-lg font-semibold text-green-900 mb-4">
              {confirmAction.type === 'cancel'
                ? 'Cancel this order?'
                : 'Request refund for this order?'}
            </h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to {confirmAction.type} this order?
            </p>
            <div className="flex justify-center gap-3">
              <button
                onClick={confirmAndExecute}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
              >
                Yes
              </button>
              <button
                onClick={() => setConfirmAction(null)}
                className="bg-gray-300 px-4 py-2 rounded-lg hover:bg-gray-400"
              >
                No
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Refund Modal */}
      {refundOrderId && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-md flex justify-center items-center z-50">
          <div className="bg-white/80 backdrop-blur-xl rounded-xl p-6 shadow-lg max-w-sm w-full text-center">
            <h3 className="text-lg font-semibold text-green-900 mb-3">Refund Request</h3>
            <p className="text-gray-600 mb-4 text-sm">
              Please provide a short reason for your refund request.
            </p>
            <textarea
              rows="3"
              value={refundReason}
              onChange={(e) => setRefundReason(e.target.value)}
              placeholder="Enter refund reason..."
              className="w-full border border-green-300 rounded p-2 text-gray-700"
            />
            <div className="flex justify-center gap-3 mt-4">
              <button
                onClick={() => handleRefund(refundOrderId, refundReason)}
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
              >
                Submit
              </button>
              <button
                onClick={() => setRefundOrderId(null)}
                className="bg-gray-300 px-4 py-2 rounded-lg hover:bg-gray-400"
              >
                Back
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyOrders;
