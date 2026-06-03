// import React, { useEffect, useState } from 'react';
// import axios from 'axios';
// import { FaHeart } from 'react-icons/fa';

// const FeedbackSection = () => {
//   const [feedbacks, setFeedbacks] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState('');

//   // Fetch feedbacks from the backend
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

//   // Handle the like button click (toggles like/unlike)
//   const handleLike = async (id) => {
//     const likedFeedbacks = getLikedFeedbacks();
//     const hasLiked = likedFeedbacks.includes(id); // Check if feedback is already liked
    
//     try {
//       await axios.patch(`http://localhost:5000/api/feedback/${id}/like`, {
//         action: hasLiked ? 'unlike' : 'like', // Send 'like' or 'unlike' to backend
//       });
  
//       // Toggle the like status locally
//       setFeedbacks((prevFeedbacks) =>
//         prevFeedbacks.map((feedback) =>
//           feedback._id === id
//             ? {
//                 ...feedback,
//                 likes: hasLiked ? feedback.likes - 1 : feedback.likes + 1, // Increase or decrease like count
//                 likedByUser: !hasLiked, // Toggle liked state
//               }
//             : feedback
//         )
//       );
  
//       // Update local storage
//       updateLikedFeedbacks(id, !hasLiked);
//     } catch (error) {
//       console.error("Error toggling like:", error);
//     }
//   };
  
//   const getLikedFeedbacks = () => {
//     const likedFeedbacks = localStorage.getItem('likedFeedbacks');
//     return likedFeedbacks ? JSON.parse(likedFeedbacks) : [];
//   };
  
//   const updateLikedFeedbacks = (id, liked) => {
//     const likedFeedbacks = getLikedFeedbacks();
  
//     if (liked) {
//       // Add feedback ID to liked list
//       localStorage.setItem('likedFeedbacks', JSON.stringify([...likedFeedbacks, id]));
//     } else {
//       // Remove feedback ID from liked list
//       const updatedLikes = likedFeedbacks.filter(feedbackId => feedbackId !== id);
//       localStorage.setItem('likedFeedbacks', JSON.stringify(updatedLikes));
//     }
//   };

//   if (loading) return <p>Loading feedbacks...</p>;
//   if (error) return <p>{error}</p>;

//   return (
//     <div className="container mx-auto p-6">
//       <span class="text-[#B399DD] mb-2 block text-lg font-semibold text-center">
//                   Wanna know why we stand out ?
//                 </span>
//       <h2 className="text-dark mb-4 text-3xl font-bold sm:text-4xl md:text-[30px] text-center"> Check out these User Feedbacks</h2>
//       {feedbacks.length === 0 ? (
//         <p>No feedbacks available.</p>
//       ) : (
//         <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
//           {feedbacks.map((feedback) => (
//             <div 
//               key={feedback._id} 
//               className="border rounded-lg p-4 shadow-md flex flex-col justify-between"
//               style={{ height: '250px', display: 'flex' }} // Square box style
//             >
//               <div className="flex justify-between items-start">
//                 <div>
//                   <p className="font-semibold">{feedback.name}</p>
//                   <p>{feedback.message}</p>
//                 </div>
//                 <div className="flex items-center">
//                   <FaHeart
//                     className={`cursor-pointer ${feedback.likedByUser ? 'text-red-500' : 'text-gray-400'}`}
//                     onClick={() => handleLike(feedback._id)} // Toggle like/unlike
//                   />
//                   {/* Like count hidden */}
//                   { <span className="ml-2">{feedback.likes || 0}</span> }
//                 </div>
//               </div>

//               {/* Render replies if any */}
//               {feedback.replies.length > 0 && (
//                 <div className="mt-2 border-t pt-2">
//                 <h3 className="font-semibold" style={{ color: '#B399DD' }}>ReachMe Travels Replied :</h3>
//                 {feedback.replies.map((reply, index) => (
//                   <p key={index} className="ml-8">{reply.adminReply}</p>
//                 ))}
//               </div>
              
//               )}
//             </div>
//           ))}
//         </div>
//       )}
//     </div>
//   );
// };

// export default FeedbackSection;


import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { FaHeart, FaStar, FaQuoteLeft } from 'react-icons/fa';

const FeedbackSection = () => {
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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

  const handleLike = async (id) => {
    const likedFeedbacks = getLikedFeedbacks();
    const hasLiked = likedFeedbacks.includes(id);
    
    try {
      await axios.patch(`http://localhost:5000/api/feedback/${id}/like`, {
        action: hasLiked ? 'unlike' : 'like',
      });

      setFeedbacks((prevFeedbacks) =>
        prevFeedbacks.map((feedback) =>
          feedback._id === id
            ? {
                ...feedback,
                likes: hasLiked ? feedback.likes - 1 : feedback.likes + 1,
                likedByUser: !hasLiked,
              }
            : feedback
        )
      );

      updateLikedFeedbacks(id, !hasLiked);
    } catch (error) {
      console.error("Error toggling like:", error);
    }
  };

  const getLikedFeedbacks = () => {
    const likedFeedbacks = localStorage.getItem('likedFeedbacks');
    return likedFeedbacks ? JSON.parse(likedFeedbacks) : [];
  };

  const updateLikedFeedbacks = (id, liked) => {
    const likedFeedbacks = getLikedFeedbacks();
    if (liked) {
      localStorage.setItem('likedFeedbacks', JSON.stringify([...likedFeedbacks, id]));
    } else {
      const updatedLikes = likedFeedbacks.filter(feedbackId => feedbackId !== id);
      localStorage.setItem('likedFeedbacks', JSON.stringify(updatedLikes));
    }
  };

  if (loading) return (
    <div className="flex justify-center items-center py-20">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
    </div>
  );
  
  if (error) return (
    <div className="text-center py-20 text-red-600 bg-red-50 mx-4 rounded-lg">
      {error}
    </div>
  );

  return (
    <div className="bg-gradient-to-b from-white to-green-50 py-16 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16">
          <span className="text-green-600 mb-4 block text-lg font-semibold uppercase tracking-wide">
            Why We Stand Out
          </span>
          <h2 className="text-4xl md:text-5xl font-bold text-gray-800 mb-6">
            What Our Customers Harvest with US
          </h2>
          <p className="text-gray-600 text-lg max-w-2xl mx-auto">
            Discover why farmers and agri-connect trust us with their harvest
          </p>
        </div>

        {feedbacks.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl shadow-sm border border-green-100">
            <p className="text-gray-500 text-lg">No feedbacks available yet.</p>
          </div>
        ) : (
          <div style={{display: 'grid', gridTemplateColumns: 'auto auto auto auto'}} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {feedbacks.map((feedback) => (
              <div 
                key={feedback._id} 
                className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border border-green-100 overflow-hidden group"
              >
                <div className="p-6 flex flex-col h-full">
                  {/* Quote Icon */}
                  <div className="mb-4">
                    <FaQuoteLeft className="text-green-500 text-2xl opacity-50" />
                  </div>

                  {/* Feedback Message */}
                  <div className="flex-grow mb-6">
                    <p className="text-gray-700 leading-relaxed line-clamp-4">
                      {feedback.message}
                    </p>
                  </div>

                  {/* User Info and Like */}
                  <div className="flex justify-between items-center pt-4 border-t border-green-50">
                    <div>
                      <p className="font-semibold text-gray-800">{feedback.name}</p>
                      <p className="text-sm text-gray-500">{feedback.email}</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleLike(feedback._id)}
                        className={`p-2 rounded-full transition-all duration-200 ${
                          feedback.likedByUser 
                            ? 'bg-red-50 text-red-500' 
                            : 'bg-gray-100 text-gray-400 hover:bg-red-50 hover:text-red-400'
                        }`}
                      >
                        <FaHeart className="text-sm" />
                      </button>
                      <span className="text-sm text-gray-500 min-w-[20px] text-center">
                        {feedback.likes || 0}
                      </span>
                    </div>
                  </div>

                  {/* Replies */}
                  {feedback.replies.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-green-50">
                      <div className="bg-green-50 rounded-lg p-4">
                        <h3 className="font-semibold text-green-800 text-sm mb-2 flex items-center">
                          <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                          ReachMe Customers Response:
                        </h3>
                        {feedback.replies.map((reply, index) => (
                          <p key={index} className="text-green-700 text-sm leading-relaxed">
                            {reply.adminReply}
                          </p>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Stats Section */}
        <div style={{display: 'grid', gridTemplateColumns: 'auto auto auto'}} className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-green-100">
            <div className="text-3xl font-bold text-green-600 mb-2">{feedbacks.length}+</div>
            <div className="text-gray-600">Happy Customers</div>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-green-100">
            <div className="text-3xl font-bold text-green-600 mb-2">
              {feedbacks.reduce((acc, curr) => acc + (curr.likes || 0), 0)}+
            </div>
            <div className="text-gray-600">Total Likes</div>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-green-100">
            <div className="text-3xl font-bold text-green-600 mb-2">
              {feedbacks.reduce((acc, curr) => acc + curr.replies.length, 0)}+
            </div>
            <div className="text-gray-600">Responses Given</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FeedbackSection;