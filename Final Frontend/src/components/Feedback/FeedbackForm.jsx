// import React, { useState, useEffect, useContext } from 'react';
// import axios from 'axios'; 
// import Swal from 'sweetalert2';
// import { AuthContext } from '../../context/authContext'; // Adjust this path based on where you store the context

// const FeedbackForm = () => {
//   const { user } = useContext(AuthContext); // Access the user data from the context
//   const [formData, setFormData] = useState({
//     name: user?.name || '',  // Autofill Name
//     email: user?.email || '', // Autofill Email
//     message: ''
//   });

//   const [errors, setErrors] = useState({});
//   const [submitError, setSubmitError] = useState('');
//   const [originalData, setOriginalData] = useState({}); // Store the original user data

//   // Autofill form with user data from Profile.jsx
//   useEffect(() => {
//     if (user) {
//       setFormData({
//         name: user.name || '',
//         email: user.email || '',
//         message: ''
//       });
//       setOriginalData({
//         name: user.name || '',
//         email: user.email || ''
//       });
//     }
//   }, [user]);

//   const handleInputChange = (e) => {
//     const { name, value } = e.target;
//     setFormData({ ...formData, [name]: value });
//   };

//   const validateForm = () => {
//     const errors = {};

//     if (!formData.name.trim()) {
//       errors.name = 'Name is required';
//     } else if (!/^[a-zA-Z\s]+$/.test(formData.name)) {
//       errors.name = 'Name should contain only letters';
//     } else if (formData.name !== originalData.name) {
//       errors.name = 'Enter a valid user name';
//     }

//     if (!formData.email) {
//       errors.email = 'Email is required';
//     } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
//       errors.email = 'Email address is invalid';
//     } else if (formData.email !== originalData.email) {
//       errors.email = 'Enter a valid email address';
//     }

//     if (!formData.message) {
//       errors.message = 'Message is required';
//     }

//     return errors;
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     const validationErrors = validateForm();
//     setErrors(validationErrors);

//     if (Object.keys(validationErrors).length > 0) {
//       Swal.fire({
//         icon: 'error',
//         title: 'Validation Error',
//         text: 'Please fix the validation errors.',
//         showConfirmButton: true
//       });
//       return;
//     }

//     try {
//       const response = await axios.post('http://localhost:5000/api/feedback', formData);
//       if (response.status === 200) {
//         Swal.fire({
//           icon: 'success',
//           title: 'Thank you!',
//           text: 'Your feedback has been submitted successfully!',
//           showConfirmButton: false,
//           timer: 1500
//         });

//         setFormData({
//           name: user?.name || '', // Reset with autofilled data
//           email: user?.email || '', // Reset with autofilled data
//           message: ''
//         });
//       }
//     } catch (error) {
//       console.error("Error submitting feedback:", error);
//       Swal.fire({
//         icon: 'error',
//         title: 'Error',
//         text: 'There was an issue submitting your feedback. Please try again.',
//         showConfirmButton: true
//       });
//       setSubmitError('There was an issue submitting your feedback. Please try again.');
//     }
//   };

//   return (
//     <div className="flex flex-col min-h-screen bg-gradient-to-r from-white to-white">
//       <div className="flex-grow flex items-center justify-center pb-10">
//         <div className="bg-white p-10 rounded-lg shadow-lg w-full max-w-md">
//           <h2 className="text-2xl font-bold text-[#B399DD] mb-6 text-center">Customer Feedback</h2>

//           <form onSubmit={handleSubmit}>
//             {submitError && <div className="text-red-500 text-sm mb-4">{submitError}</div>}

//             {/* Name Input */}
//             <div className="mb-4">
//               <label htmlFor="name" className="block text-sm font-medium text-gray-700">Name</label>
//               <input
//                 type="text"
//                 id="name"
//                 name="name"
//                 className="mt-1 p-2 w-full border rounded-lg"
//                 value={formData.name}
//                 onChange={handleInputChange}
//               />
//               {errors.name && <span className="text-red-500 text-sm">{errors.name}</span>}
//             </div>

//             {/* Email Input */}
//             <div className="mb-4">
//               <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email</label>
//               <input
//                 type="email"
//                 id="email"
//                 name="email"
//                 className="mt-1 p-2 w-full border rounded-lg"
//                 value={formData.email}
//                 onChange={handleInputChange}
//               />
//               {errors.email && <span className="text-red-500 text-sm">{errors.email}</span>}
//             </div>

//             {/* Feedback Message Input */}
//             <div className="mb-4">
//               <label htmlFor="message" className="block text-sm font-medium text-gray-700">Feedback Message</label>
//               <textarea
//                 id="message"
//                 name="message"
//                 rows="4"
//                 className="mt-1 p-2 w-full border rounded-lg"
//                 value={formData.message}
//                 onChange={handleInputChange}
//               />
//               {errors.message && <span className="text-red-500 text-sm">{errors.message}</span>}
//             </div>

//             {/* Submit Button */}
//             <button
//               type="submit"
//               className="w-full bg-[#B399DD] text-white py-2 rounded-lg hover:bg-[#B399DD] transition-transform transform hover:scale-105"
//             >
//               Submit Feedback
//             </button>
//           </form>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default FeedbackForm;
import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios'; 
import Swal from 'sweetalert2';
import { AuthContext } from '../../context/authContext';

const FeedbackForm = () => {
let user = localStorage.getItem('buyerData');

if (user) {
  user = JSON.parse(user); // convert string → object
} else {
  console.error("No buyerData found in localStorage");
}


  const [formData, setFormData] = useState({
    name: '',
    email:  '',
    message: ''
  });

  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [originalData, setOriginalData] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

useEffect(() => {
    if (user) {
      const data = {
        name: user.name || '',
        email: user.email || '',
        message: ''
      };
      setFormData(data);
      setOriginalData(data);
    }
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors({ ...errors, [name]: '' });
    }
  };

  const validateForm = () => {
    const errors = {};

    if (!formData.name.trim()) {
      errors.name = 'Name is required';
    } else if (!/^[a-zA-Z\s]+$/.test(formData.name)) {
      errors.name = 'Name should contain only letters';
    } 
    if (!formData.email) {
      errors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = 'Email address is invalid';
    } 

    if (!formData.message) {
      errors.message = 'Message is required';
    } else if (formData.message.length < 10) {
      errors.message = 'Message should be at least 10 characters long';
    }

    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateForm();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      Swal.fire({
        icon: 'error',
        title: 'Validation Error',
        text: 'Please fix the validation errors.',
        showConfirmButton: true,
        background: '#ffffff',
        color: '#2d5016'
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await axios.post('http://localhost:5000/api/feedback', formData);
      if (response.status === 200) {
        Swal.fire({
          icon: 'success',
          title: 'Thank you!',
          text: 'Your feedback has been submitted successfully!',
          showConfirmButton: false,
          timer: 1500,
          background: '#ffffff',
          color: '#2d5016'
        });

        setFormData({
          name: user?.name || '',
          email: user?.email || '',
          message: ''
        });
      }
    } catch (error) {
      console.error("Error submitting feedback:", error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'There was an issue submitting your feedback. Please try again.',
        showConfirmButton: true,
        background: '#ffffff',
        color: '#2d5016'
      });
      setSubmitError('There was an issue submitting your feedback. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-green-100">
          {/* Header */}
          <div className="bg-gradient-to-r from-green-600 to-green-500 p-6 text-white">
            <h2 className="text-3xl font-bold text-center">Share Your Feedback</h2>
            <p className="text-center text-green-100 mt-2">
              We value your opinion and would love to hear from you
            </p>
          </div>

          {/* Form */}
          <div className="p-8">
            <form onSubmit={handleSubmit}>
              {submitError && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
                  {submitError}
                </div>
              )}

              {/* Name Input */}
              <div className="mb-6">
                <label htmlFor="name" className="block text-sm font-semibold text-gray-700 mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                 
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 ${
                    errors.name ? 'border-red-500' : 'border-gray-300'
                  }`}
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Enter your full name"
                />
                {errors.name && (
                  <span className="text-red-500 text-sm mt-1 flex items-center">
                    <span className="w-2 h-2 bg-red-500 rounded-full mr-2"></span>
                    {errors.name}
                  </span>
                )}
              </div>

              {/* Email Input */}
              <div className="mb-6">
                <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                 
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 ${
                    errors.email ? 'border-red-500' : 'border-gray-300'
                  }`}
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="Enter your email address"
                />
                {errors.email && (
                  <span className="text-red-500 text-sm mt-1 flex items-center">
                    <span className="w-2 h-2 bg-red-500 rounded-full mr-2"></span>
                    {errors.email}
                  </span>
                )}
              </div>

              {/* Feedback Message Input */}
              <div className="mb-6">
                <label htmlFor="message" className="block text-sm font-semibold text-gray-700 mb-2">
                  Your Feedback
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows="5"
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 ${
                    errors.message ? 'border-red-500' : 'border-gray-300'
                  }`}
                  value={formData.message}
                  onChange={handleInputChange}
                  placeholder="Share your thoughts, suggestions, or experiences..."
                />
                {errors.message && (
                  <span className="text-red-500 text-sm mt-1 flex items-center">
                    <span className="w-2 h-2 bg-red-500 rounded-full mr-2"></span>
                    {errors.message}
                  </span>
                )}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-gradient-to-r from-green-600 to-green-500 text-white py-4 rounded-lg font-semibold hover:from-green-700 hover:to-green-600 transition-all duration-200 transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
              >
                {isSubmitting ? (
                  <span className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Submitting...
                  </span>
                ) : (
                  'Submit Feedback'
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FeedbackForm;