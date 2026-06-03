import { useState } from "react";
import API from "../services/api";
import { FaPaperPlane, FaUpload } from "react-icons/fa";

const UserComplaintForm = () => {
  const [formData, setFormData] = useState({
    name: "",
    mailId: "",
    phoneNumber: "",
    complaintType: "",
    complaintDescription: "",
    file: null,
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    setFormData((prev) => ({ ...prev, file: e.target.files[0] }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);

    const data = new FormData();
    for (const key in formData) {
      if (formData[key]) data.append(key, formData[key]);
    }

    try {
      await API.post("/complaints", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setSuccess(true);
      setFormData({
        name: "",
        mailId: "",
        phoneNumber: "",
        complaintType: "",
        complaintDescription: "",
        file: null,
      });
    } catch (err) {
      console.error("Error submitting complaint:", err);
      alert("Failed to submit complaint");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-white p-8 shadow-lg rounded-2xl">
      <h2 className="text-2xl font-bold mb-4 text-center">Submit a Complaint</h2>

      {success && (
        <div className="bg-green-100 text-green-700 p-3 rounded mb-4 text-center">
          Complaint submitted successfully!
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          name="name"
          placeholder="Your Name"
          value={formData.name}
          onChange={handleChange}
          className="w-full border p-2 rounded"
          required
        />
        <input
          type="email"
          name="mailId"
          placeholder="Email Address"
          value={formData.mailId}
          onChange={handleChange}
          className="w-full border p-2 rounded"
          required
        />
        <input
          type="text"
          name="phoneNumber"
          placeholder="Phone Number"
          value={formData.phoneNumber}
          onChange={handleChange}
          className="w-full border p-2 rounded"
          required
        />
        <select
          name="complaintType"
          value={formData.complaintType}
          onChange={handleChange}
          className="w-full border p-2 rounded"
          required
        >
          <option value="">Select Complaint Type</option>
          <option value="Delivery">Delivery Issue</option>
          <option value="Product">Product Problem</option>
          <option value="Payment">Payment Issue</option>
          <option value="Other">Other</option>
        </select>
        <textarea
          name="complaintDescription"
          placeholder="Describe your complaint..."
          value={formData.complaintDescription}
          onChange={handleChange}
          className="w-full border p-2 rounded"
          rows="4"
          required
        ></textarea>

        <div className="flex items-center space-x-3">
          <label className="flex items-center space-x-2 cursor-pointer">
            <FaUpload />
            <span>Attach a file (optional)</span>
            <input
              type="file"
              name="file"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="bg-green-600 text-white px-5 py-2 rounded hover:bg-green-700 flex items-center justify-center gap-2"
        >
          {loading ? "Submitting..." : <>Submit <FaPaperPlane /></>}
        </button>
      </form>
    </div>
  );
};

export default UserComplaintForm;
