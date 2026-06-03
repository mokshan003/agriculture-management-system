import { useEffect, useState } from "react";
import API from "../services/api";
import { FaTrash, FaEye, FaCheckCircle, FaTimesCircle, FaImage } from "react-icons/fa";

const AdminComplaintTable = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchComplaints = async () => {
    try {
      const res = await API.get("/complaints");
      setComplaints(res.data);
    } catch (err) {
      console.error("Error fetching complaints:", err);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await API.put(`/complaints/${id}`, { status });
      fetchComplaints();
    } catch (err) {
      console.error("Error updating status:", err);
    }
  };

  const deleteComplaint = async (id) => {
    if (!window.confirm("Are you sure you want to delete this complaint?")) return;
    try {
      await API.delete(`/complaints/${id}`);
      fetchComplaints();
    } catch (err) {
      console.error("Error deleting complaint:", err);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  if (loading) return <div className="text-center mt-10">Loading complaints...</div>;

  return (
    <div className="p-6 bg-white rounded-2xl shadow-lg">
      <h2 className="text-2xl font-bold mb-4">Complaint Management</h2>
      <div className="overflow-x-auto">
        <table className="min-w-full border border-gray-200 text-sm">
          <thead className="bg-gray-100 text-gray-700">
            <tr>
              <th className="p-3 text-left">Name</th>
              <th className="p-3 text-left">Email</th>
              <th className="p-3 text-left">Category</th>
              <th className="p-3 text-left">Description</th>
              <th className="p-3 text-left">Image</th>
              <th className="p-3 text-left">Status</th>
              <th className="p-3 text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {complaints.map((c) => (
              <tr key={c._id} className="border-t hover:bg-gray-50">
                <td className="p-3">{c.name}</td>
                <td className="p-3">{c.mailId}</td>
                <td className="p-3">{c.category}</td>
                <td className="p-3">{c.description}</td>

                {/* Image Column */}
                <td className="p-3 text-center">
                  {c.fileUrl ? (
                    <a
                      href={"http://localhost:5000"+c.fileUrl}
                      target="_blank"
                      rel="noreferrer"
                      title="View image"
                    >
                      Click Me
                    </a>
                  ) : (
                    <div className="flex items-center justify-center text-gray-400">
                      <FaImage className="text-lg" />
                      <span className="ml-1 text-xs">No Image</span>
                    </div>
                  )}
                </td>

                <td className="p-3">
                  <span
                    className={`px-3 py-1 rounded-full text-xs ${
                      c.status === "Pending"
                        ? "bg-yellow-100 text-yellow-700"
                        : c.status === "Resolved"
                        ? "bg-green-100 text-green-700"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {c.status}
                  </span>
                </td>

                <td className="p-3 flex gap-3 justify-center">
                  <button
                    onClick={() => updateStatus(c._id, "Resolved")}
                    className="text-green-600 hover:text-green-800"
                    title="Mark as resolved"
                  >
                    <FaCheckCircle />
                  </button>
                  <button
                    onClick={() => updateStatus(c._id, "Rejected")}
                    className="text-red-600 hover:text-red-800"
                    title="Reject complaint"
                  >
                    <FaTimesCircle />
                  </button>
                  <a
                    href={c.fileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-blue-600 hover:text-blue-800"
                    title="View attachment"
                  >
                    <FaEye />
                  </a>
                  <button
                    onClick={() => deleteComplaint(c._id)}
                    className="text-gray-600 hover:text-black"
                    title="Delete complaint"
                  >
                    <FaTrash />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminComplaintTable;
