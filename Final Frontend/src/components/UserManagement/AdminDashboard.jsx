import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  FaTachometerAlt,
  FaUsers,
  FaUserFriends,
  FaUserCheck,
  FaUserMinus,
  FaUserTimes,
  FaBoxOpen,
  FaShoppingCart,
  FaDollarSign,
  FaBell,
  FaCog,
  FaSignOutAlt,
  FaUserShield,
  FaChartLine,
  FaCalendarAlt,
  FaEye,
  FaEdit,
  FaTrash,
  FaPlus,
  FaSearch,
  FaFilter,
  FaTimes,
  FaShoppingBag,
  FaSave,
  FaStore,
  FaIndustry,
  FaPhone,
  FaMapMarkerAlt,
  FaUser,
  FaClock,
  FaSync,
  FaRobot,
  FaSpinner,
  FaDownload,
  FaFileExport,
  FaSmile,
  FaCompressAlt,
  FaExclamationTriangle
} from 'react-icons/fa';
import './AdminDashboard.css';
import './AdminProfile.css';
import AgriChatbot from './AgriChatbot';
import Toast from './Toast';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import html2canvas from 'html2canvas';
import AdminOrders from '../../pages/AdminOrders';
import { FaCommentDots, FaFileInvoice } from 'react-icons/fa6';
import Reports from '../Reports';
import ManageFeedback from '../Feedback/ManageFeedback'
import AdminComplaintTable from '../../pages/AdminComplaintTable';

const AdminDashboard = ({ admin, onLogout }) => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalProducts: 0,
    totalOrders: 0,
    totalRevenue: 0,
    recentActivities: [],
    systemStatus: {
      server: 'online',
      database: 'connected',
      lastBackup: new Date().toISOString()
    }
  });
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState([]);
  const [toast, setToast] = useState({ show: false, message: '', type: 'warning' });

  // Input validation functions
  const validateSearchInput = (value, allowEmail = false) => {
    if (allowEmail) {
      // Allow letters, numbers, spaces, @ symbol, and dots for email searches
      return value.replace(/[^a-zA-Z0-9\s@.]/g, '');
    } else {
      // Allow only letters, numbers, and spaces
      return value.replace(/[^a-zA-Z0-9\s]/g, '');
    }
  };

  const showToast = (message, type = 'warning') => {
    setToast({ show: true, message, type });
  };

  const hideToast = () => {
    setToast({ show: false, message: '', type: 'warning' });
  };

  const handleSearchInputChange = (value, setter, allowEmail = false) => {
    const originalLength = value.length;
    const validatedValue = validateSearchInput(value, allowEmail);
    
    // Show feedback if characters were filtered out
    if (originalLength > validatedValue.length) {
      const filteredCount = originalLength - validatedValue.length;
      showToast(
        `${filteredCount} invalid character${filteredCount > 1 ? 's' : ''} removed from search`,
        'warning'
      );
    }
    
    setter(validatedValue);
  };
  
  // Seller management state
  const [sellers, setSellers] = useState([]);
  const [sellersLoading, setSellersLoading] = useState(false);
  const fetchingRef = React.useRef(false); // Add ref to track fetching state

  // Admin management state
  const [admins, setAdmins] = useState([]);
  const [adminsLoading, setAdminsLoading] = useState(false);
  const adminFetchingRef = React.useRef(false);
  const [selectedAdmin, setSelectedAdmin] = useState(null);
  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [adminSearchTerm, setAdminSearchTerm] = useState('');
  const [adminFilterStatus, setAdminFilterStatus] = useState('all');
  
  // Edit admin state
  const [isEditingAdmin, setIsEditingAdmin] = useState(false);
  const [editAdminData, setEditAdminData] = useState({});
  const [adminUpdateLoading, setAdminUpdateLoading] = useState(false);
  
  // Add new admin state
  const [isAddingAdmin, setIsAddingAdmin] = useState(false);
  const [newAdminData, setNewAdminData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    phone: '',
    address: '',
    role: 'admin'
  });
  const [addAdminLoading, setAddAdminLoading] = useState(false);

  // Admin profile management state
  const [adminProfile, setAdminProfile] = useState({
    firstName: admin?.firstName || '',
    lastName: admin?.lastName || '',
    email: admin?.email || '',
    phone: admin?.phone || '',
    address: admin?.address || '',
    role: admin?.role || 'admin',
    profileImage: admin?.profileImage || '',
    isActive: admin?.isActive !== undefined ? admin.isActive : true,
    lastLogin: admin?.lastLogin || null,
    permissions: admin?.permissions || [],
    createdAt: admin?.createdAt || new Date().toISOString()
  });
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileUpdateLoading, setProfileUpdateLoading] = useState(false);
  const [selectedSeller, setSelectedSeller] = useState(null);
  const [sellerModalOpen, setSellerModalOpen] = useState(false);
  const [sellerSearchTerm, setSellerSearchTerm] = useState('');
  const [sellerFilterStatus, setSellerFilterStatus] = useState('all');
  
  // Edit seller state
  const [isEditingseller, setIsEditingseller] = useState(false);
  const [editSellerData, setEditSellerData] = useState({});
  const [sellerUpdateLoading, setSellerUpdateLoading] = useState(false);

  // Buyer management state
  const [buyers, setBuyers] = useState([]);
  const [buyersLoading, setBuyersLoading] = useState(false);
  const buyerFetchingRef = React.useRef(false);
  const [selectedBuyer, setSelectedBuyer] = useState(null);
  const [buyerModalOpen, setBuyerModalOpen] = useState(false);
  const [buyerSearchTerm, setBuyerSearchTerm] = useState('');
  const [buyerFilterStatus, setBuyerFilterStatus] = useState('all');
  
  // Edit buyer state
  const [isEditingBuyer, setIsEditingBuyer] = useState(false);
  const [editBuyerData, setEditBuyerData] = useState({});
  const [buyerUpdateLoading, setBuyerUpdateLoading] = useState(false);

  useEffect(() => {
    fetchDashboardData();
    // Set up real-time updates
    const interval = setInterval(fetchDashboardData, 30000); // Update every 30 seconds
    return () => clearInterval(interval);
  }, []);

  // Effect to sync admin profile when admin prop changes
  useEffect(() => {
    if (admin) {
      setAdminProfile({
        firstName: admin.firstName || '',
        lastName: admin.lastName || '',
        email: admin.email || '',
        phone: admin.phone || '',
        address: admin.address || '',
        role: admin.role || 'admin',
        profileImage: admin.profileImage || '',
        isActive: admin.isActive !== undefined ? admin.isActive : true,
        lastLogin: admin.lastLogin || null,
        permissions: admin.permissions || [],
        createdAt: admin.createdAt || new Date().toISOString()
      });
    }
  }, [admin]);

  // Effect to fetch sellers when activeTab changes to 'sellers'
  useEffect(() => {
    if (activeTab === 'sellers') {
      fetchSellers();
    }
  }, [activeTab]);

  // Effect to fetch admins when activeTab changes to 'admins'
  useEffect(() => {
    if (activeTab === 'admins') {
      fetchAdmins();
    }
  }, [activeTab]);

  // Effect to fetch buyers when activeTab changes to 'buyers'
  useEffect(() => {
    if (activeTab === 'buyers') {
      fetchBuyers();
    }
  }, [activeTab]);

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch('http://localhost:5000/api/admin/dashboard', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        credentials: 'include'
      });

      if (response.ok) {
        const data = await response.json();
        setStats(data.stats || data.data?.stats);
      } else {
        const errorData = await response.json();
        console.error('Failed to fetch dashboard data:', errorData.message);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      await fetch('http://localhost:5000/api/admin/logout', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        credentials: 'include'
      });

      localStorage.removeItem('adminToken');
      onLogout();
    } catch (error) {
      console.error('Logout error:', error);
      // Force logout even if API call fails
      localStorage.removeItem('adminToken');
      onLogout();
    }
  };

  // Seller Management Functions
  const fetchSellers = async () => {
    // Prevent multiple simultaneous calls using ref
    if (fetchingRef.current) {
      console.log('🔒 Fetch already in progress, skipping...');
      return;
    }
    
    fetchingRef.current = true;
    setSellersLoading(true);
    console.log('🔄 Starting fetchSellers...');
    
    try {
      const token = localStorage.getItem('adminToken');
      console.log('🔑 Token exists:', !!token);
      
      if (!token) {
        console.log('❌ No token found');
        setSellers([]);
        return;
      }
      
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);
      
      console.log('📡 Making API call to fetch sellers...');
      const response = await fetch('http://localhost:5000/api/admin/sellers', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        signal: controller.signal
      });

      clearTimeout(timeoutId);
      console.log('📊 Response status:', response.status, response.statusText);

      if (response.ok) {
        const data = await response.json();
        console.log('✅ Sellers data received:', data);
        console.log('📈 Sellers count:', data.data?.sellers?.length || 0);
        setSellers(data.data?.sellers || []);
      } else {
        console.log('❌ Response not ok, setting empty sellers');
        const errorData = await response.json();
        console.log('❌ Error data:', errorData);
        setSellers([]);
      }
    } catch (error) {
      console.log('❌ Fetch error:', error);
      setSellers([]);
    } finally {
      fetchingRef.current = false;
      setSellersLoading(false);
      console.log('🏁 fetchSellers completed');
    }
  };

  const fetchAdmins = async () => {
    // Prevent multiple simultaneous calls using ref
    if (adminFetchingRef.current) {
      console.log('🔒 Admin fetch already in progress, skipping...');
      return;
    }
    
    adminFetchingRef.current = true;
    setAdminsLoading(true);
    console.log('🔄 Starting fetchAdmins...');
    
    try {
      const token = localStorage.getItem('adminToken');
      console.log('🔑 Token exists:', !!token);
      
      if (!token) {
        console.log('❌ No token found');
        setAdmins([]);
        return;
      }
      
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);
      
      console.log('📡 Making API call to fetch admins...');
      const response = await fetch('http://localhost:5000/api/admin/users', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      if (response.ok) {
        const data = await response.json();
        console.log('✅ Admins data received:', data);
        
        // Filter to only show admin users
        const adminUsers = data.filter(user => user.role === 'admin' || user.role === 'super_admin');
        setAdmins(adminUsers || []);
      } else {
        console.log('❌ Response not ok:', response.status);
        setAdmins([]);
      }
    } catch (error) {
      if (error.name === 'AbortError') {
        console.log('🔄 Request aborted');
      } else {
        console.error('❌ Error fetching admins:', error);
      }
      setAdmins([]);
    } finally {
      adminFetchingRef.current = false;
      setAdminsLoading(false);
      console.log('🏁 fetchAdmins completed');
    }
  };

  const handleSellerStatusChange = async (sellerId, newStatus) => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`http://localhost:5000/api/admin/sellers/${sellerId}/status`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify({ status: newStatus })
      });

      if (response.ok) {
        // Update sellers list
        setSellers(sellers.map(seller => 
          seller._id === sellerId ? { ...seller, status: newStatus } : seller
        ));
        alert(`Seller ${newStatus} successfully!`);
      } else {
        alert('Failed to update seller status');
      }
    } catch (error) {
      console.error('Error updating seller status:', error);
      alert('Error updating seller status');
    }
  };

  const handleDeleteSeller = async (sellerId) => {
    if (!window.confirm('Are you sure you want to delete this seller? This action cannot be undone.')) {
      return;
    }

    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`http://localhost:5000/api/admin/sellers/${sellerId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        credentials: 'include'
      });

      if (response.ok) {
        setSellers(sellers.filter(seller => seller._id !== sellerId));
        alert('Seller deleted successfully!');
      } else {
        alert('Failed to delete seller');
      }
    } catch (error) {
      console.error('Error deleting seller:', error);
      alert('Error deleting seller');
    }
  };

  // Edit seller functions
  const startEditingSeller = (seller) => {
    setIsEditingseller(true);
    setEditSellerData({
      firstName: seller.firstName || '',
      lastName: seller.lastName || '',
      email: seller.email || '',
      phone: seller.phone || '',
      address: seller.address || '',
      businessName: seller.businessName || '',
      businessLicense: seller.businessLicense || '',
      businessType: seller.businessType || 'farm',
      farmSize: seller.farmSize || '',
      cropTypes: seller.cropTypes || [],
      verificationStatus: seller.verificationStatus || 'pending',
      isActive: seller.isActive !== undefined ? seller.isActive : true
    });
  };

  const cancelEditingSeller = () => {
    setIsEditingseller(false);
    setEditSellerData({});
  };

  const handleEditSellerChange = (field, value) => {
    setEditSellerData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleUpdateSeller = async () => {
    if (!selectedSeller) return;

    setSellerUpdateLoading(true);
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`http://localhost:5000/api/admin/sellers/${selectedSeller._id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify(editSellerData)
      });

      if (response.ok) {
        const data = await response.json();
        // Update the seller in the list
        setSellers(sellers.map(seller => 
          seller._id === selectedSeller._id ? data.data.seller : seller
        ));
        // Update the selected seller
        setSelectedSeller(data.data.seller);
        setIsEditingseller(false);
        setEditSellerData({});
        alert('Seller updated successfully!');
      } else {
        const errorData = await response.json();
        alert(`Failed to update seller: ${errorData.message}`);
      }
    } catch (error) {
      console.error('Error updating seller:', error);
      alert('Error updating seller');
    } finally {
      setSellerUpdateLoading(false);
    }
  };

  const filteredSellers = sellers.filter(seller => {
    const matchesSearch = seller.businessName?.toLowerCase().includes(sellerSearchTerm.toLowerCase()) ||
                         seller.fullName?.toLowerCase().includes(sellerSearchTerm.toLowerCase()) ||
                         seller.email?.toLowerCase().includes(sellerSearchTerm.toLowerCase());
    
    // Map frontend filter status to backend fields
    let matchesStatus = true;
    if (sellerFilterStatus !== 'all') {
      switch (sellerFilterStatus) {
        case 'active':
          matchesStatus = seller.isActive === true && seller.verificationStatus === 'approved';
          break;
        case 'inactive':
          matchesStatus = seller.isActive === false;
          break;
        case 'pending':
          matchesStatus = seller.verificationStatus === 'pending';
          break;
        case 'suspended':
          matchesStatus = seller.verificationStatus === 'rejected';
          break;
        default:
          matchesStatus = true;
      }
    }
    
    return matchesSearch && matchesStatus;
  });

  // Helper function to get display status for sellers
  const getSellerDisplayStatus = (seller) => {
    if (!seller.isActive) return 'inactive';
    if (seller.verificationStatus === 'approved') return 'active';
    if (seller.verificationStatus === 'pending') return 'pending';
    if (seller.verificationStatus === 'rejected') return 'suspended';
    if (seller.verificationStatus === 'under_review') return 'pending';
    return 'inactive';
  };

  // Buyer Management Functions
  const fetchBuyers = async () => {
    if (buyerFetchingRef.current) {
      return;
    }
    
    buyerFetchingRef.current = true;
    setBuyersLoading(true);
    
    try {
      const token = localStorage.getItem('adminToken');
      
      if (!token) {
        setBuyers([]);
        return;
      }
      
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);
      
      const response = await fetch('http://localhost:5000/api/admin/buyers', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (response.ok) {
        const data = await response.json();
        setBuyers(data.data?.buyers || []);
      } else {
        setBuyers([]);
      }
    } catch (error) {
      setBuyers([]);
    } finally {
      buyerFetchingRef.current = false;
      setBuyersLoading(false);
    }
  };

  const handleBuyerStatusChange = async (buyerId, newStatus) => {
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`http://localhost:5000/api/admin/buyers/${buyerId}/status`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify({ status: newStatus })
      });

      if (response.ok) {
        setBuyers(buyers.map(buyer => 
          buyer._id === buyerId 
            ? { ...buyer, isActive: newStatus === 'active' }
            : buyer
        ));
        alert(`Buyer ${newStatus} successfully!`);
      } else {
        alert('Failed to update buyer status');
      }
    } catch (error) {
      console.error('Error updating buyer status:', error);
      alert('Error updating buyer status');
    }
  };

  const handleDeleteBuyer = async (buyerId) => {
    if (!confirm('Are you sure you want to delete this buyer?')) {
      return;
    }

    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`http://localhost:5000/api/admin/buyers/${buyerId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        credentials: 'include'
      });

      if (response.ok) {
        setBuyers(buyers.filter(buyer => buyer._id !== buyerId));
        alert('Buyer deleted successfully!');
      } else {
        alert('Failed to delete buyer');
      }
    } catch (error) {
      console.error('Error deleting buyer:', error);
      alert('Error deleting buyer');
    }
  };

  // Edit buyer functions
  const startEditingBuyer = (buyer) => {
    setIsEditingBuyer(true);
    setEditBuyerData({
      firstName: buyer.firstName || '',
      lastName: buyer.lastName || '',
      email: buyer.email || '',
      phone: buyer.phone || '',
      address: buyer.address || '',
      dateOfBirth: buyer.dateOfBirth ? buyer.dateOfBirth.split('T')[0] : '',
      status: buyer.status || 'active'
    });
  };

  const cancelEditingBuyer = () => {
    setIsEditingBuyer(false);
    setEditBuyerData({});
  };

  const handleEditBuyerChange = (field, value) => {
    setEditBuyerData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleUpdateBuyer = async () => {
    if (!selectedBuyer) return;

    setBuyerUpdateLoading(true);
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`http://localhost:5000/api/admin/buyers/${selectedBuyer._id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify(editBuyerData)
      });

      if (response.ok) {
        const data = await response.json();
        // Update the buyer in the list
        setBuyers(buyers.map(buyer => 
          buyer._id === selectedBuyer._id ? data.data.buyer : buyer
        ));
        // Update the selected buyer
        setSelectedBuyer(data.data.buyer);
        setIsEditingBuyer(false);
        setEditBuyerData({});
        alert('Buyer updated successfully!');
      } else {
        const errorData = await response.json();
        alert(`Failed to update buyer: ${errorData.message}`);
      }
    } catch (error) {
      console.error('Error updating buyer:', error);
      alert('Error updating buyer');
    } finally {
      setBuyerUpdateLoading(false);
    }
  };

  const filteredBuyers = buyers.filter(buyer => {
    const matchesSearch = buyer.fullName?.toLowerCase().includes(buyerSearchTerm.toLowerCase()) ||
                         buyer.email?.toLowerCase().includes(buyerSearchTerm.toLowerCase()) ||
                         `${buyer.firstName} ${buyer.lastName}`.toLowerCase().includes(buyerSearchTerm.toLowerCase());
    
    const matchesStatus = buyerFilterStatus === 'all' || 
                         (buyerFilterStatus === 'active' && buyer.isActive) ||
                         (buyerFilterStatus === 'inactive' && !buyer.isActive);
    
    return matchesSearch && matchesStatus;
  });

  const sidebarItems = [
    { id: 'dashboard', icon: <FaTachometerAlt />, label: 'Dashboard', permission: 'view_analytics' },
    { id: 'admins', icon: <FaUsers />, label: 'Admins', permission: 'manage_users' },
    { id: 'buyers', icon: <FaUserFriends />, label: 'Buyers', permission: 'manage_users' },
    { id: 'sellers', icon: <FaUserShield />, label: 'Sellers', permission: 'manage_sellers' },
    { id: 'products', icon: <FaBoxOpen />, label: 'Products', permission: 'manage_products' },
    { id: 'orders', icon: <FaShoppingCart />, label: 'Orders', permission: 'manage_orders' },
    { id: 'report', icon: <FaFileInvoice/>, label: 'Report', permission: 'manage_report' },
    { id: 'feedback', icon: <FaCommentDots/>, label: 'Feedback', permission: 'manage_feedback' },
    { id: 'complaint', icon: <FaExclamationTriangle/>, label: 'Complaint', permission: 'manage_complaint' },
    { id: 'analytics', icon: <FaChartLine />, label: 'Analytics', permission: 'view_analytics' },
    { id: 'profile', icon: <FaUser />, label: 'Profile', permission: 'view_analytics' },
    { id: 'settings', icon: <FaCog />, label: 'Settings', permission: 'manage_settings' },
  ];

  const hasPermission = (permission) => {
    // For development - show all tabs to admin users
    // In production, you might want to be more restrictive
    if (admin.role === 'admin' || admin.role === 'super_admin') {
      return true;
    }
    
    // Check if admin has permissions array
    if (!admin.permissions || !Array.isArray(admin.permissions)) {
      return false;
    }
    
    return admin.permissions.includes(permission);
  };

  const StatCard = ({ icon, title, value, change, color }) => (
    <div className={`stat-card stat-card-${color}`}>
      <div className="stat-icon">
        {icon}
      </div>
      <div className="stat-content">
        <h3 className="stat-value">{value}</h3>
        <p className="stat-title">{title}</p>
        {change && (
          <span className={`stat-change ${change.startsWith('+') ? 'positive' : 'negative'}`}>
            {change}
          </span>
        )}
      </div>
    </div>
  );

  const DashboardContent = () => (
    <div className="dashboard-content">
      <div className="dashboard-header">
        <h1>Welcome back, {admin.firstName}!</h1>
        <p>Here's what's happening with your agricultural platform</p>
      </div>

      <div className="stats-grid">
        <StatCard
          icon={<FaUsers />}
          title="Total Users"
          value={stats.totalUsers}
          change="+12%"
          color="blue"
        />
        <StatCard
          icon={<FaBoxOpen />}
          title="Products"
          value={stats.totalProducts}
          change="+5%"
          color="green"
        />
        <StatCard
          icon={<FaShoppingCart />}
          title="Orders"
          value={stats.totalOrders}
          change="+18%"
          color="orange"
        />
        <StatCard
          icon={<FaDollarSign />}
          title="Revenue"
          value={`$${stats.totalRevenue.toLocaleString()}`}
          change="+22%"
          color="purple"
        />
      </div>

      <div className="dashboard-grid">
        <div className="dashboard-card">
          <div className="card-header">
            <h3>Recent Activities</h3>
            <button className="btn-secondary">View All</button>
          </div>
          <div className="activities-list">
            {stats.recentActivities.length > 0 ? (
              stats.recentActivities.map((activity, index) => (
                <div key={index} className="activity-item">
                  <div className="activity-icon">
                    <FaCalendarAlt />
                  </div>
                  <div className="activity-content">
                    <p>{activity.description}</p>
                    <span className="activity-time">{activity.time}</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="empty-state">
                <p>No recent activities</p>
              </div>
            )}
          </div>
        </div>

        <div className="dashboard-card">
          <div className="card-header">
            <h3>System Status</h3>
            <div className={`status-indicator ${stats.systemStatus.server === 'online' ? 'online' : 'offline'}`}>
              {stats.systemStatus.server === 'online' ? 'Online' : 'Offline'}
            </div>
          </div>
          <div className="status-list">
            <div className="status-item">
              <span>Server Status</span>
              <span className={`status-value ${stats.systemStatus.server === 'online' ? 'success' : 'error'}`}>
                {stats.systemStatus.server}
              </span>
            </div>
            <div className="status-item">
              <span>Database</span>
              <span className={`status-value ${stats.systemStatus.database === 'connected' ? 'success' : 'error'}`}>
                {stats.systemStatus.database}
              </span>
            </div>
            <div className="status-item">
              <span>Last Backup</span>
              <span className="status-value">
                {new Date(stats.systemStatus.lastBackup).toLocaleDateString()}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // Admin Profile Management Functions
  const handleProfileUpdate = async (updatedData) => {
    setProfileUpdateLoading(true);
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch('http://localhost:5000/api/admin/profile', {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify(updatedData)
      });

      if (response.ok) {
        const result = await response.json();
        setAdminProfile(prev => ({ ...prev, ...updatedData }));
        setIsEditingProfile(false);
        alert('Profile updated successfully!');
      } else {
        throw new Error('Failed to update profile');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('Error updating profile. Changes saved locally.');
      // Save locally as fallback
      setAdminProfile(prev => ({ ...prev, ...updatedData }));
      setIsEditingProfile(false);
    } finally {
      setProfileUpdateLoading(false);
    }
  };

  const handleProfileInputChange = useCallback((field, value) => {
    setAdminProfile(prev => ({
      ...prev,
      [field]: value
    }));
  }, []);

  const getPermissionDescription = (permission) => {
    const descriptions = {
      'manage_users': 'Full access to buyer and seller management',
      'manage_sellers': 'Access to seller account management and verification',
      'manage_products': 'Ability to manage product listings and categories',
      'manage_orders': 'Access to order management and processing',
      'view_analytics': 'Access to all analytics and reporting features',
      'manage_settings': 'Ability to modify system settings and configurations',
      'manage_content': 'Access to content management and editing features'
    };
    return descriptions[permission] || 'System access permission';
  };

  const AdminProfileContent = useMemo(() => {
    return (
      <div className="admin-profile-content">
        <div className="profile-header">
          <div className="profile-header-content">
            <div className="profile-avatar-section">
              <div className="profile-avatar">
                {adminProfile.profileImage ? (
                  <img src={adminProfile.profileImage} alt="Admin Avatar" />
                ) : (
                  <FaUser />
                )}
              </div>
              <div className="profile-status">
                <span className="online-status">🟢 {adminProfile.isActive ? 'Active' : 'Inactive'}</span>
                <span className="last-login">Last login: {adminProfile.lastLogin ? new Date(adminProfile.lastLogin).toLocaleString() : 'Never'}</span>
              </div>
            </div>
            <div className="profile-info">
              <h1>{adminProfile.firstName} {adminProfile.lastName}</h1>
              <p className="profile-role">{adminProfile.role === 'super_admin' ? 'Super Administrator' : 'Administrator'}</p>
              <p className="profile-department">System Administration</p>
            </div>
            <div className="profile-actions">
              <button
                className="edit-profile-btn"
                onClick={() => setIsEditingProfile(!isEditingProfile)}
              >
                <FaEdit /> {isEditingProfile ? 'Cancel Edit' : 'Edit Profile'}
              </button>
            </div>
          </div>
        </div>

        <div className="profile-body">
          <div className="profile-sections">
            {/* Personal Information Section */}
            <div className="profile-section">
              <div className="section-header">
                <h3>Personal Information</h3>
                <FaUser className="section-icon" />
              </div>
              <div className="profile-details">
                <div className="detail-grid">
                  <div className="detail-item">
                    <label>First Name</label>
                    {isEditingProfile ? (
                      <input
                        key="firstName-input"
                        type="text"
                        value={adminProfile.firstName}
                        onChange={(e) => handleProfileInputChange('firstName', e.target.value)}
                        className="profile-input"
                        required
                      />
                    ) : (
                      <span>{adminProfile.firstName}</span>
                    )}
                  </div>
                  <div className="detail-item">
                    <label>Last Name</label>
                    {isEditingProfile ? (
                      <input
                        key="lastName-input"
                        type="text"
                        value={adminProfile.lastName}
                        onChange={(e) => handleProfileInputChange('lastName', e.target.value)}
                        className="profile-input"
                        required
                      />
                    ) : (
                      <span>{adminProfile.lastName}</span>
                    )}
                  </div>
                  <div className="detail-item">
                    <label>Email Address</label>
                    {isEditingProfile ? (
                      <input
                        key="email-input"
                        type="email"
                        value={adminProfile.email}
                        onChange={(e) => handleProfileInputChange('email', e.target.value)}
                        className="profile-input"
                        required
                      />
                    ) : (
                      <span>{adminProfile.email}</span>
                    )}
                  </div>
                  <div className="detail-item">
                    <label>Phone Number</label>
                    {isEditingProfile ? (
                      <input
                        key="phone-input"
                        type="tel"
                        value={adminProfile.phone}
                        onChange={(e) => handleProfileInputChange('phone', e.target.value)}
                        className="profile-input"
                        placeholder="+94 77 123 4567"
                        required
                      />
                    ) : (
                      <span>{adminProfile.phone || 'Not provided'}</span>
                    )}
                  </div>
                  <div className="detail-item full-width">
                    <label>Address</label>
                    {isEditingProfile ? (
                      <textarea
                        key="address-input"
                        value={adminProfile.address}
                        onChange={(e) => handleProfileInputChange('address', e.target.value)}
                        className="profile-textarea"
                        placeholder="Enter your full address..."
                        rows="2"
                        required
                      />
                    ) : (
                      <span>{adminProfile.address}</span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Professional Information Section */}
            <div className="profile-section">
              <div className="section-header">
                <h3>Professional Details</h3>
                <FaUserShield className="section-icon" />
              </div>
              <div className="profile-details">
                <div className="detail-grid">
                  <div className="detail-item">
                    <label>Role</label>
                    {isEditingProfile ? (
                      <select
                        key="role-select"
                        value={adminProfile.role}
                        onChange={(e) => handleProfileInputChange('role', e.target.value)}
                        className="profile-select"
                      >
                        <option value="admin">Administrator</option>
                        <option value="super_admin">Super Administrator</option>
                      </select>
                    ) : (
                      <span>{adminProfile.role === 'super_admin' ? 'Super Administrator' : 'Administrator'}</span>
                    )}
                  </div>
                  <div className="detail-item">
                    <label>Account Status</label>
                    <span className={`status-badge ${adminProfile.isActive ? 'active' : 'inactive'}`}>
                      {adminProfile.isActive ? '✓ Active' : '✗ Inactive'}
                    </span>
                  </div>
                  <div className="detail-item">
                    <label>Join Date</label>
                    <span>{new Date(adminProfile.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div className="detail-item">
                    <label>Admin ID</label>
                    <span className="admin-id">ADM{admin?.id || admin?._id || '001'}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* System Access Section */}
            <div className="profile-section">
              <div className="section-header">
                <h3>System Access & Permissions</h3>
                <FaCog className="section-icon" />
              </div>
              <div className="profile-details">
                <div className="permissions-grid">
                  {adminProfile.permissions.map((permission, index) => (
                    <div key={index} className="permission-item">
                      <div className="permission-icon">
                        {permission === 'manage_users' && <FaUsers />}
                        {permission === 'manage_sellers' && <FaUserShield />}
                        {permission === 'manage_products' && <FaBoxOpen />}
                        {permission === 'manage_orders' && <FaShoppingCart />}
                        {permission === 'view_analytics' && <FaChartLine />}
                        {permission === 'manage_settings' && <FaCog />}
                        {permission === 'manage_content' && <FaEdit />}
                        {!['manage_users', 'manage_sellers', 'manage_products', 'manage_orders', 'view_analytics', 'manage_settings', 'manage_content'].includes(permission) && <FaCog />}
                      </div>
                      <div className="permission-info">
                        <h4>{permission.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</h4>
                        <p>{getPermissionDescription(permission)}</p>
                      </div>
                      <div className="permission-status active">
                        ✓ Active
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Save Changes Section */}
          {isEditingProfile && (
            <div className="profile-save-section">
              <div className="save-actions">
                <button
                  className="save-btn"
                  onClick={() => handleProfileUpdate(adminProfile)}
                  disabled={profileUpdateLoading}
                >
                  {profileUpdateLoading ? (
                    <>
                      <FaSpinner className="spinning" /> Saving...
                    </>
                  ) : (
                    <>
                      <FaSave /> Save Changes
                    </>
                  )}
                </button>
                <button
                  className="cancel-btn"
                  onClick={() => setIsEditingProfile(false)}
                  disabled={profileUpdateLoading}
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }, [adminProfile, isEditingProfile, profileUpdateLoading, handleProfileInputChange, admin]);

  const AnalyticsContent = () => {
    const [analyticsData, setAnalyticsData] = useState({
      totalRevenue: 125430,
      totalOrders: 847,
      totalProducts: 156,
      totalCustomers: 324,
      revenueGrowth: 22,
      orderGrowth: 18,
      productGrowth: 5,
      customerGrowth: 12
    });

    const [marketTrends, setMarketTrends] = useState([]);
    const [isGeneratingData, setIsGeneratingData] = useState(false);
    const [lastUpdated, setLastUpdated] = useState(new Date());

    // AI-powered market data generation
    const generateRealTimeMarketData = () => {
      setIsGeneratingData(true);
      
      // Simulate AI analysis with realistic market fluctuations
      const generatePriceWithTrend = (basePrice, volatility = 0.1) => {
        const randomFactor = (Math.random() - 0.5) * volatility;
        const newPrice = basePrice * (1 + randomFactor);
        const trend = randomFactor > 0 ? 'up' : 'down';
        const percentage = Math.abs(randomFactor * 100);
        return { price: Math.round(newPrice), trend, percentage: parseFloat(percentage.toFixed(1)) };
      };

      // Base prices for Sri Lankan agricultural commodities
      const crops = [
        { name: 'Rice', basePrice: 85, unit: 'kg', volatility: 0.15 },
        { name: 'Tea', basePrice: 1200, unit: 'kg', volatility: 0.12 },
        { name: 'Coconut', basePrice: 45, unit: 'unit', volatility: 0.18 },
        { name: 'Spices', basePrice: 850, unit: 'kg', volatility: 0.20 },
        { name: 'Vegetables', basePrice: 120, unit: 'kg', volatility: 0.25 },
        { name: 'Rubber', basePrice: 350, unit: 'kg', volatility: 0.10 },
        { name: 'Coffee', basePrice: 900, unit: 'kg', volatility: 0.16 }
      ];

      // Generate market conditions based on current date and time
      const currentHour = new Date().getHours();
      const isMarketActive = currentHour >= 6 && currentHour <= 18;
      
      const newMarketData = crops.map(crop => {
        const { price, trend, percentage } = generatePriceWithTrend(crop.basePrice, crop.volatility);
        
        // Add seasonal factors
        const currentMonth = new Date().getMonth();
        let seasonalFactor = 1;
        
        // Seasonal adjustments for different crops
        if (crop.name === 'Rice' && (currentMonth >= 3 && currentMonth <= 8)) {
          seasonalFactor = 1.1; // Yala season demand
        } else if (crop.name === 'Tea' && (currentMonth >= 10 || currentMonth <= 2)) {
          seasonalFactor = 1.15; // Peak tea season
        } else if (crop.name === 'Spices' && (currentMonth >= 10 && currentMonth <= 12)) {
          seasonalFactor = 1.2; // Festival season demand
        }

        const finalPrice = Math.round(price * seasonalFactor);
        
        return {
          crop: crop.name,
          trend: trend,
          percentage: percentage,
          price: `Rs. ${finalPrice}/${crop.unit}`,
          status: isMarketActive ? 'Active Trading' : 'Market Closed',
          volume: Math.floor(Math.random() * 1000) + 100,
          lastTrade: new Date().toLocaleTimeString()
        };
      });

      // Simulate API delay
      setTimeout(() => {
        setMarketTrends(newMarketData);
        setLastUpdated(new Date());
        setIsGeneratingData(false);
      }, 1500);
    };

    // Generate initial data and set up auto-refresh
    useEffect(() => {
      generateRealTimeMarketData();
      
      // Auto-refresh every 30 seconds
      const interval = setInterval(generateRealTimeMarketData, 30000);
      
      return () => clearInterval(interval);
    }, []);

    // AI-generated business insights based on market trends
    const generateBusinessInsights = () => {
      if (marketTrends.length === 0) return [];

      const insights = [];
      
      // Analyze rising trends
      const risingCrops = marketTrends.filter(crop => crop.trend === 'up');
      const decliningCrops = marketTrends.filter(crop => crop.trend === 'down');
      
      if (risingCrops.length > 0) {
        const topRising = risingCrops.sort((a, b) => b.percentage - a.percentage)[0];
        insights.push({
          title: `${topRising.crop} Market Surge`,
          description: `${topRising.crop} prices are rising by ${topRising.percentage}% - excellent opportunity for sellers to maximize profits. Current volume: ${topRising.volume}T.`,
          type: "opportunity"
        });
      }
      
      if (decliningCrops.length > 0) {
        const topDeclining = decliningCrops.sort((a, b) => b.percentage - a.percentage)[0];
        insights.push({
          title: `${topDeclining.crop} Price Alert`,
          description: `${topDeclining.crop} prices declining by ${topDeclining.percentage}% - consider strategic buying opportunities or diversification.`,
          type: "warning"
        });
      }

      // Seasonal insights
      const currentMonth = new Date().getMonth();
      if (currentMonth >= 3 && currentMonth <= 8) {
        insights.push({
          title: "Yala Season Active",
          description: "Prime time for rice cultivation and short-term crops. Monsoon support available for irrigation planning.",
          type: "growth"
        });
      } else {
        insights.push({
          title: "Maha Season Preparation",
          description: "Ideal period for tea and tree crop management. Plan for northeast monsoon cultivation strategies.",
          type: "growth"
        });
      }

      // Market timing insight
      const activeMarkets = marketTrends.filter(crop => crop.status === 'Active Trading').length;
      if (activeMarkets > 0) {
        insights.push({
          title: "Active Trading Window",
          description: `${activeMarkets} markets currently active. Optimal time for price negotiations and bulk transactions.`,
          type: "opportunity"
        });
      }

      return insights.slice(0, 3); // Return top 3 insights
    };

    const insights = generateBusinessInsights();

    // PDF Report Generation Function
    const generatePDFReport = async () => {
      try {
        // Create new PDF document
        const doc = new jsPDF({
          orientation: 'portrait',
          unit: 'mm',
          format: 'a4'
        });
        
        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();
        
        // Company information from environment variables
        const companyName = import.meta.env.VITE_APP_NAME || 'AgriManager';
        const appDescription = import.meta.env.VITE_APP_DESCRIPTION || 'Agriculture Business Management System';
        const currentDate = new Date().toLocaleDateString();
        const currentTime = new Date().toLocaleTimeString();
        
        // Header Section
        doc.setFillColor(102, 126, 234); // Purple gradient color
        doc.rect(0, 0, pageWidth, 40, 'F');
        
        // Company Name
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(24);
        doc.setFont('helvetica', 'bold');
        doc.text(companyName, pageWidth / 2, 20, { align: 'center' });
        
        // App Description
        doc.setFontSize(12);
        doc.setFont('helvetica', 'normal');
        doc.text(appDescription, pageWidth / 2, 30, { align: 'center' });
        
        // Report Title
        doc.setTextColor(0, 0, 0);
        doc.setFontSize(18);
        doc.setFont('helvetica', 'bold');
        doc.text('Analytics Report', pageWidth / 2, 55, { align: 'center' });
        
        // Report Date
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.text(`Generated on: ${currentDate} at ${currentTime}`, pageWidth / 2, 65, { align: 'center' });
        
        let yPosition = 80;
        
        // Key Metrics Section
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(102, 126, 234);
        doc.text('Key Performance Metrics', 20, yPosition);
        yPosition += 15;
        
        // Add metrics as text (fallback if autoTable fails)
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(0, 0, 0);
        
        const metrics = [
          `Total Revenue: Rs. ${analyticsData.totalRevenue.toLocaleString()} (+${analyticsData.revenueGrowth}%)`,
          `Total Orders: ${analyticsData.totalOrders} (+${analyticsData.orderGrowth}%)`,
          `Active Products: ${analyticsData.totalProducts} (+${analyticsData.productGrowth}%)`,
          `Active Customers: ${analyticsData.totalCustomers} (+${analyticsData.customerGrowth}%)`
        ];
        
        metrics.forEach(metric => {
          doc.text(metric, 25, yPosition);
          yPosition += 8;
        });
        
        yPosition += 10;
        
        // Try using autoTable for better formatting
        try {
          const metricsData = [
            ['Metric', 'Value', 'Growth'],
            ['Total Revenue', `Rs. ${analyticsData.totalRevenue.toLocaleString()}`, `+${analyticsData.revenueGrowth}%`],
            ['Total Orders', analyticsData.totalOrders.toString(), `+${analyticsData.orderGrowth}%`],
            ['Active Products', analyticsData.totalProducts.toString(), `+${analyticsData.productGrowth}%`],
            ['Active Customers', analyticsData.totalCustomers.toString(), `+${analyticsData.customerGrowth}%`]
          ];
          
          autoTable(doc, {
            startY: yPosition,
            head: [metricsData[0]],
            body: metricsData.slice(1),
            theme: 'grid',
            headStyles: {
              fillColor: [102, 126, 234],
              textColor: [255, 255, 255],
              fontStyle: 'bold'
            },
            bodyStyles: {
              textColor: [0, 0, 0]
            },
            alternateRowStyles: {
              fillColor: [248, 250, 252]
            },
            margin: { left: 20, right: 20 }
          });
          
          yPosition = doc.lastAutoTable.finalY + 20;
        } catch (tableError) {
          console.log('AutoTable not available, using text format');
          yPosition += 20;
        }
        
        // Market Trends Section
        if (marketTrends.length > 0) {
          doc.setFontSize(14);
          doc.setFont('helvetica', 'bold');
          doc.setTextColor(102, 126, 234);
          doc.text('Sri Lankan Market Trends', 20, yPosition);
          yPosition += 15;
          
          doc.setFontSize(10);
          doc.setFont('helvetica', 'normal');
          doc.setTextColor(0, 0, 0);
          
          marketTrends.slice(0, 10).forEach(trend => {
            const trendText = `${trend.crop}: ${trend.price} (${trend.trend === 'up' ? '↗' : '↘'} ${trend.percentage}%)`;
            doc.text(trendText, 25, yPosition);
            yPosition += 8;
          });
          
          yPosition += 10;
          
          // Try autoTable for trends
          try {
            const trendsData = [
              ['Crop', 'Price', 'Trend', 'Change %', 'Volume (T)', 'Status']
            ];
            
            marketTrends.forEach(trend => {
              trendsData.push([
                trend.crop,
                trend.price,
                trend.trend === 'up' ? '↗ Up' : '↘ Down',
                `${trend.percentage}%`,
                trend.volume.toString(),
                trend.status
              ]);
            });
            
            autoTable(doc, {
              startY: yPosition,
              head: [trendsData[0]],
              body: trendsData.slice(1),
              theme: 'grid',
              headStyles: {
                fillColor: [102, 126, 234],
                textColor: [255, 255, 255],
                fontStyle: 'bold'
              },
              bodyStyles: {
                textColor: [0, 0, 0],
                fontSize: 9
              },
              alternateRowStyles: {
                fillColor: [248, 250, 252]
              },
              margin: { left: 20, right: 20 },
              columnStyles: {
                0: { cellWidth: 25 },
                1: { cellWidth: 30 },
                2: { cellWidth: 20 },
                3: { cellWidth: 20 },
                4: { cellWidth: 25 },
                5: { cellWidth: 30 }
              }
            });
            
            yPosition = doc.lastAutoTable.finalY + 20;
          } catch (tableError) {
            console.log('AutoTable for trends not available, using text format');
            yPosition += 20;
          }
        }
        
        // Business Insights Section
        if (insights.length > 0) {
          // Check if we need a new page
          if (yPosition > pageHeight - 60) {
            doc.addPage();
            yPosition = 20;
          }
          
          doc.setFontSize(14);
          doc.setFont('helvetica', 'bold');
          doc.setTextColor(102, 126, 234);
          doc.text('AI-Powered Business Insights', 20, yPosition);
          yPosition += 15;
          
          insights.forEach((insight, index) => {
            if (yPosition > pageHeight - 40) {
              doc.addPage();
              yPosition = 20;
            }
            
            // Insight title
            doc.setFontSize(12);
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(0, 0, 0);
            doc.text(`${index + 1}. ${insight.title}`, 25, yPosition);
            yPosition += 8;
            
            // Insight description
            doc.setFontSize(10);
            doc.setFont('helvetica', 'normal');
            doc.setTextColor(64, 64, 64);
            const splitText = doc.splitTextToSize(insight.description, pageWidth - 50);
            doc.text(splitText, 25, yPosition);
            yPosition += splitText.length * 5 + 10;
          });
        }
        
        // Footer
        const totalPages = doc.internal.getNumberOfPages();
        for (let i = 1; i <= totalPages; i++) {
          doc.setPage(i);
          doc.setFontSize(8);
          doc.setFont('helvetica', 'normal');
          doc.setTextColor(128, 128, 128);
          doc.text(`Page ${i} of ${totalPages}`, pageWidth - 30, pageHeight - 10);
          doc.text(`Generated by ${companyName}`, 20, pageHeight - 10);
        }
        
        // Save the PDF
        const fileName = `Analytics_Report_${currentDate.replace(/\//g, '-')}_${currentTime.replace(/:/g, '-')}.pdf`;
        doc.save(fileName);
        
        // Show success message
        alert('PDF report generated successfully!');
        
      } catch (error) {
        console.error('Error generating PDF report:', error);
        alert(`Error generating PDF report: ${error.message}`);
      }
    };

    return (
      <div className="analytics-content">
        <div className="analytics-header">
          <div className="header-content">
            <h1>Analytics Dashboard</h1>
            <p>Comprehensive insights into Sri Lankan agriculture market trends and platform performance</p>
          </div>
          <div className="header-actions">
            <button 
              className="generate-report-btn"
              onClick={generatePDFReport}
              title="Download PDF Report"
            >
              <FaDownload /> Generate Report
            </button>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="analytics-metrics">
          <div className="metric-card">
            <div className="metric-icon revenue">
              <FaDollarSign />
            </div>
            <div className="metric-info">
              <h3>Rs. {analyticsData.totalRevenue.toLocaleString()}</h3>
              <p>Total Revenue</p>
              <span className="growth positive">+{analyticsData.revenueGrowth}%</span>
            </div>
          </div>
          
          <div className="metric-card">
            <div className="metric-icon orders">
              <FaShoppingCart />
            </div>
            <div className="metric-info">
              <h3>{analyticsData.totalOrders}</h3>
              <p>Total Orders</p>
              <span className="growth positive">+{analyticsData.orderGrowth}%</span>
            </div>
          </div>
          
          <div className="metric-card">
            <div className="metric-icon products">
              <FaBoxOpen />
            </div>
            <div className="metric-info">
              <h3>{analyticsData.totalProducts}</h3>
              <p>Active Products</p>
              <span className="growth positive">+{analyticsData.productGrowth}%</span>
            </div>
          </div>
          
          <div className="metric-card">
            <div className="metric-icon customers">
              <FaUsers />
            </div>
            <div className="metric-info">
              <h3>{analyticsData.totalCustomers}</h3>
              <p>Active Customers</p>
              <span className="growth positive">+{analyticsData.customerGrowth}%</span>
            </div>
          </div>
        </div>

        {/* Market Trends */}
        <div className="analytics-section">
          <div className="section-header">
            <div>
              <h2>Sri Lankan Market Trends</h2>
              <p>Real-time AI-generated agricultural commodity prices and trends</p>
              <div className="market-status">
                <span className={`status-indicator ${new Date().getHours() >= 6 && new Date().getHours() <= 18 ? 'active' : 'closed'}`}>
                  {new Date().getHours() >= 6 && new Date().getHours() <= 18 ? '🟢 Markets Open' : '🔴 Markets Closed'}
                </span>
                <span className="ai-badge">
                  <FaRobot /> AI-Powered
                </span>
              </div>
            </div>
            <div className="market-controls">
              <div className="last-updated">
                <FaClock /> Last updated: {lastUpdated.toLocaleTimeString()}
              </div>
              <button 
                className="refresh-btn"
                onClick={generateRealTimeMarketData}
                disabled={isGeneratingData}
              >
                {isGeneratingData ? (
                  <>
                    <FaSpinner className="spinning" /> Generating...
                  </>
                ) : (
                  <>
                    <FaSync /> Refresh Data
                  </>
                )}
              </button>
            </div>
          </div>
          
          {isGeneratingData && marketTrends.length === 0 ? (
            <div className="loading-market-data">
              <FaRobot className="ai-icon" />
              <h3>AI Market Analysis in Progress</h3>
              <p>Analyzing current market conditions and generating real-time data...</p>
              <div className="loading-bars">
                <div className="bar"></div>
                <div className="bar"></div>
                <div className="bar"></div>
                <div className="bar"></div>
              </div>
            </div>
          ) : (
            <div className="trends-grid">
              {marketTrends.map((item, index) => (
                <div key={index} className={`trend-card ${item.trend}`}>
                  <div className="trend-header">
                    <h4>{item.crop}</h4>
                    <span className={`trend-indicator ${item.trend}`}>
                      {item.trend === 'up' ? '↗' : '↘'} {item.percentage}%
                    </span>
                  </div>
                  <div className="trend-price">{item.price}</div>
                  <div className="trend-details">
                    <div className="trend-status">{item.status}</div>
                    <div className="trend-volume">Vol: {item.volume}T</div>
                    <div className="trend-time">Last: {item.lastTrade}</div>
                  </div>
                  {isGeneratingData && (
                    <div className="updating-overlay">
                      <FaSpinner className="spinning" />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Business Insights */}
        <div className="analytics-section">
          <div className="section-header">
            <h2>Business Insights</h2>
            <p>AI-powered recommendations for your agriculture business</p>
          </div>
          
          <div className="insights-grid">
            {insights.map((insight, index) => (
              <div key={index} className={`insight-card ${insight.type}`}>
                <div className="insight-header">
                  <div className={`insight-icon ${insight.type}`}>
                    {insight.type === 'opportunity' && <FaChartLine />}
                    {insight.type === 'growth' && <FaStore />}
                    {insight.type === 'warning' && <FaClock />}
                  </div>
                  <h4>{insight.title}</h4>
                </div>
                <p>{insight.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Agriculture Assistant Prompt */}
        <div className="analytics-section">
          <div className="chatbot-promotion">
            <div className="chatbot-promo-content">
              <div className="promo-icon">
                🌾
              </div>
              <div className="promo-text">
                <h3>Need Agriculture Advice?</h3>
                <p>Chat with our Sri Lankan Agriculture Assistant for personalized farming tips, market insights, and business strategies.</p>
              </div>
            </div>
            <div className="promo-action">
              <span className="chat-hint">Look for the chat button in the bottom right! →</span>
            </div>
          </div>
        </div>

        {/* Chatbot Integration */}
        <AgriChatbot />
      </div>
    );
  };

  const PlaceholderContent = ({ title }) => (
    <div className="placeholder-content">
      <div className="placeholder-header">
        <h1>{title}</h1>
        <p>This section is under development</p>
      </div>
      <div className="placeholder-card">
        <div className="placeholder-icon">
          <FaCog />
        </div>
        <h3>Coming Soon</h3>
        <p>We're working on bringing you the best {title.toLowerCase()} management experience.</p>
      </div>
    </div>
  );

  const AdminManagement = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');

    const filteredAdmins = admins.filter(adminUser => {
      const matchesSearch = (adminUser.firstName + ' ' + adminUser.lastName).toLowerCase().includes(searchTerm.toLowerCase()) ||
                           (adminUser.email || '').toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = filterStatus === 'all' || 
                           (filterStatus === 'active' && adminUser.isActive) ||
                           (filterStatus === 'inactive' && !adminUser.isActive);
      return matchesSearch && matchesStatus;
    });

    const handleEditAdminChange = (field, value) => {
      setEditAdminData(prev => ({
        ...prev,
        [field]: value
      }));
    };

    const handleNewAdminChange = (field, value) => {
      setNewAdminData(prev => ({
        ...prev,
        [field]: value
      }));
    };

    const startEditingAdmin = (adminUser) => {
      setIsEditingAdmin(true);
      setEditAdminData({ ...adminUser });
      setSelectedAdmin(adminUser);
      setAdminModalOpen(true);
    };

    const cancelEditingAdmin = () => {
      setIsEditingAdmin(false);
      setEditAdminData({});
      setSelectedAdmin(null);
      setAdminModalOpen(false);
    };

    const handleUpdateAdmin = async () => {
      try {
        setAdminUpdateLoading(true);
        const token = localStorage.getItem('adminToken');
        const response = await fetch(`http://localhost:5000/api/admin/users/${selectedAdmin._id}`, {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          credentials: 'include',
          body: JSON.stringify(editAdminData)
        });

        if (response.ok) {
          const updatedAdmin = await response.json();
          setAdmins(prev => prev.map(adminUser => 
            adminUser._id === selectedAdmin._id ? updatedAdmin.admin : adminUser
          ));
          cancelEditingAdmin();
          alert('Admin updated successfully!');
        } else {
          const errorData = await response.json();
          alert(`Failed to update admin: ${errorData.message}`);
        }
      } catch (error) {
        console.error('Error updating admin:', error);
        alert('Error updating admin');
      } finally {
        setAdminUpdateLoading(false);
      }
    };

    const handleDeleteAdmin = async (adminId) => {
      if (adminId === admin._id) {
        alert('You cannot delete your own admin account!');
        return;
      }

      if (window.confirm('Are you sure you want to delete this admin? This action cannot be undone.')) {
        try {
          const token = localStorage.getItem('adminToken');
          const response = await fetch(`http://localhost:5000/api/admin/users/${adminId}`, {
            method: 'DELETE',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            },
            credentials: 'include'
          });

          if (response.ok) {
            setAdmins(prev => prev.filter(adminUser => adminUser._id !== adminId));
            alert('Admin deleted successfully!');
          } else {
            const errorData = await response.json();
            alert(`Failed to delete admin: ${errorData.message}`);
          }
        } catch (error) {
          console.error('Error deleting admin:', error);
          alert('Error deleting admin');
        }
      }
    };

    const handleAddAdmin = async () => {
      try {
        setAddAdminLoading(true);
        const token = localStorage.getItem('adminToken');
        const response = await fetch('http://localhost:5000/api/admin/register', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          credentials: 'include',
          body: JSON.stringify(newAdminData)
        });

        if (response.ok) {
          const result = await response.json();
          setAdmins(prev => [...prev, result.admin]);
          setIsAddingAdmin(false);
          setNewAdminData({
            firstName: '',
            lastName: '',
            email: '',
            password: '',
            phone: '',
            address: '',
            role: 'admin'
          });
          alert('Admin added successfully!');
        } else {
          const errorData = await response.json();
          alert(`Failed to add admin: ${errorData.message}`);
        }
      } catch (error) {
        console.error('Error adding admin:', error);
        alert('Error adding admin');
      } finally {
        setAddAdminLoading(false);
      }
    };

    return (
      <div className="seller-management">
        <div className="seller-header">
          <div className="header-content">
            <h1>Admin Management</h1>
            <p>Manage administrator accounts and permissions</p>
          </div>
          <button 
            className="add-seller-btn"
            onClick={() => setIsAddingAdmin(true)}
          >
            <FaPlus /> Add New Admin
          </button>
        </div>

        <div className="seller-controls">
          <div className="search-filter-controls">
            <div className="search-box">
              <FaSearch className="search-icon" />
              <input
                type="text"
                placeholder="Search admins by name or email..."
                value={searchTerm}
                onChange={(e) => handleSearchInputChange(e.target.value, setSearchTerm, true)}
                className="search-input"
              />
            </div>
            <div className="filter-controls">
              <FaFilter className="filter-icon" />
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="filter-select"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>
        </div>

        <div className="seller-list">
          {adminsLoading ? (
            <div className="loading-container">
              <div className="loading-spinner"></div>
              <p>Loading admins...</p>
            </div>
          ) : filteredAdmins.length > 0 ? (
            <div className="seller-grid">
              {filteredAdmins.map((adminUser) => (
                <div key={adminUser._id} className="seller-card">
                  <div className="seller-card-header">
                    <div className="seller-avatar">
                      {adminUser.profileImage ? (
                        <img src={adminUser.profileImage} alt="Admin" />
                      ) : (
                        <span>{adminUser.firstName?.charAt(0)}{adminUser.lastName?.charAt(0)}</span>
                      )}
                    </div>
                    <div className="seller-info">
                      <h3>{adminUser.firstName} {adminUser.lastName}</h3>
                      <p className="seller-email">{adminUser.email}</p>
                      <span className={`seller-status ${adminUser.isActive ? 'active' : 'inactive'}`}>
                        {adminUser.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    <div className="seller-actions">
                      <button
                        className="action-btn view-btn"
                        onClick={() => {
                          setSelectedAdmin(adminUser);
                          setAdminModalOpen(true);
                        }}
                        title="View Details"
                      >
                        <FaEye />
                      </button>
                      <button
                        className="action-btn edit-btn"
                        onClick={() => startEditingAdmin(adminUser)}
                        title="Edit Admin"
                      >
                        <FaEdit />
                      </button>
                      {adminUser._id !== admin._id && (
                        <button
                          className="action-btn delete-btn"
                          onClick={() => handleDeleteAdmin(adminUser._id)}
                          title="Delete Admin"
                        >
                          <FaTrash />
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="seller-card-body">
                    <div className="seller-details">
                      <div className="detail-item">
                        <span className="detail-label">Role:</span>
                        <span className="detail-value">{adminUser.role === 'super_admin' ? 'Super Admin' : 'Admin'}</span>
                      </div>
                      <div className="detail-item">
                        <span className="detail-label">Phone:</span>
                        <span className="detail-value">{adminUser.phone || 'N/A'}</span>
                      </div>
                      <div className="detail-item">
                        <span className="detail-label">Joined:</span>
                        <span className="detail-value">{new Date(adminUser.createdAt).toLocaleDateString()}</span>
                      </div>
                      <div className="detail-item">
                        <span className="detail-label">Last Login:</span>
                        <span className="detail-value">
                          {adminUser.lastLogin ? new Date(adminUser.lastLogin).toLocaleDateString() : 'Never'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="no-sellers">
              <FaUsers size={64} />
              <h3>No Admins Found</h3>
              <p>No administrators match your search criteria.</p>
            </div>
          )}
        </div>

        {/* Admin Modal */}
        {adminModalOpen && selectedAdmin && (
          <div className="modal-overlay" onClick={() => !isEditingAdmin && setAdminModalOpen(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2>{isEditingAdmin ? 'Edit Admin' : 'Admin Details'}</h2>
                <button 
                  className="modal-close"
                  onClick={() => isEditingAdmin ? cancelEditingAdmin() : setAdminModalOpen(false)}
                >
                  <FaTimes />
                </button>
              </div>
              <div className="modal-body">
                <div className="detail-section">
                  <h4>Personal Information</h4>
                  <div className="detail-grid">
                    <div className="detail-item">
                      <label>First Name</label>
                      {isEditingAdmin ? (
                        <input
                          type="text"
                          value={editAdminData.firstName || ''}
                          onChange={(e) => handleEditAdminChange('firstName', e.target.value)}
                        />
                      ) : (
                        <span>{selectedAdmin.firstName}</span>
                      )}
                    </div>
                    <div className="detail-item">
                      <label>Last Name</label>
                      {isEditingAdmin ? (
                        <input
                          type="text"
                          value={editAdminData.lastName || ''}
                          onChange={(e) => handleEditAdminChange('lastName', e.target.value)}
                        />
                      ) : (
                        <span>{selectedAdmin.lastName}</span>
                      )}
                    </div>
                    <div className="detail-item">
                      <label>Email</label>
                      {isEditingAdmin ? (
                        <input
                          type="email"
                          value={editAdminData.email || ''}
                          onChange={(e) => handleEditAdminChange('email', e.target.value)}
                        />
                      ) : (
                        <span>{selectedAdmin.email}</span>
                      )}
                    </div>
                    <div className="detail-item">
                      <label>Phone</label>
                      {isEditingAdmin ? (
                        <input
                          type="text"
                          value={editAdminData.phone || ''}
                          onChange={(e) => handleEditAdminChange('phone', e.target.value)}
                        />
                      ) : (
                        <span>{selectedAdmin.phone || 'Not provided'}</span>
                      )}
                    </div>
                    <div className="detail-item">
                      <label>Role</label>
                      {isEditingAdmin ? (
                        <select
                          value={editAdminData.role || 'admin'}
                          onChange={(e) => handleEditAdminChange('role', e.target.value)}
                        >
                          <option value="admin">Admin</option>
                          <option value="super_admin">Super Admin</option>
                        </select>
                      ) : (
                        <span>{selectedAdmin.role === 'super_admin' ? 'Super Admin' : 'Admin'}</span>
                      )}
                    </div>
                    <div className="detail-item">
                      <label>Status</label>
                      {isEditingAdmin ? (
                        <select
                          value={editAdminData.isActive ? 'active' : 'inactive'}
                          onChange={(e) => handleEditAdminChange('isActive', e.target.value === 'active')}
                        >
                          <option value="active">Active</option>
                          <option value="inactive">Inactive</option>
                        </select>
                      ) : (
                        <span className={`status-badge ${selectedAdmin.isActive ? 'active' : 'inactive'}`}>
                          {selectedAdmin.isActive ? 'Active' : 'Inactive'}
                        </span>
                      )}
                    </div>
                  </div>
                  {isEditingAdmin && (
                    <div className="detail-item full-width">
                      <label>Address</label>
                      <textarea
                        value={editAdminData.address || ''}
                        onChange={(e) => handleEditAdminChange('address', e.target.value)}
                        rows="3"
                      />
                    </div>
                  )}
                </div>
                
                {isEditingAdmin && (
                  <div className="modal-actions">
                    <button 
                      className="btn-cancel"
                      onClick={cancelEditingAdmin}
                    >
                      Cancel
                    </button>
                    <button 
                      className="btn-save"
                      onClick={handleUpdateAdmin}
                      disabled={adminUpdateLoading}
                    >
                      {adminUpdateLoading ? 'Saving...' : 'Save Changes'}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Add Admin Modal */}
        {isAddingAdmin && (
          <div className="modal-overlay" onClick={() => setIsAddingAdmin(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2>Add New Admin</h2>
                <button 
                  className="modal-close"
                  onClick={() => setIsAddingAdmin(false)}
                >
                  <FaTimes />
                </button>
              </div>
              <div className="modal-body">
                <div className="detail-section">
                  <h4>Admin Information</h4>
                  <div className="detail-grid">
                    <div className="detail-item">
                      <label>First Name *</label>
                      <input
                        type="text"
                        value={newAdminData.firstName}
                        onChange={(e) => handleNewAdminChange('firstName', e.target.value)}
                        required
                      />
                    </div>
                    <div className="detail-item">
                      <label>Last Name *</label>
                      <input
                        type="text"
                        value={newAdminData.lastName}
                        onChange={(e) => handleNewAdminChange('lastName', e.target.value)}
                        required
                      />
                    </div>
                    <div className="detail-item">
                      <label>Email *</label>
                      <input
                        type="email"
                        value={newAdminData.email}
                        onChange={(e) => handleNewAdminChange('email', e.target.value)}
                        required
                      />
                    </div>
                    <div className="detail-item">
                      <label>Password *</label>
                      <input
                        type="password"
                        value={newAdminData.password}
                        onChange={(e) => handleNewAdminChange('password', e.target.value)}
                        required
                      />
                    </div>
                    <div className="detail-item">
                      <label>Phone</label>
                      <input
                        type="text"
                        value={newAdminData.phone}
                        onChange={(e) => handleNewAdminChange('phone', e.target.value)}
                      />
                    </div>
                    <div className="detail-item">
                      <label>Role</label>
                      <select
                        value={newAdminData.role}
                        onChange={(e) => handleNewAdminChange('role', e.target.value)}
                      >
                        <option value="admin">Admin</option>
                        <option value="super_admin">Super Admin</option>
                      </select>
                    </div>
                  </div>
                  <div className="detail-item full-width">
                    <label>Address</label>
                    <textarea
                      value={newAdminData.address}
                      onChange={(e) => handleNewAdminChange('address', e.target.value)}
                      rows="3"
                    />
                  </div>
                </div>
                
                <div className="modal-actions">
                  <button 
                    className="btn-cancel"
                    onClick={() => setIsAddingAdmin(false)}
                  >
                    Cancel
                  </button>
                  <button 
                    className="btn-save"
                    onClick={handleAddAdmin}
                    disabled={addAdminLoading || !newAdminData.firstName || !newAdminData.lastName || !newAdminData.email || !newAdminData.password}
                  >
                    {addAdminLoading ? 'Adding...' : 'Add Admin'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  const SellerManagement = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    const [selectedSeller, setSelectedSeller] = useState(null);
    const [isEditingSeller, setIsEditingSeller] = useState(false);
    const [editSellerData, setEditSellerData] = useState({});
    const [sellerUpdateLoading, setSellerUpdateLoading] = useState(false);

    const filteredSellers = sellers.filter(seller => {
      const matchesSearch = (seller.fullName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                           (seller.businessName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                           (seller.email || '').toLowerCase().includes(searchTerm.toLowerCase());
      const sellerStatus = getSellerDisplayStatus(seller);
      const matchesStatus = filterStatus === 'all' || sellerStatus === filterStatus;
      return matchesSearch && matchesStatus;
    });

    const getStatusColor = (status) => {
      switch (status) {
        case 'active': return '#10b981';
        case 'inactive': return '#f59e0b';
        case 'pending': return '#3b82f6';
        case 'suspended': return '#ef4444';
        default: return '#6b7280';
      }
    };

    const handleEditSellerChange = (field, value) => {
      setEditSellerData(prev => ({
        ...prev,
        [field]: value
      }));
    };

    const startEditingSeller = (seller) => {
      setIsEditingSeller(true);
      setEditSellerData({ ...seller });
      setSelectedSeller(seller);
    };

    const cancelEditingSeller = () => {
      setIsEditingSeller(false);
      setEditSellerData({});
      setSelectedSeller(null);
    };

    const handleUpdateSeller = async () => {
      try {
        setSellerUpdateLoading(true);
        const response = await fetch(`${API_BASE_URL}/api/admin/users/${selectedSeller._id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          },
          body: JSON.stringify(editSellerData)
        });

        if (response.ok) {
          const updatedSeller = await response.json();
          setSellers(prev => prev.map(seller => 
            seller._id === selectedSeller._id ? updatedSeller : seller
          ));
          setSelectedSeller(updatedSeller);
          setIsEditingSeller(false);
          alert('Seller updated successfully!');
        } else {
          throw new Error('Failed to update seller');
        }
      } catch (error) {
        console.error('Error updating seller:', error);
        alert('Error updating seller. Please try again.');
      } finally {
        setSellerUpdateLoading(false);
      }
    };

    return (
      <div className="seller-management">
        <div className="dashboard-header">
          <h2>Seller Management</h2>
          <div className="total-count">Total Sellers: {sellers.length}</div>
        </div>
        
        {/* Search and Filter Controls */}
        <div className="controls-section">
          <div className="search-box">
            <FaSearch className="search-icon" />
            <input
              type="text"
              placeholder="Search sellers by name, email, or business..."
              value={searchTerm}
              onChange={(e) => handleSearchInputChange(e.target.value, setSearchTerm, true)}
              className="search-input"
            />
          </div>
          <div className="filter-controls">
            <select 
              value={filterStatus} 
              onChange={(e) => setFilterStatus(e.target.value)}
              className="filter-select"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="pending">Pending</option>
              <option value="suspended">Suspended</option>
            </select>
          </div>
        </div>

        {/* Sellers Grid */}
        <div className="sellers-grid">
          {sellersLoading ? (
            <div className="loading-state">
              <div className="loading-spinner-elegant"></div>
              <p>Loading sellers...</p>
            </div>
          ) : filteredSellers.length === 0 ? (
            <div className="empty-state">
              <FaStore className="empty-icon" />
              <h3>No sellers found</h3>
              <p>No sellers match your current search criteria</p>
            </div>
          ) : (
            filteredSellers.map(seller => (
              <div key={seller._id} className="seller-card">
                <div className="seller-card-header">
                  <div className="seller-avatar">
                    <span>{(seller.fullName || 'S').charAt(0)}{(seller.businessName || '').charAt(0)}</span>
                  </div>
                  <div className="seller-info">
                    <h3 className="seller-name">{seller.fullName || 'Unknown Seller'}</h3>
                    <p className="seller-email">{seller.email || ''}</p>
                    {seller.businessName && (
                      <p className="business-name">
                        <FaStore className="business-icon" />
                        {seller.businessName}
                      </p>
                    )}
                  </div>
                  <div className="card-actions">
                    <button 
                      className="btn btn-primary"
                      onClick={() => setSelectedSeller(seller)}
                      title="View Details"
                    >
                      <FaEye />
                    </button>
                    <button 
                      className="btn btn-edit"
                      onClick={() => startEditingSeller(seller)}
                      title="Edit Seller"
                    >
                      <FaEdit />
                    </button>
                  </div>
                </div>

                <div className="seller-card-details">
                  <div className="detail-row">
                    <FaPhone className="detail-icon" />
                    <span>{seller.phone || 'Not provided'}</span>
                  </div>
                  <div className="detail-row">
                    <FaMapMarkerAlt className="detail-icon" />
                    <span>{seller.address || 'Not provided'}</span>
                  </div>
                  <div className="detail-row">
                    <FaCalendarAlt className="detail-icon" />
                    <span>Joined {seller.createdAt ? new Date(seller.createdAt).toLocaleDateString() : 'Unknown'}</span>
                  </div>
                  <div className="detail-row">
                    <FaIndustry className="detail-icon" />
                    <span>{seller.businessType || 'Not specified'}</span>
                  </div>
                  <div className="detail-row">
                    <FaUser className="detail-icon" />
                    <span>{seller.businessLicense || 'No license provided'}</span>
                  </div>
                </div>

                <div className="seller-card-footer">
                  <div className="status-badges">
                    <span className={`status-badge ${seller.isActive ? 'status-active' : 'status-inactive'}`}>
                      {seller.isActive ? 'Active' : 'Inactive'}
                    </span>
                    <span className={`status-badge status-${seller.verificationStatus || 'pending'}`}>
                      {seller.verificationStatus || 'Pending'}
                    </span>
                  </div>
                  <div className="user-stats">
                    <div className="stat">
                      <span className="stat-value">{seller.productCount || 0}</span>
                      <span className="stat-label">Products</span>
                    </div>
                    <div className="stat">
                      <span className="stat-value">${(seller.revenue || 0).toLocaleString()}</span>
                      <span className="stat-label">Revenue</span>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Statistics Summary */}
        <div className="stats-summary">
          <div className="summary-card">
            <div className="summary-icon active">
              <FaUserCheck />
            </div>
            <div className="summary-content">
              <h4>{sellers.filter(s => getSellerDisplayStatus(s) === 'active').length}</h4>
              <p>Active Sellers</p>
            </div>
          </div>
          
          <div className="summary-card">
            <div className="summary-icon pending">
              <FaUserShield />
            </div>
            <div className="summary-content">
              <h4>{sellers.filter(s => getSellerDisplayStatus(s) === 'pending').length}</h4>
              <p>Pending Approval</p>
            </div>
          </div>
          
          <div className="summary-card">
            <div className="summary-icon suspended">
              <FaUserTimes />
            </div>
            <div className="summary-content">
              <h4>{sellers.filter(s => getSellerDisplayStatus(s) === 'suspended').length}</h4>
              <p>Suspended Sellers</p>
            </div>
          </div>
          
          <div className="summary-card">
            <div className="summary-icon total">
              <FaStore />
            </div>
            <div className="summary-content">
              <h4>{sellers.length}</h4>
              <p>Total Sellers</p>
            </div>
          </div>
        </div>

        {/* Edit Seller Modal */}
        {isEditingSeller && selectedSeller && (
          <div className="modal-overlay" onClick={cancelEditingSeller}>
            <div className="modal-content seller-modal" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h3>Edit Seller</h3>
                <div className="header-actions">
                  <button 
                    className="btn btn-success btn-sm"
                    onClick={handleUpdateSeller}
                    disabled={sellerUpdateLoading}
                  >
                    {sellerUpdateLoading ? 'Saving...' : 'Save Changes'}
                  </button>
                  <button 
                    className="btn btn-secondary btn-sm"
                    onClick={cancelEditingSeller}
                    disabled={sellerUpdateLoading}
                  >
                    Cancel
                  </button>
                  <button 
                    className="modal-close"
                    onClick={cancelEditingSeller}
                  >
                    <FaTimes />
                  </button>
                </div>
              </div>
              <div className="modal-body">
                <div className="seller-details">
                  <div className="detail-section">
                    <h4>Personal Information</h4>
                    <div className="detail-grid">
                      <div className="detail-item">
                        <label>First Name:</label>
                        <input
                          type="text"
                          value={editSellerData.firstName || ''}
                          onChange={(e) => handleEditSellerChange('firstName', e.target.value)}
                          className="edit-input"
                        />
                      </div>
                      <div className="detail-item">
                        <label>Last Name:</label>
                        <input
                          type="text"
                          value={editSellerData.lastName || ''}
                          onChange={(e) => handleEditSellerChange('lastName', e.target.value)}
                          className="edit-input"
                        />
                      </div>
                      <div className="detail-item">
                        <label>Email:</label>
                        <input
                          type="email"
                          value={editSellerData.email || ''}
                          onChange={(e) => handleEditSellerChange('email', e.target.value)}
                          className="edit-input"
                        />
                      </div>
                      <div className="detail-item">
                        <label>Phone:</label>
                        <input
                          type="tel"
                          value={editSellerData.phone || ''}
                          onChange={(e) => handleEditSellerChange('phone', e.target.value)}
                          className="edit-input"
                        />
                      </div>
                      <div className="detail-item">
                        <label>Address:</label>
                        <textarea
                          value={editSellerData.address || ''}
                          onChange={(e) => handleEditSellerChange('address', e.target.value)}
                          className="edit-input"
                          rows="2"
                        />
                      </div>
                    </div>
                  </div>
                  
                  <div className="detail-section">
                    <h4>Business Information</h4>
                    <div className="detail-grid">
                      <div className="detail-item">
                        <label>Business Name:</label>
                        <input
                          type="text"
                          value={editSellerData.businessName || ''}
                          onChange={(e) => handleEditSellerChange('businessName', e.target.value)}
                          className="edit-input"
                        />
                      </div>
                      <div className="detail-item">
                        <label>Business License:</label>
                        <input
                          type="text"
                          value={editSellerData.businessLicense || ''}
                          onChange={(e) => handleEditSellerChange('businessLicense', e.target.value)}
                          className="edit-input"
                        />
                      </div>
                      <div className="detail-item">
                        <label>Business Type:</label>
                        <select
                          value={editSellerData.businessType || 'farm'}
                          onChange={(e) => handleEditSellerChange('businessType', e.target.value)}
                          className="edit-input"
                        >
                          <option value="farm">Farm</option>
                          <option value="agriculture_business">Agriculture Business</option>
                          <option value="distributor">Distributor</option>
                          <option value="cooperative">Cooperative</option>
                        </select>
                      </div>
                      <div className="detail-item">
                        <label>Farm Size (acres):</label>
                        <input
                          type="number"
                          value={editSellerData.farmSize || ''}
                          onChange={(e) => handleEditSellerChange('farmSize', e.target.value)}
                          className="edit-input"
                          min="0"
                          step="0.1"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="detail-section">
                    <h4>Status & Verification</h4>
                    <div className="detail-grid">
                      <div className="detail-item">
                        <label>Account Status:</label>
                        <select
                          value={editSellerData.isActive ? 'active' : 'inactive'}
                          onChange={(e) => handleEditSellerChange('isActive', e.target.value === 'active')}
                          className="edit-input"
                        >
                          <option value="active">Active</option>
                          <option value="inactive">Inactive</option>
                        </select>
                      </div>
                      <div className="detail-item">
                        <label>Verification Status:</label>
                        <select
                          value={editSellerData.verificationStatus || 'pending'}
                          onChange={(e) => handleEditSellerChange('verificationStatus', e.target.value)}
                          className="edit-input"
                        >
                          <option value="pending">Pending</option>
                          <option value="approved">Approved</option>
                          <option value="rejected">Rejected</option>
                          <option value="under_review">Under Review</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  const BuyerManagement = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');

    const filteredBuyers = buyers.filter(buyer => {
      const matchesSearch = buyer.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           buyer.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           buyer.email.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = filterStatus === 'all' || buyer.status === filterStatus;
      return matchesSearch && matchesStatus;
    });

    const getStatusColor = (status) => {
      switch (status) {
        case 'active': return '#10b981';
        case 'inactive': return '#f59e0b';
        case 'suspended': return '#ef4444';
        default: return '#6b7280';
      }
    };

    return (
      <div className="buyer-management-container">
        {/* Header Section */}
        <div className="buyer-header">
          <div className="header-content">
            <div className="header-left">
              <h1 className="page-title">
                <FaUserFriends className="title-icon" />
                Buyer Management
              </h1>
              <p className="page-description">Manage and monitor all registered buyers</p>
            </div>
            <div className="header-stats">
              <div className="stat-card mini">
                <div className="stat-number">{buyers.length}</div>
                <div className="stat-label">Total Buyers</div>
              </div>
              <div className="stat-card mini">
                <div className="stat-number">{buyers.filter(b => b.status === 'active').length}</div>
                <div className="stat-label">Active</div>
              </div>
            </div>
          </div>
        </div>

        {/* Controls Section */}
        <div className="controls-section">
          <div className="search-filter-container">
            <div className="search-input-wrapper">
              <FaSearch className="search-icon" />
              <input
                type="text"
                id="buyer-search"
                name="buyer-search"
                placeholder="Search buyers by name or email..."
                value={searchTerm}
                onChange={(e) => handleSearchInputChange(e.target.value, setSearchTerm, true)}
                className="search-input-elegant"
              />
            </div>
            <div className="filter-wrapper">
              <select 
                value={filterStatus} 
                onChange={(e) => setFilterStatus(e.target.value)}
                className="status-filter-elegant"
                id="buyer-status-filter"
                name="buyer-status-filter"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="suspended">Suspended</option>
              </select>
            </div>
          </div>
        </div>

        {/* Buyers Grid */}
        <div className="buyers-grid">
          {buyersLoading ? (
            <div className="loading-state">
              <div className="loading-spinner-elegant"></div>
              <p>Loading buyers...</p>
            </div>
          ) : filteredBuyers.length === 0 ? (
            <div className="empty-state">
              <FaUsers className="empty-icon" />
              <h3>No buyers found</h3>
              <p>No buyers match your current search criteria</p>
            </div>
          ) : (
            filteredBuyers.map(buyer => (
              <div key={buyer._id} className="buyer-card">
                <div className="buyer-card-header">
                  <div className="buyer-avatar">
                    <span>{(buyer.firstName || '').charAt(0)}{(buyer.lastName || '').charAt(0)}</span>
                  </div>
                  <div className="buyer-info">
                    <h3 className="buyer-name">{buyer.firstName || ''} {buyer.lastName || ''}</h3>
                    <p className="buyer-email">{buyer.email || ''}</p>
                  </div>
                  <div 
                    className="status-indicator"
                    style={{ backgroundColor: getStatusColor(buyer.status) }}
                  >
                    <span className="status-text">
                      {(buyer.status || 'active').charAt(0).toUpperCase() + (buyer.status || 'active').slice(1)}
                    </span>
                  </div>
                </div>

                <div className="buyer-card-details">
                  <div className="detail-row">
                    <span className="detail-label">Phone:</span>
                    <span className="detail-value">{typeof buyer.phone === 'string' ? buyer.phone : (buyer.phone || 'Not provided')}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Joined:</span>
                    <span className="detail-value">{buyer.createdAt ? new Date(buyer.createdAt).toLocaleDateString() : 'Unknown'}</span>
                  </div>
                  <div className="detail-row">
                    <span className="detail-label">Orders:</span>
                    <span className="detail-value">{buyer.orderCount || 0}</span>
                  </div>
                </div>

                <div className="buyer-card-actions">
                  <button
                    onClick={() => setSelectedBuyer(buyer)}
                    className="action-btn primary"
                    title="View Details"
                  >
                    <FaEye />
                    <span>Details</span>
                  </button>
                  
                  {buyer.status === 'active' ? (
                    <button
                      onClick={() => handleBuyerStatusChange(buyer._id, 'inactive')}
                      className="action-btn warning"
                      title="Deactivate Buyer"
                    >
                      <FaUserMinus />
                    </button>
                  ) : (
                    <button
                      onClick={() => handleBuyerStatusChange(buyer._id, 'active')}
                      className="action-btn success"
                      title="Activate Buyer"
                    >
                      <FaUserCheck />
                    </button>
                  )}
                  
                  <button
                    onClick={() => handleBuyerStatusChange(buyer._id, 'suspended')}
                    className="action-btn danger"
                    title="Suspend Buyer"
                    disabled={buyer.status === 'suspended'}
                  >
                    <FaUserTimes />
                  </button>
                  
                  <button
                    onClick={() => handleDeleteBuyer(buyer._id)}
                    className="action-btn danger-outline"
                    title="Delete Buyer"
                  >
                    <FaTrash />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Statistics Summary */}
        <div className="stats-summary">
          <div className="summary-card">
            <div className="summary-icon active">
              <FaUserCheck />
            </div>
            <div className="summary-content">
              <h4>{buyers.filter(b => b.status === 'active').length}</h4>
              <p>Active Buyers</p>
            </div>
          </div>
          
          <div className="summary-card">
            <div className="summary-icon inactive">
              <FaUserMinus />
            </div>
            <div className="summary-content">
              <h4>{buyers.filter(b => b.status === 'inactive').length}</h4>
              <p>Inactive Buyers</p>
            </div>
          </div>
          
          <div className="summary-card">
            <div className="summary-icon suspended">
              <FaUserTimes />
            </div>
            <div className="summary-content">
              <h4>{buyers.filter(b => b.status === 'suspended').length}</h4>
              <p>Suspended Buyers</p>
            </div>
          </div>
          
          <div className="summary-card">
            <div className="summary-icon total">
              <FaUsers />
            </div>
            <div className="summary-content">
              <h4>{buyers.length}</h4>
              <p>Total Buyers</p>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Buyer Details Modal
  const BuyerDetailsModal = () => {
    if (!selectedBuyer) return null;

    const getStatusColor = (status) => {
      switch (status) {
        case 'active': return '#10b981';
        case 'inactive': return '#f59e0b';
        case 'suspended': return '#ef4444';
        default: return '#6b7280';
      }
    };

    const formatDate = (dateString) => {
      if (!dateString) return 'Not provided';
      try {
        return new Date(dateString).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        });
      } catch (error) {
        return 'Invalid date';
      }
    };

    const safeGetInitials = (firstName, lastName) => {
      const first = firstName || '';
      const last = lastName || '';
      return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase() || 'U';
    };

    const safeStringify = (value, isInput = false) => {
      if (value === null || value === undefined) return isInput ? '' : 'Not provided';
      if (typeof value === 'string') return value;
      if (typeof value === 'number') return value.toString();
      if (typeof value === 'object') {
        // If it's an object, try to extract meaningful information
        if (value.street || value.city || value.country) {
          // It's likely an address object
          const parts = [];
          if (value.street) parts.push(value.street);
          if (value.city) parts.push(value.city);
          if (value.state) parts.push(value.state);
          if (value.country) parts.push(value.country);
          return parts.join(', ') || (isInput ? '' : 'Not provided');
        }
        // For other objects, return a safe representation
        return isInput ? '' : (JSON.stringify(value) || 'Not provided');
      }
      return String(value) || (isInput ? '' : 'Not provided');
    };

    return (
      <div className="modal-overlay elegant" onClick={() => {
        setSelectedBuyer(null);
        setIsEditingBuyer(false);
        setEditBuyerData({});
      }}>
        <div className="modal-content buyer-modal" onClick={(e) => e.stopPropagation()}>
          {/* Modal Header */}
          <div className="modal-header elegant">
            <div className="header-left">
              <div className="buyer-avatar-large">
                <span>{safeGetInitials(selectedBuyer.firstName, selectedBuyer.lastName)}</span>
              </div>
              <div className="header-info">
                <h2>{safeStringify(selectedBuyer.firstName)} {safeStringify(selectedBuyer.lastName)}</h2>
                <p className="buyer-id-display">ID: {safeStringify(selectedBuyer._id)}</p>
                <div 
                  className="status-badge-large"
                  style={{ backgroundColor: getStatusColor(selectedBuyer.status || 'active') }}
                >
                  {(selectedBuyer.status || 'active').charAt(0).toUpperCase() + (selectedBuyer.status || 'active').slice(1)}
                </div>
              </div>
            </div>
            <div className="header-actions">
              {!isEditingBuyer ? (
                <button
                  onClick={() => startEditingBuyer(selectedBuyer)}
                  className="edit-btn elegant"
                >
                  <FaEdit />
                  Edit
                </button>
              ) : (
                <div className="edit-actions">
                  <button 
                    onClick={handleUpdateBuyer} 
                    className="save-btn elegant"
                    disabled={buyerUpdateLoading}
                  >
                    <FaSave />
                    {buyerUpdateLoading ? 'Saving...' : 'Save'}
                  </button>
                  <button 
                    onClick={cancelEditingBuyer} 
                    className="cancel-btn elegant"
                    disabled={buyerUpdateLoading}
                  >
                    <FaTimes />
                    Cancel
                  </button>
                </div>
              )}
              <button 
                onClick={() => {
                  setSelectedBuyer(null);
                  setIsEditingBuyer(false);
                  setEditBuyerData({});
                }} 
                className="close-btn elegant"
              >
                <FaTimes />
              </button>
            </div>
          </div>

          {/* Modal Body */}
          <div className="modal-body elegant">
            {!isEditingBuyer ? (
              <div className="buyer-details-grid">
                <div className="detail-section">
                  <h3>Personal Information</h3>
                  <div className="detail-grid">
                    <div className="detail-item">
                      <label>First Name</label>
                      <span>{safeStringify(selectedBuyer.firstName)}</span>
                    </div>
                    <div className="detail-item">
                      <label>Last Name</label>
                      <span>{safeStringify(selectedBuyer.lastName)}</span>
                    </div>
                    <div className="detail-item">
                      <label>Email Address</label>
                      <span>{safeStringify(selectedBuyer.email)}</span>
                    </div>
                    <div className="detail-item">
                      <label>Phone Number</label>
                      <span>{safeStringify(selectedBuyer.phone)}</span>
                    </div>
                    <div className="detail-item">
                      <label>Address</label>
                      <span>{safeStringify(selectedBuyer.address)}</span>
                    </div>
                    <div className="detail-item">
                      <label>Date of Birth</label>
                      <span>{formatDate(selectedBuyer.dateOfBirth)}</span>
                    </div>
                  </div>
                </div>

                <div className="detail-section">
                  <h3>Account Information</h3>
                  <div className="detail-grid">
                    <div className="detail-item">
                      <label>Registration Date</label>
                      <span>{formatDate(selectedBuyer.createdAt)}</span>
                    </div>
                    <div className="detail-item">
                      <label>Account Status</label>
                      <span 
                        className="status-display"
                        style={{ color: getStatusColor(selectedBuyer.status || 'active') }}
                      >
                        {(selectedBuyer.status || 'active').charAt(0).toUpperCase() + (selectedBuyer.status || 'active').slice(1)}
                      </span>
                    </div>
                    <div className="detail-item">
                      <label>Total Orders</label>
                      <span>{safeStringify(selectedBuyer.orderCount) || '0'}</span>
                    </div>
                    <div className="detail-item">
                      <label>Last Updated</label>
                      <span>{formatDate(selectedBuyer.updatedAt || selectedBuyer.createdAt)}</span>
                    </div>
                    <div className="detail-item">
                      <label>Total Spent</label>
                      <span>${(selectedBuyer.totalSpent || 0).toLocaleString()}</span>
                    </div>
                    <div className="detail-item">
                      <label>Account ID</label>
                      <span style={{ fontFamily: 'monospace', fontSize: '0.9rem' }}>{safeStringify(selectedBuyer._id)}</span>
                    </div>
                  </div>
                </div>

                <div className="detail-section full-width">
                  <h3>Activity Overview</h3>
                  <div className="activity-stats">
                    <div className="activity-stat">
                      <div className="stat-icon-small orders">
                        <FaShoppingBag />
                      </div>
                      <div className="stat-content-small">
                        <span className="stat-number">{safeStringify(selectedBuyer.orderCount) || '0'}</span>
                        <span className="stat-label">Orders Placed</span>
                      </div>
                    </div>
                    <div className="activity-stat">
                      <div className="stat-icon-small calendar">
                        <FaCalendarAlt />
                      </div>
                      <div className="stat-content-small">
                        <span className="stat-number">
                          {selectedBuyer.createdAt ? Math.floor((new Date() - new Date(selectedBuyer.createdAt)) / (1000 * 60 * 60 * 24)) : 0}
                        </span>
                        <span className="stat-label">Days Active</span>
                      </div>
                    </div>
                    <div className="activity-stat">
                      <div className="stat-icon-small orders">
                        <FaDollarSign />
                      </div>
                      <div className="stat-content-small">
                        <span className="stat-number">${(selectedBuyer.totalSpent || 0).toLocaleString()}</span>
                        <span className="stat-label">Total Spent</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="edit-form elegant">
                <div className="form-section">
                  <h3>Edit Buyer Information</h3>
                  <div className="form-grid">
                    <div className="form-group">
                      <label htmlFor="edit-buyer-firstName">First Name</label>
                      <input
                        type="text"
                        id="edit-buyer-firstName"
                        name="edit-buyer-firstName"
                        value={safeStringify(editBuyerData.firstName, true)}
                        onChange={(e) => handleEditBuyerChange('firstName', e.target.value)}
                        className="form-input elegant"
                        placeholder="Enter first name"
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="edit-buyer-lastName">Last Name</label>
                      <input
                        type="text"
                        id="edit-buyer-lastName"
                        name="edit-buyer-lastName"
                        value={safeStringify(editBuyerData.lastName, true)}
                        onChange={(e) => handleEditBuyerChange('lastName', e.target.value)}
                        className="form-input elegant"
                        placeholder="Enter last name"
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="edit-buyer-email">Email Address</label>
                      <input
                        type="email"
                        id="edit-buyer-email"
                        name="edit-buyer-email"
                        value={safeStringify(editBuyerData.email, true)}
                        onChange={(e) => handleEditBuyerChange('email', e.target.value)}
                        className="form-input elegant"
                        placeholder="Enter email address"
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="edit-buyer-phone">Phone Number</label>
                      <input
                        type="tel"
                        id="edit-buyer-phone"
                        name="edit-buyer-phone"
                        value={safeStringify(editBuyerData.phone, true)}
                        onChange={(e) => handleEditBuyerChange('phone', e.target.value)}
                        className="form-input elegant"
                        placeholder="Enter phone number"
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="edit-buyer-address">Address</label>
                      <input
                        type="text"
                        id="edit-buyer-address"
                        name="edit-buyer-address"
                        value={safeStringify(editBuyerData.address, true)}
                        onChange={(e) => handleEditBuyerChange('address', e.target.value)}
                        className="form-input elegant"
                        placeholder="Enter address"
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="edit-buyer-dateOfBirth">Date of Birth</label>
                      <input
                        type="date"
                        id="edit-buyer-dateOfBirth"
                        name="edit-buyer-dateOfBirth"
                        value={editBuyerData.dateOfBirth ? (typeof editBuyerData.dateOfBirth === 'string' ? editBuyerData.dateOfBirth.split('T')[0] : '') : ''}
                        onChange={(e) => handleEditBuyerChange('dateOfBirth', e.target.value)}
                        className="form-input elegant"
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="edit-buyer-status">Account Status</label>
                      <select
                        id="edit-buyer-status"
                        name="edit-buyer-status"
                        value={editBuyerData.status || 'active'}
                        onChange={(e) => handleEditBuyerChange('status', e.target.value)}
                        className="form-select elegant"
                      >
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                        <option value="suspended">Suspended</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderContent = () => {
    if (loading) {
      return (
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading dashboard...</p>
        </div>
      );
    }

    switch (activeTab) {
      case 'dashboard':
        return <DashboardContent />;
      case 'admins':
        return <AdminManagement />;
      case 'buyers':
        return <BuyerManagement />;
      case 'sellers':
        return <SellerManagement />;
      case 'products':
        return <PlaceholderContent title="Product Management" />;
      case 'orders':
        // return <PlaceholderContent title="Order Management" />;
        return <AdminOrders/>;
      case 'report':
        return <Reports/>;
      case 'complaint':
        return <AdminComplaintTable/>;
      case 'feedback':
        return <ManageFeedback/>;
      case 'analytics':
        return <AnalyticsContent />;
      case 'profile':
        return AdminProfileContent;
      case 'settings':
        return <PlaceholderContent title="Settings" />;
      default:
        return <DashboardContent />;
    }
  };

  return (
    <div className="admin-dashboard">
      {/* Sidebar */}
      <div className="admin-sidebar">
        <div className="sidebar-header">
          <div className="logo">
            <FaUserShield />
            <span>Admin Panel</span>
          </div>
        </div>

        <div className="admin-profile">
          <div className="profile-avatar">
            {admin.firstName.charAt(0)}{admin.lastName.charAt(0)}
          </div>
          <div className="profile-info">
            <h4>{admin.fullName}</h4>
            <p>{admin.role}</p>
          </div>
        </div>

        <nav className="sidebar-nav">
          {sidebarItems.map(item => (
            hasPermission(item.permission) && (
              <button
                key={item.id}
                className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
                onClick={() => setActiveTab(item.id)}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            )
          ))}
        </nav>

        <div className="sidebar-footer">
          <button className="logout-btn" onClick={handleLogout}>
            <FaSignOutAlt />
            <span>Logout</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="admin-main">
        <div className="main-header">
          <div className="header-left">
            <h2>Admin Dashboard</h2>
          </div>
          <div className="header-right">
            <button className="notification-btn">
              <FaBell />
              {notifications.length > 0 && (
                <span className="notification-badge">{notifications.length}</span>
              )}
            </button>
            <div className="admin-info">
              <span>Welcome, {admin.firstName}</span>
            </div>
          </div>
        </div>

        <div className="main-content">
          {renderContent()}
        </div>
      </div>

      {/* Buyer Details Modal */}
      <BuyerDetailsModal />
      
      {/* Toast Notification */}
      <Toast
        message={toast.message}
        type={toast.type}
        show={toast.show}
        onClose={hideToast}
      />
    </div>
  );
};

export default AdminDashboard;