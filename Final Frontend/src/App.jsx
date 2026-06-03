// import { Routes, Route } from 'react-router-dom';
// import Navbar from './components/Navbar';
// import Home from './pages/Home';
// import Login from './pages/Login';
// import Register from './pages/Register';
// import CartPage from './pages/CartPage';
// import Success from './pages/Success';
// import Cancel from './pages/Cancel';
import Report from './components/Reports';
// import OrderDetails from './components/OrderDetails';
// import { useSelector, useDispatch } from 'react-redux';
// import { Navigate } from 'react-router-dom';
// import { ToastContainer } from 'react-toastify';
// import 'react-toastify/dist/ReactToastify.css';
// import { useEffect } from 'react';
// import { checkAuth } from './features/authSlice';
// import Feedback from './pages/Feedback';
// import FeedbackForm from './components/Feedback/FeedbackForm';
// import FeedbackSection from './components/Feedback/FeedbackSection';
// import ManageFeedback from './components/Feedback/ManageFeedback';
// import Product from './pages/Product/Product';
// import ProductManagmentApp from './components/ProductManagement/ProductManagmentApp';
// import ProductDetails from './components/ProductManagement/ProductDetails';
// import Index from './pages/Index';


// const PrivateRoute = ({ children }) => {
//   const { token, user, status } = useSelector((state) => state.auth);
//   console.log('PrivateRoute user:', user, 'status:', status);
//   if (status === 'loading') {
//     return <div className="flex justify-center items-center h-screen">
//       <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-blue-600"></div>
//     </div>;
//   }
//   return token  ? children : <Navigate to="/login" />;
// };

// const AdminRoute = ({ children }) => {
//   const { token, user, status } = useSelector((state) => state.auth);
//   console.log('AdminRoute user:', user, 'status:', status);
//   if (status === 'loading') {
//     return <div className="flex justify-center items-center h-screen">
//       <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-blue-600"></div>
//     </div>;
//   }
//   return token && user?.role === 'admin' ? children : <Navigate to="/login" />;
// };

// function App() {
//   const dispatch = useDispatch();
//   const { status } = useSelector((state) => state.auth);

//   useEffect(() => {
//     dispatch(checkAuth());
//   }, [dispatch]);

//   return (
//     <div className="min-h-screen bg-gray-100">
//       <Navbar />
//       {status === 'loading' ? (
//         <div className="flex justify-center items-center h-screen">
//           <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-blue-600"></div>
//         </div>
//       ) : (
//         <Routes>
//           <Route path="/" element={<Index />} />
//           <Route path="/login" element={<Login />} />
//           <Route path="/register" element={<Register />} />
//           <Route path="/cart" element={<PrivateRoute><CartPage /></PrivateRoute>} />
//           <Route path="/success" element={<PrivateRoute><Success /></PrivateRoute>} />
//           <Route path="/cancel" element={<Cancel />} />
//           <Route path="/admin/orders" element={<AdminOrders />} />
//           <Route path="/admin/order/:orderId" element={<OrderDetails />} />
          
//           {/* Feedback routes */}
//           <Route path="/feedback" element={<Feedback />} />
//           <Route path="/feedback/form" element={<FeedbackForm />} />
//           <Route path="/feedback/view" element={<FeedbackSection />} />
//           <Route path="/feedback/manage" element={<ManageFeedback />} />

//           {/* Product */}
//           <Route path='/product-cart' element={<Product />} />

//           {/* Product Management */}
//           {/* <Route path="/product-management" element={<Navigate to="products"/>}/> */}
//           <Route path="/product-management" element={<ProductManagmentApp/>}/>
//           <Route path="/products/:id" element={<ProductDetails/>}/>

//           {/* User Management */}
//         </Routes>
//       )}
//       <ToastContainer position="top-right" autoClose={3000} />
//     </div>
//   );
// }

// export default App;


import { useState, useEffect } from 'react'
import MainApp from './components/UserManagement/MainApp'
import './App.css'
import { Route, Routes } from 'react-router-dom'
import ProductDetails from './components/ProductManagement/ProductDetails'
import Home from './pages/Home'
import { useSelector, useDispatch } from 'react-redux';
import { checkAuth } from './features/authSlice';
import MyOrders from './pages/MyOrders'
import UserComplaintForm from './pages/UserComplaintForm';
import AdminComplaintTable from './pages/AdminComplaintTable';


function App() {
  const { token, user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const { status } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(checkAuth());
  }, [dispatch]);
  const [apiStatus, setApiStatus] = useState('checking...')
  
  useEffect(() => {
    checkApiConnection();
    dispatch(checkAuth());
  }, [])

  const checkApiConnection = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/health')
      if (response.ok) {
        setApiStatus('connected')
      } else {
        setApiStatus('error')
      }
    } catch (error) {
      setApiStatus('disconnected')
      console.error('API connection error:', error)
    }
  }

  return (
    <div className="w-full">
      {/* Simple Status Bar - only show on homepage and not on dashboards */}
      {!window.location.pathname.includes('dashboard') && (
        <div className="bg-green-600 text-white px-4 py-2 text-center text-sm w-full">
          <span>System Status: </span>
          <span className={`font-medium ${
            apiStatus === 'connected' ? 'text-green-200' : 
            apiStatus === 'disconnected' ? 'text-red-200' : 'text-yellow-200'
          }`}>
            {apiStatus.toUpperCase()}
          </span>
          <button 
            onClick={checkApiConnection}
            className="ml-4 px-2 py-1 bg-white/20 rounded text-xs hover:bg-white/30 transition-colors"
          >
            Refresh
          </button>
        </div>
      )}

      {/* Main Content */}
      <main className="w-full">
        <Routes>
          {/* <Route path="/home" element={<AdminComplaintTable/>}/> */}
          {/* <Route path="/home" element={<MyOrders/>}/> */}
        </Routes>
        <MainApp />
      </main>
    </div>
  )
}

export default App