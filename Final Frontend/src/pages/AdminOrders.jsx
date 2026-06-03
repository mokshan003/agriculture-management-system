import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import API from "../services/api";
import { toast } from "react-toastify";
import OrderDetails from '../components/OrderDetails';

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortDir, setSortDir] = useState("desc");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [status, setStatus] = useState("");
  const [refundReasons, setRefundReasons] = useState({}); // Track refund reasons per order
  const { user } = useSelector((state) => state.auth);
  const [selectedOrder, setSelectedOrder] = useState(null); // track order for modal


  useEffect(() => {
    fetchOrders();
  }, [search, sortBy, sortDir, paymentMethod, status]);

  const fetchOrders = async () => {
    try {
      const params = new URLSearchParams({
        search,
        sortBy,
        sortDir,
        ...(paymentMethod && { paymentMethod }),
        ...(status && { status }),
      });
      const token = localStorage.getItem('adminToken');
      const response = await API.get(`/orders/admin?${params}`,{
        headers: { Authorization: `Bearer ${token}` },
      });
      const validOrders = response.data.filter((order) =>
        /^[0-9a-fA-F]{24}$/.test(order._id)
      );
      setOrders(validOrders);
      setLoading(false);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to fetch orders");
      setLoading(false);
    }
  };

  const updateStatus = async (orderId, newStatus, refundReason = "") => {
    try {
      if (!/^[0-9a-fA-F]{24}$/.test(orderId)) {
        toast.error("Invalid order ID");
        return;
      }

      if (newStatus === "REFUND" && !refundReason.trim()) {
        toast.error("Refund reason is required");
        return;
      }
      const token = localStorage.getItem('adminToken');
      await API.put(
        `/orders/admin/${orderId}`,
        { status: newStatus, refundReason },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success("Status updated successfully");

      // ✅ Reload all orders after update
      setTimeout(() => {
      window.location.reload();
    }, 1000);

      // ✅ Reset refund reason input after update
      setRefundReasons((prev) => ({ ...prev, [orderId]: "" }));
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update status");
    }
  };

  const handleStatusChange = (orderId, newStatus) => {
    if (newStatus !== "REFUND") {
      updateStatus(orderId, newStatus);
    } else {
      // For REFUND, wait for refundReason input
      setRefundReasons((prev) => ({ ...prev, [orderId]: "" }));
    }
  };

  const handleRefundReasonChange = (orderId, value) => {
    setRefundReasons((prev) => ({ ...prev, [orderId]: value }));
  };

  const handleRefundReasonSubmit = (orderId) => {
    const refundReason = refundReasons[orderId] || "";
    updateStatus(orderId, "REFUND", refundReason);
  };

  if (loading) {
    return <div className="container mx-auto p-6">Loading...</div>;
  }

  if (!user || user.role !== "admin") {
    return (
      <div className="container mx-auto p-6 text-red-500">
        Admin access required
      </div>
    );
  }

   return (
    <div className="container mx-auto p-6">
      <h2 className="text-3xl font-bold text-gray-800 mb-6">All Orders</h2>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <input
          type="text"
          placeholder="Search by order ID"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border border-gray-300 p-3 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-green-400 placeholder-gray-400 bg-gray-50"
        />
        <select
          value={paymentMethod}
          onChange={(e) => setPaymentMethod(e.target.value)}
          className="border border-gray-300 p-3 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-green-400 bg-gray-50"
        >
          <option value="">All Payments</option>
          <option value="COD">COD</option>
          <option value="CARD">Card</option>
        </select>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="border border-gray-300 p-3 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-green-400 bg-gray-50"
        >
          <option value="">All Statuses</option>
          <option value="PENDING">Pending</option>
          <option value="DONE">Done</option>
          <option value="REFUND">Refund</option>
          <option value="REFUND REQUESTED">Refund Requested</option>
        </select>
      </div>

      {/* Orders Table */}
      <div className="overflow-x-auto shadow-lg rounded-lg border border-gray-200 bg-white">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              {["Order ID","User Email","Payment","Total","Status","Created","Actions"].map((title, idx) => (
                <th
                  key={idx}
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                >
                  {title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {orders.map((order, index) => {
              const isRefundEditing = refundReasons[order._id] !== undefined;
              const showRefundInput = isRefundEditing || order.status === "REFUND" || order.status === "REFUND REQUESTED";

              return (
                <tr
                  key={order._id}
                  className="hover:bg-gray-50 transition-colors"
                >
                  <td className="px-6 py-4 whitespace-nowrap text-gray-700">#{order?._id?.substring(0,8)}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-gray-700">{order?.userId?.email}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        order.paymentMethod === "COD" ? "bg-yellow-100 text-yellow-800" : "bg-blue-100 text-blue-800"
                      }`}
                    >
                      {order.paymentMethod}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-gray-700">${order?.total}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <select
                      value={isRefundEditing ? "REFUND" : order.status}
                      onChange={(e) => handleStatusChange(order._id, e.target.value)}
                      className={`border px-2 py-1 rounded text-xs font-medium focus:outline-none focus:ring-2 focus:ring-green-400 ${
                        order.status === "PENDING" ? "bg-yellow-50 text-yellow-800" :
                        order.status === "DONE" ? "bg-green-50 text-green-800" :
                        "bg-red-50 text-red-800"
                      }`}
                    >
                      <option value="PENDING">Pending</option>
                      <option value="DONE">Done</option>
                      <option value="REFUND">Refund</option>
                      <option value="REFUND REQUESTED">Refund Requested</option>
                    </select>
                    {showRefundInput && (
                      <div className="flex items-center mt-2 space-x-2">
                        <input
                          type="text"
                          placeholder="Refund reason"
                          value={refundReasons[order._id] || order.refundReason || ""}
                          onChange={(e) => handleRefundReasonChange(order._id, e.target.value)}
                          className="border p-2 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-red-400 flex-1"
                        />
                        <button
                          onClick={() => handleRefundReasonSubmit(order._id)}
                          className="bg-gray-800 hover:bg-gray-900 text-white px-3 py-1 rounded text-xs transition"
                          disabled={!(refundReasons[order._id] || order.refundReason)?.trim()}
                        >
                          Submit
                        </button>
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-gray-700">{new Date(order.createdAt).toLocaleDateString()}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button
                      onClick={() => setSelectedOrder(order)}
                      className="text-green-600 hover:text-green-800 underline text-sm transition"
                    >
                      View
                    </button>

                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {orders.length === 0 && (
        <p className="text-gray-600 text-center mt-6">No orders found.</p>
      )}

      {selectedOrder && (
  <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex justify-center items-center z-50">
    <div className="bg-white rounded-xl shadow-lg p-6 max-w-3xl w-full relative">
      <button
        onClick={() => setSelectedOrder(null)}
        className="absolute top-4 right-4 text-gray-500 hover:text-gray-800"
      >
        ✕
      </button>

      {/* Pass the selectedOrder as a prop */}
      <OrderDetails order={selectedOrder} />
    </div>
  </div>
)}

    </div>
  );
};

export default AdminOrders;