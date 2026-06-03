// import React, { useEffect, useState } from 'react';
// import axios from 'axios';
// import { FaTrash, FaEdit } from 'react-icons/fa'; // Import trash can and edit icons

// const ManageFeedback = () => {
//   const [feedbacks, setFeedbacks] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState('');
//   const [replies, setReplies] = useState({}); // Store replies for each feedback
//   const [editingReply, setEditingReply] = useState({}); // Store which reply is being edited

//   useEffect(() => {
//     const fetchFeedbacks = async () => {
//       try {
//         const response = await axios.get('http://localhost:5000/api/feedback');
//         setFeedbacks(response.data);
//         setLoading(false);
//       } catch (err) {
//         console.error('Error fetching feedbacks:', err);
//         setError('Failed to load feedbacks.');
//         setLoading(false);
//       }
//     };

//     fetchFeedbacks();
//   }, []);

//   const handleReplyChange = (feedbackId, value) => {
//     setReplies((prev) => ({
//       ...prev,
//       [feedbackId]: value,
//     }));
//   };

//   const handleReplySubmit = async (feedbackId) => {
//     const replyContent = replies[feedbackId];

//     try {
//       await axios.post(`http://localhost:5000/api/feedback/${feedbackId}/reply`, {
//         adminReply: replyContent,
//       });

//       setReplies((prev) => ({
//         ...prev,
//         [feedbackId]: '',
//       }));

//       const response = await axios.get('http://localhost:5000/api/feedback');
//       setFeedbacks(response.data);
//     } catch (error) {
//       console.error("Error submitting reply:", error);
//     }
//   };

//   const handleFeedbackDelete = async (feedbackId) => {
//     try {
//       await axios.delete(`http://localhost:5000/api/feedback/${feedbackId}`);
//       setFeedbacks((prevFeedbacks) => prevFeedbacks.filter((feedback) => feedback._id !== feedbackId));
//     } catch (error) {
//       console.error("Error deleting feedback:", error);
//     }
//   };

//   const handleReplyDelete = async (feedbackId, replyIndex) => {
//     try {
//       await axios.delete(`http://localhost:5000/api/feedback/${feedbackId}/reply/${replyIndex}`);
//       const response = await axios.get('http://localhost:5000/api/feedback');
//       setFeedbacks(response.data);
//     } catch (error) {
//       console.error("Error deleting reply:", error);
//     }
//   };

//   const handleEditClick = (feedbackId, replyIndex) => {
//     const replyToEdit = feedbacks.find(feedback => feedback._id === feedbackId)?.replies[replyIndex]?.adminReply;
//     setEditingReply({ feedbackId, replyIndex, value: replyToEdit });
//   };

//   const handleEditSubmit = async () => {
//     const { feedbackId, replyIndex, value } = editingReply;

//     try {
//       await axios.put(`http://localhost:5000/api/feedback/${feedbackId}/reply/${replyIndex}`, {
//         adminReply: value,
//       });

//       setEditingReply({});
//       const response = await axios.get('http://localhost:5000/api/feedback');
//       setFeedbacks(response.data);
//     } catch (error) {
//       console.error("Error updating reply:", error);
//     }
//   };

//   if (loading) return <p>Loading feedbacks...</p>;
//   if (error) return <p>{error}</p>;

//   return (
//     <div className="container mx-auto p-6">
//       <h1 className="text-2xl font-bold mb-4">Manage Feedbacks</h1>
//       {feedbacks.length === 0 ? (
//         <p>No feedbacks available.</p>
//       ) : (
//         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
//           {feedbacks.map((feedback) => (
//             <div key={feedback._id} className="bg-white p-4 rounded-lg shadow-md">
//               <h2 className="font-semibold text-lg">{feedback.name}</h2>
//               <p className="mt-2">{feedback.message}</p>

//               {feedback.replies.map((reply, index) => (
//                 <div key={index} className="border-t mt-2 pt-2 text-gray-700">
//                   <strong>Admin Reply:</strong> {editingReply.feedbackId === feedback._id && editingReply.replyIndex === index ? (
//                     <textarea
//                       className="border p-1 rounded w-full min-h-[80px]"
//                       value={editingReply.value}
//                       onChange={(e) => setEditingReply({ ...editingReply, value: e.target.value })}
//                     />
//                   ) : (
//                     reply.adminReply
//                   )}
//                   <button
//                     className="text-blue-500 ml-2 hover:text-blue-700"
//                     onClick={() => handleEditClick(feedback._id, index)}
//                   >
//                     <FaEdit />
//                   </button>
//                   <button
//                     className="text-red-500 ml-2 hover:text-red-700"
//                     onClick={() => handleReplyDelete(feedback._id, index)}
//                   >
//                     <FaTrash />
//                   </button>
//                 </div>
//               ))}

//               <div className="mt-4">
//                 <textarea
//                   className="w-full p-2 border rounded"
//                   rows="2"
//                   placeholder="Write your reply..."
//                   value={replies[feedback._id] || ''}
//                   onChange={(e) => handleReplyChange(feedback._id, e.target.value)}
//                 />
//                 <div className="flex space-x-2">
//                   <button
//                     className="bg-[#B399DD] text-white py-1 px-3 mt-2 rounded hover:bg-purple-600"
//                     onClick={() => handleReplySubmit(feedback._id)}
//                   >
//                     Post Reply
//                   </button>
//                   <button
//                     className="bg-red-500 text-white py-1 px-3 mt-2 rounded hover:bg-red-700"
//                     onClick={() => handleFeedbackDelete(feedback._id)}
//                   >
//                     Delete Feedback
//                   </button>
//                   {editingReply.feedbackId === feedback._id && (
//                     <button
//                       className="bg-blue-500 text-white py-1 px-3 mt-2 rounded hover:bg-blue-700"
//                       onClick={handleEditSubmit}
//                     >
//                       Submit Edit
//                     </button>
//                   )}
//                 </div>
//               </div>
//             </div>
//           ))}
//         </div>
//       )}
//     </div>
//   );
// };

// export default ManageFeedback;
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { FaTrash, FaEdit, FaReply, FaUser, FaEnvelope, FaHeart, FaComments } from 'react-icons/fa';

const ManageFeedback = () => {
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [replies, setReplies] = useState({});
  const [editingReply, setEditingReply] = useState({});
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    const fetchFeedbacks = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/feedback');
        setFeedbacks(response.data);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching feedbacks:', err);
        setError('Failed to load feedbacks.');
        setLoading(false);
      }
    };

    fetchFeedbacks();
  }, []);

  const handleReplyChange = (feedbackId, value) => {
    setReplies((prev) => ({
      ...prev,
      [feedbackId]: value,
    }));
  };

  const handleReplySubmit = async (feedbackId) => {
    const replyContent = replies[feedbackId];
    if (!replyContent?.trim()) {
      alert('Please enter a reply before submitting.');
      return;
    }

    try {
      await axios.post(`http://localhost:5000/api/feedback/${feedbackId}/reply`, {
        adminReply: replyContent,
      });

      setReplies((prev) => ({
        ...prev,
        [feedbackId]: '',
      }));

      const response = await axios.get('http://localhost:5000/api/feedback');
      setFeedbacks(response.data);
    } catch (error) {
      console.error("Error submitting reply:", error);
      alert('Error submitting reply. Please try again.');
    }
  };

  const handleFeedbackDelete = async (feedbackId) => {
    if (window.confirm('Are you sure you want to delete this feedback? This action cannot be undone.')) {
      try {
        await axios.delete(`http://localhost:5000/api/feedback/${feedbackId}`);
        setFeedbacks((prevFeedbacks) => prevFeedbacks.filter((feedback) => feedback._id !== feedbackId));
      } catch (error) {
        console.error("Error deleting feedback:", error);
        alert('Error deleting feedback. Please try again.');
      }
    }
  };

  const handleReplyDelete = async (feedbackId, replyIndex) => {
    if (window.confirm('Are you sure you want to delete this reply?')) {
      try {
        await axios.delete(`http://localhost:5000/api/feedback/${feedbackId}/reply/${replyIndex}`);
        const response = await axios.get('http://localhost:5000/api/feedback');
        setFeedbacks(response.data);
      } catch (error) {
        console.error("Error deleting reply:", error);
        alert('Error deleting reply. Please try again.');
      }
    }
  };

  const handleEditClick = (feedbackId, replyIndex) => {
    const replyToEdit = feedbacks.find(feedback => feedback._id === feedbackId)?.replies[replyIndex]?.adminReply;
    setEditingReply({ feedbackId, replyIndex, value: replyToEdit });
  };

  const handleEditSubmit = async () => {
    const { feedbackId, replyIndex, value } = editingReply;
    if (!value?.trim()) {
      alert('Reply cannot be empty.');
      return;
    }

    try {
      await axios.put(`http://localhost:5000/api/feedback/${feedbackId}/reply/${replyIndex}`, {
        adminReply: value,
      });

      setEditingReply({});
      const response = await axios.get('http://localhost:5000/api/feedback');
      setFeedbacks(response.data);
    } catch (error) {
      console.error("Error updating reply:", error);
      alert('Error updating reply. Please try again.');
    }
  };

  const cancelEdit = () => {
    setEditingReply({});
  };

  // Filter feedbacks based on active tab
  const filteredFeedbacks = feedbacks.filter(feedback => {
    switch (activeTab) {
      case 'replied':
        return feedback.replies.length > 0;
      case 'pending':
        return feedback.replies.length === 0;
      default:
        return true;
    }
  });

  // Stats calculation
  const stats = {
    total: feedbacks.length,
    replied: feedbacks.filter(f => f.replies.length > 0).length,
    pending: feedbacks.filter(f => f.replies.length === 0).length,
    totalLikes: feedbacks.reduce((acc, curr) => acc + (curr.likes || 0), 0)
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-white to-green-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg">Loading feedbacks...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-white to-green-50 flex items-center justify-center">
        <div className="bg-white p-8 rounded-2xl shadow-lg border border-red-200 max-w-md text-center">
          <div className="text-red-500 text-4xl mb-4">⚠️</div>
          <h2 className="text-xl font-bold text-red-600 mb-2">Error Loading Feedbacks</h2>
          <p className="text-gray-600">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-white to-green-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-8 border border-green-100">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 mb-2">Manage Feedbacks</h1>
              <p className="text-gray-600">Review and respond to customer feedback</p>
            </div>
            <div className="bg-green-100 text-green-800 px-4 py-2 rounded-full font-semibold">
              {stats.total} Total
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-green-50 p-4 rounded-xl border border-green-200">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold text-green-700">{stats.total}</div>
                  <div className="text-green-600 text-sm">Total</div>
                </div>
                <FaComments className="text-green-500 text-xl" />
              </div>
            </div>
            <div className="bg-blue-50 p-4 rounded-xl border border-blue-200">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold text-blue-700">{stats.replied}</div>
                  <div className="text-blue-600 text-sm">Replied</div>
                </div>
                <FaReply className="text-blue-500 text-xl" />
              </div>
            </div>
            <div className="bg-orange-50 p-4 rounded-xl border border-orange-200">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold text-orange-700">{stats.pending}</div>
                  <div className="text-orange-600 text-sm">Pending</div>
                </div>
                <FaEdit className="text-orange-500 text-xl" />
              </div>
            </div>
            <div className="bg-purple-50 p-4 rounded-xl border border-purple-200">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-2xl font-bold text-purple-700">{stats.totalLikes}</div>
                  <div className="text-purple-600 text-sm">Likes</div>
                </div>
                <FaHeart className="text-purple-500 text-xl" />
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex space-x-2">
            {[
              { key: 'all', label: 'All Feedbacks', count: stats.total },
              { key: 'pending', label: 'Pending Reply', count: stats.pending },
              { key: 'replied', label: 'Replied', count: stats.replied }
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center space-x-2 px-6 py-3 rounded-xl font-semibold transition-all duration-200 ${
                  activeTab === tab.key
                    ? 'bg-green-600 text-white shadow-lg'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <span>{tab.label}</span>
                <span className={`px-2 py-1 rounded-full text-xs ${
                  activeTab === tab.key ? 'bg-green-500' : 'bg-gray-300'
                }`}>
                  {tab.count}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Feedbacks Grid */}
        {filteredFeedbacks.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-lg p-12 text-center border border-green-100">
            <div className="text-6xl mb-4">📝</div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No feedbacks found</h3>
            <p className="text-gray-500">
              {activeTab === 'pending' 
                ? 'All feedbacks have been replied to!'
                : activeTab === 'replied'
                ? 'No replied feedbacks found'
                : 'No feedbacks available yet'
              }
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredFeedbacks.map((feedback) => (
              <div 
                key={feedback._id} 
                className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border border-green-100 overflow-hidden"
              >
                {/* Feedback Header */}
                <div className="bg-gradient-to-r from-green-600 to-green-500 p-4 text-white">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-green-700 rounded-full flex items-center justify-center">
                        <FaUser className="text-white text-sm" />
                      </div>
                      <div>
                        <h3 className="font-semibold">{feedback.name}</h3>
                        <p className="text-green-100 text-sm truncate max-w-[150px]">{feedback.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-1 text-green-100">
                      <FaHeart className="text-sm" />
                      <span className="text-sm">{feedback.likes || 0}</span>
                    </div>
                  </div>
                  {feedback.replies.length === 0 && (
                    <div className="bg-yellow-500 text-white text-xs px-2 py-1 rounded-full inline-block">
                      Needs Reply
                    </div>
                  )}
                </div>

                {/* Feedback Content */}
                <div className="p-6">
                  <div className="mb-4">
                    <p className="text-gray-700 leading-relaxed">{feedback.message}</p>
                  </div>

                  {/* Existing Replies */}
                  {feedback.replies.map((reply, index) => (
                    <div key={index} className="mb-4 p-4 bg-green-50 rounded-lg border border-green-200">
                      <div className="flex justify-between items-start mb-2">
                        <span className="font-semibold text-green-800 text-sm flex items-center">
                          <FaReply className="mr-2 text-green-600" />
                          Admin Reply:
                        </span>
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleEditClick(feedback._id, index)}
                            className="text-green-600 hover:text-green-800 transition-colors p-1 rounded"
                            title="Edit reply"
                          >
                            <FaEdit size={14} />
                          </button>
                          <button
                            onClick={() => handleReplyDelete(feedback._id, index)}
                            className="text-red-500 hover:text-red-700 transition-colors p-1 rounded"
                            title="Delete reply"
                          >
                            <FaTrash size={14} />
                          </button>
                        </div>
                      </div>
                      {editingReply.feedbackId === feedback._id && editingReply.replyIndex === index ? (
                        <div className="space-y-2">
                          <textarea
                            className="w-full p-3 border border-green-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
                            rows="3"
                            value={editingReply.value}
                            onChange={(e) => setEditingReply({ ...editingReply, value: e.target.value })}
                          />
                          <div className="flex space-x-2">
                            <button
                              onClick={handleEditSubmit}
                              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex-1"
                            >
                              Save Changes
                            </button>
                            <button
                              onClick={cancelEdit}
                              className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-colors flex-1"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <p className="text-green-700 text-sm leading-relaxed">{reply.adminReply}</p>
                      )}
                    </div>
                  ))}

                  {/* Reply Input */}
                  <div className="mt-4">
                    <textarea
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200"
                      rows="3"
                      placeholder="Write your response here..."
                      value={replies[feedback._id] || ''}
                      onChange={(e) => handleReplyChange(feedback._id, e.target.value)}
                    />
                    <div className="flex space-x-2 mt-3">
                      <button
                        onClick={() => handleReplySubmit(feedback._id)}
                        className="bg-green-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-700 transition-all duration-200 flex items-center space-x-2 flex-1 justify-center"
                      >
                        <FaReply size={14} />
                        <span>Post Reply</span>
                      </button>
                      <button
                        onClick={() => handleFeedbackDelete(feedback._id)}
                        className="bg-red-500 text-white px-4 py-2 rounded-lg font-semibold hover:bg-red-600 transition-all duration-200 flex items-center space-x-2"
                        title="Delete feedback"
                      >
                        <FaTrash size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageFeedback;