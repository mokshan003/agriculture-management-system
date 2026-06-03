import React, { useState, useEffect } from "react";
import "./HomePage.css";
import {
  FaSeedling,
  FaTractor,
  FaLeaf,
  FaRobot,
  FaHandsHelping,
  FaBookOpen,
  FaTools,
  FaChartLine,
  FaCloud,
  FaMobile,
  FaUsers,
  FaAward,
  FaShieldAlt,
  FaBars,
  FaTimes,
  FaHome,
  FaInfoCircle,
  FaCog,
  FaPhone,
  FaSignInAlt,
  FaEnvelope,
  FaMapMarkerAlt,
  FaFacebook,
  FaTwitter,
  FaLinkedin,
  FaInstagram,
  FaArrowUp,
  FaChevronDown,
  FaUserShield,
  FaUserTie,
  FaShoppingCart,
} from "react-icons/fa";
import { Route, Routes } from "react-router-dom";
import FeedbackSection from "../Feedback/FeedbackSection";



export default function HomePage() {
  const [scrollY, setScrollY] = useState(0);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isLoginDropdownOpen, setIsLoginDropdownOpen] = useState(false);
  const [isRegisterDropdownOpen, setIsRegisterDropdownOpen] = useState(false);
  const [showLoginPage, setShowLoginPage] = useState(false);
  const [showRegisterPage, setShowRegisterPage] = useState(false);
  const [loginType, setLoginType] = useState('');
  const [registerType, setRegisterType] = useState('');

  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const toggleLoginDropdown = () => {
    setIsLoginDropdownOpen(!isLoginDropdownOpen);
    setIsRegisterDropdownOpen(false); // Close register dropdown when login opens
  };

  const toggleRegisterDropdown = () => {
    setIsRegisterDropdownOpen(!isRegisterDropdownOpen);
    setIsLoginDropdownOpen(false); // Close login dropdown when register opens
  };

  const handleLogin = (type) => {
    setLoginType(type);
    setShowLoginPage(true);
    setIsLoginDropdownOpen(false);
  };

  const handleRegister = (type) => {
    setRegisterType(type);
    setShowRegisterPage(true);
    setIsRegisterDropdownOpen(false);
  };

  const closeLoginPage = () => {
    setShowLoginPage(false);
    setLoginType('');
  };

  const closeRegisterPage = () => {
    setShowRegisterPage(false);
    setRegisterType('');
  };

  if (showLoginPage) {
    return <LoginPage loginType={loginType} onClose={closeLoginPage} />;
  }

  if (showRegisterPage) {
    return <RegisterPage registerType={registerType} onClose={closeRegisterPage} />;
  }

  return (
    <div className="modern-home">
      {/* Navigation Bar */}
      <nav className={`navbar ${isScrolled ? 'navbar-scrolled' : ''}`}>
        <div className="nav-container">
          {/* Logo */}
          <div className="nav-logo">
            <div className="logo-icon">
              <FaSeedling />
            </div>
            <div className="logo-text">
              <span className="logo-main">AgriConnect</span>
              <span className="logo-sub">Smart Agriculture</span>
            </div>
          </div>

          {/* Desktop Menu */}
          <div className="nav-menu">
            <a href="#home" className="nav-link active">
              <FaHome className="nav-icon" />
              Home
            </a>
            <a href="#about" className="nav-link">
              <FaInfoCircle className="nav-icon" />
              About
            </a>
            <a href="#services" className="nav-link">
              <FaCog className="nav-icon" />
              Services
            </a>
            <a href="#contact" className="nav-link">
              <FaPhone className="nav-icon" />
              Contact
            </a>
          </div>

          {/* Auth Buttons */}
          <div className="nav-auth">
            <div className="login-dropdown">
              <button className="nav-btn-secondary dropdown-trigger" onClick={toggleLoginDropdown}>
                Login
                <FaChevronDown className={`dropdown-arrow ${isLoginDropdownOpen ? 'open' : ''}`} />
              </button>
              <div className={`dropdown-menu ${isLoginDropdownOpen ? 'open' : ''}`}>
                <button className="dropdown-item" onClick={() => handleLogin('admin')}>
                  <FaUserShield className="dropdown-icon" />
                  Admin Login
                </button>
                <button className="dropdown-item" onClick={() => handleLogin('seller')}>
                  <FaUserTie className="dropdown-icon" />
                  Seller (Farmer) Login
                </button>
                <button className="dropdown-item" onClick={() => handleLogin('buyer')}>
                  <FaShoppingCart className="dropdown-icon" />
                  Buyer (Customer) Login
                </button>
              </div>
            </div>
            <div className="register-dropdown">
              <button className="nav-btn-secondary dropdown-trigger" onClick={toggleRegisterDropdown}>
                Register
                <FaChevronDown className={`dropdown-arrow ${isRegisterDropdownOpen ? 'open' : ''}`} />
              </button>
              <div className={`dropdown-menu ${isRegisterDropdownOpen ? 'open' : ''}`}>
                <button className="dropdown-item" onClick={() => handleRegister('admin')}>
                  <FaUserShield className="dropdown-icon" />
                  Admin Register
                </button>
                <button className="dropdown-item" onClick={() => handleRegister('seller')}>
                  <FaUserTie className="dropdown-icon" />
                  Seller (Farmer) Register
                </button>
                <button className="dropdown-item" onClick={() => handleRegister('buyer')}>
                  <FaShoppingCart className="dropdown-icon" />
                  Buyer (Customer) Register
                </button>
              </div>
            </div>
            <button className="nav-btn-primary">
              <FaSignInAlt className="btn-icon" />
              Get Started
            </button>
          </div>

          {/* Mobile Menu Toggle */}
          <div className="nav-toggle" onClick={toggleMenu}>
            {isMenuOpen ? <FaTimes /> : <FaBars />}
          </div>
        </div>

        {/* Mobile Menu */}
        <div className={`nav-mobile ${isMenuOpen ? 'nav-mobile-open' : ''}`}>
          <a href="#home" className="nav-mobile-link" onClick={toggleMenu}>
            <FaHome className="nav-icon" />
            Home
          </a>
          <a href="#about" className="nav-mobile-link" onClick={toggleMenu}>
            <FaInfoCircle className="nav-icon" />
            About
          </a>
          <a href="#services" className="nav-mobile-link" onClick={toggleMenu}>
            <FaCog className="nav-icon" />
            Services
          </a>
          <a href="#contact" className="nav-mobile-link" onClick={toggleMenu}>
            <FaPhone className="nav-icon" />
            Contact
          </a>
          <div className="nav-mobile-auth">
            <div className="login-dropdown-mobile">
              <button className="nav-btn-secondary dropdown-trigger" onClick={toggleLoginDropdown}>
                Login
                <FaChevronDown className={`dropdown-arrow ${isLoginDropdownOpen ? 'open' : ''}`} />
              </button>
              <div className={`dropdown-menu-mobile ${isLoginDropdownOpen ? 'open' : ''}`}>
                <button className="dropdown-item-mobile" onClick={() => handleLogin('admin')}>
                  <FaUserShield className="dropdown-icon" />
                  Admin Login
                </button>
                <button className="dropdown-item-mobile" onClick={() => handleLogin('seller')}>
                  <FaUserTie className="dropdown-icon" />
                  Seller (Farmer) Login
                </button>
                <button className="dropdown-item-mobile" onClick={() => handleLogin('buyer')}>
                  <FaShoppingCart className="dropdown-icon" />
                  Buyer (Customer) Login
                </button>
              </div>
            </div>
            <div className="register-dropdown-mobile">
              <button className="nav-btn-secondary dropdown-trigger" onClick={toggleRegisterDropdown}>
                Register
                <FaChevronDown className={`dropdown-arrow ${isRegisterDropdownOpen ? 'open' : ''}`} />
              </button>
              <div className={`dropdown-menu-mobile ${isRegisterDropdownOpen ? 'open' : ''}`}>
                <button className="dropdown-item-mobile" onClick={() => handleRegister('admin')}>
                  <FaUserShield className="dropdown-icon" />
                  Admin Register
                </button>
                <button className="dropdown-item-mobile" onClick={() => handleRegister('seller')}>
                  <FaUserTie className="dropdown-icon" />
                  Seller (Farmer) Register
                </button>
                <button className="dropdown-item-mobile" onClick={() => handleRegister('buyer')}>
                  <FaShoppingCart className="dropdown-icon" />
                  Buyer (Customer) Register
                </button>
              </div>
            </div>
            <button className="nav-btn-primary" onClick={toggleMenu}>
              <FaSignInAlt className="btn-icon" />
              Get Started
            </button>
          </div>
        </div>
      </nav>
      {/* Hero Section with Parallax Background */}
       {/* 🏡 Hero Section */}
      <section className="flex flex-col md:flex-row justify-between items-center gap-8 px-8 md:px-16 py-20">
        <div className="max-w-xl space-y-6">
          <h1 className="text-4xl md:text-5xl font-extrabold text-green-700 leading-tight">
            Empowering Farmers with Smarter Feedback & Insights 🌾
          </h1>
          <p className="text-lg text-gray-600">
            Welcome to <span className="font-semibold text-green-700">Agri-Connect</span> — 
            a platform that helps farmers, suppliers, and customers share feedback, 
            resolve complaints, and improve agricultural services through data-driven insights.
          </p>
          <a
            href="#feedback"
            className="inline-block bg-green-600 text-white px-6 py-3 rounded-xl shadow-md hover:bg-green-700 transition-all duration-300"
          >
            View Community Feedback
          </a>
        </div>

        {/* Hero Image */}
        <div className="relative">
          <img
            src="https://thumbs.dreamstime.com/b/happy-smiling-young-farmer-carrying-basket-vegetables-market-green-house-concept-successful-business-confident-266548491.jpg"
            alt="Farmers illustration"
            className="w-full max-w-md rounded-3xl shadow-lg transform hover:scale-105 transition-all duration-500"
          />
          <div className="absolute inset-0 rounded-3xl bg-gradient-to-t from-green-600/10 to-transparent"></div>
        </div>
      </section>

      {/* 🌿 Stats / Info Section */}
      <section className="bg-green-700 text-white py-12 text-center">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
          <div>
            <p className="text-4xl font-bold">1.2K+</p>
            <p className="text-sm opacity-90">Feedback Submitted</p>
          </div>
          <div>
            <p className="text-4xl font-bold">450+</p>
            <p className="text-sm opacity-90">Resolved Complaints</p>
          </div>
          <div>
            <p className="text-4xl font-bold">90%</p>
            <p className="text-sm opacity-90">User Satisfaction</p>
          </div>
          <div>
            <p className="text-4xl font-bold">25+</p>
            <p className="text-sm opacity-90">Active Partners</p>
          </div>
        </div>
      </section>

      {/* 💬 Feedback Section */}
      <section id="feedback" className="scroll-mt-20">
        <FeedbackSection />
      </section>

      {/* 🌾 About / Call-to-Action Section */}
      <section className="px-8 md:px-16 py-16 bg-gradient-to-b from-white to-green-50 text-center">
        <h2 className="text-3xl font-bold text-green-700 mb-6">
          Join the Movement for Better Agriculture
        </h2>
        <p className="text-gray-600 max-w-2xl mx-auto mb-8">
          Help us make agriculture more efficient and transparent. 
          Share your experiences, give feedback, and shape the future of farming 
          with your voice.
        </p>
        <a
          href="/register"
          className="inline-block bg-green-600 text-white px-8 py-3 rounded-xl shadow hover:bg-green-700 transition-all duration-300"
        >
          Get Started
        </a>
      </section>

      {/* Features Grid */}
      <section id="services" className="features-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Complete Agricultural Suite</h2>
            <p className="section-subtitle">Everything you need in one powerful platform</p>
          </div>
          
          <div className="features-grid">
            <FeatureCard
              icon={<FaSeedling />}
              title="Crop Management"
              description="Monitor growth cycles, optimize planting schedules, and track crop health with AI-powered insights."
              gradient="emerald"
            />
            <FeatureCard
              icon={<FaChartLine />}
              title="Analytics Dashboard"
              description="Comprehensive data visualization and reporting tools for informed decision making."
              gradient="blue"
            />
            <FeatureCard
              icon={<FaCloud />}
              title="Weather Intelligence"
              description="Real-time weather data, forecasts, and climate-based recommendations."
              gradient="cyan"
            />
            <FeatureCard
              icon={<FaTractor />}
              title="Equipment Tracking"
              description="Manage machinery, schedule maintenance, and optimize equipment utilization."
              gradient="orange"
            />
            <FeatureCard
              icon={<FaMobile />}
              title="Mobile Access"
              description="Full-featured mobile app for on-the-go farm management and monitoring."
              gradient="purple"
            />
            <FeatureCard
              icon={<FaShieldAlt />}
              title="Secure & Reliable"
              description="Enterprise-grade security with 99.9% uptime and data protection."
              gradient="green"
            />
          </div>
        </div>
      </section>

      {/* Info Cards Section */}
      <section id="about" className="info-section">
        <div className="container">
          <div className="info-cards-modern">
            <InfoCard
              icon={<FaBookOpen />}
              title="Educational Resources"
              description="Access comprehensive training materials, courses, and expert guidance for continuous learning."
              stats="500+ Courses"
            />
            <InfoCard
              icon={<FaUsers />}
              title="Community Network"
              description="Connect with fellow farmers, share experiences, and collaborate for mutual growth."
              stats="25K+ Members"
            />
            <InfoCard
              icon={<FaAward />}
              title="Certified Solutions"
              description="Industry-certified tools and methodologies backed by agricultural research institutions."
              stats="99% Satisfaction"
            />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer-section">
        <div className="container">
          {/* Footer Content */}
          <div className="footer-content">
            {/* Company Info */}
            <div className="footer-column">
              <div className="footer-logo">
                <div className="footer-logo-icon">
                  <FaSeedling />
                </div>
                <div className="footer-logo-text">
                  <span className="footer-logo-main">Agri Connect</span>
                  <span className="footer-logo-sub">Smart Agriculture</span>
                </div>
              </div>
              <p className="footer-description">
                Revolutionizing farming with cutting-edge technology, data analytics, 
                and sustainable practices for maximum yield and environmental harmony.
              </p>
              <div className="footer-social">
                <a href="#" className="social-link">
                  <FaFacebook />
                </a>
                <a href="#" className="social-link">
                  <FaTwitter />
                </a>
                <a href="#" className="social-link">
                  <FaLinkedin />
                </a>
                <a href="#" className="social-link">
                  <FaInstagram />
                </a>
              </div>
            </div>

            {/* Quick Links */}
            <div className="footer-column">
              <h3 className="footer-heading">Quick Links</h3>
              <ul className="footer-links">
                <li><a href="#home">Home</a></li>
                <li><a href="#about">About Us</a></li>
                <li><a href="#services">Services</a></li>
                <li><a href="#contact">Contact</a></li>
                <li><a href="#pricing">Pricing</a></li>
                <li><a href="#blog">Blog</a></li>
              </ul>
            </div>

            {/* Services */}
            <div className="footer-column">
              <h3 className="footer-heading">Our Services</h3>
              <ul className="footer-links">
                <li><a href="#">Crop Management</a></li>
                <li><a href="#">Analytics Dashboard</a></li>
                <li><a href="#">Weather Intelligence</a></li>
                <li><a href="#">Equipment Tracking</a></li>
                <li><a href="#">Mobile Access</a></li>
                <li><a href="#">Consulting</a></li>
              </ul>
            </div>

            {/* Contact Info */}
            <div className="footer-column">
              <h3 className="footer-heading">Contact Info</h3>
              <div className="footer-contact">
                <div className="contact-item">
                  <FaMapMarkerAlt className="contact-icon" />
                  <div>
                    <p>123 Agriculture Street</p>
                    <p>Green Valley, GV 12345</p>
                  </div>
                </div>
                <div className="contact-item">
                  <FaPhone className="contact-icon" />
                  <div>
                    <p>+1 (555) 123-4567</p>
                    <p>+1 (555) 765-4321</p>
                  </div>
                </div>
                <div className="contact-item">
                  <FaEnvelope className="contact-icon" />
                  <div>
                    <p>info@agrimanager.com</p>
                    <p>support@agrimanager.com</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer Bottom */}
          <div className="footer-bottom">
            <div className="footer-bottom-content">
              <p className="footer-copyright">
                © 2025 AgriManager. All rights reserved. | Privacy Policy | Terms of Service
              </p>
              <button className="back-to-top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
                <FaArrowUp />
                Back to Top
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

// Modern Feature Card Component
const FeatureCard = ({ icon, title, description, gradient }) => (
  <div className={`feature-card-modern feature-${gradient}`}>
    <div className="feature-icon-wrapper">
      {icon}
    </div>
    <h3 className="feature-title-modern">{title}</h3>
    <p className="feature-description-modern">{description}</p>
    <div className="feature-hover-effect"></div>
  </div>
);

// Modern Info Card Component
const InfoCard = ({ icon, title, description, stats }) => (
  <div className="info-card-modern">
    <div className="info-icon-header">
      <div className="info-icon-modern">{icon}</div>
    </div>
    <div className="info-content-modern">
      <div className="info-stats">{stats}</div>
      <h3 className="info-title-modern">{title}</h3>
      <p className="info-description-modern">{description}</p>
    </div>
  </div>
);

// Login Page Component
const LoginPage = ({ loginType, onClose }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const getLoginConfig = () => {
    switch (loginType) {
      case 'admin':
        return {
          title: 'Admin Login',
          subtitle: 'Access administrative dashboard',
          icon: <FaUserShield />,
          color: '#dc2626'
        };
      case 'seller':
        return {
          title: 'Seller (Farmer) Login',
          subtitle: 'Manage your agricultural products',
          icon: <FaUserTie />,
          color: '#16a34a'
        };
      case 'buyer':
        return {
          title: 'Buyer (Customer) Login',
          subtitle: 'Browse and purchase products',
          icon: <FaShoppingCart />,
          color: '#2563eb'
        };
      default:
        return {
          title: 'Login',
          subtitle: 'Access your account',
          icon: <FaSignInAlt />,
          color: '#16a34a'
        };
    }
  };

  const config = getLoginConfig();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const endpoint = loginType === 'admin' ? '/api/admin/login' : `/api/${loginType}/login`;
      
      const response = await fetch(`http://localhost:5000${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          email,
          password,
          rememberMe
        })
      });

      const data = await response.json();
      console.log('Login response:', data); // Debug log

      if (response.ok && data.success && data.data) {
        // Store token in localStorage
        if (data.data.token) {
          localStorage.setItem(`${loginType}Token`, data.data.token);
        }
        
        // Handle different user types
        if (loginType === 'admin' && data.data.admin) {
          // Store admin data for immediate use
          localStorage.setItem('adminData', JSON.stringify(data.data.admin));
          
          // Use window.location.href for immediate redirect
          setTimeout(() => {
            window.location.href = '/admin-dashboard';
          }, 100);
        } else if (loginType === 'seller' && data.data.seller) {
          // Store seller data for immediate use
          localStorage.setItem('sellerData', JSON.stringify(data.data.seller));
          
          // Redirect to seller dashboard
          setTimeout(() => {
            window.location.href = '/seller-dashboard';
          }, 100);
        } else if (loginType === 'buyer' && data.data.buyer) {
          // Store buyer data for immediate use
          localStorage.setItem('buyerData', JSON.stringify(data.data.buyer));
          
          // Redirect to buyer dashboard
          setTimeout(() => {
            window.location.href = '/buyer-dashboard';
          }, 100);
        } else {
          // Handle login success but missing user data
          console.log(`${loginType} login successful but missing user data:`, data);
          setError('Login successful but user data not found. Please try again.');
        }
      } else {
        setError(data.message || 'Login failed');
      }
    } catch (error) {
      console.error('Login error:', error);
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-header">
          <button className="login-close" onClick={onClose}>
            <FaTimes />
          </button>
        </div>
        
        <div className="login-content">
          <div className="login-form-section">
            <div className="login-form-header">
              <div className="login-icon" style={{ background: config.color }}>
                {config.icon}
              </div>
              <h2 className="login-title">{config.title}</h2>
              <p className="login-subtitle">{config.subtitle}</p>
            </div>

            <form className="login-form" onSubmit={handleSubmit}>
              {error && (
                <div className="error-message">
                  {error}
                </div>
              )}
              
              <div className="form-group">
                <label htmlFor="email">Email Address</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  required
                  disabled={loading}
                />
              </div>

              <div className="form-group">
                <label htmlFor="password">Password</label>
                <input
                  type="password"
                  id="password"
                  name="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  disabled={loading}
                />
              </div>

              <div className="form-options">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    id="rememberMe"
                    name="rememberMe"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    disabled={loading}
                  />
                  <span className="checkbox-custom"></span>
                  Remember me
                </label>
                <a href="#" className="forgot-password">Forgot Password?</a>
              </div>

              <button 
                type="submit" 
                className="login-submit" 
                style={{ background: config.color }}
                disabled={loading}
              >
                {loading ? 'Signing In...' : 'Sign In'}
              </button>
            </form>

            <div className="login-footer">
              <p>Don't have an account? <a href="#" style={{ color: config.color }}>Sign up here</a></p>
            </div>
          </div>

          <div className="login-image-section">
            <div className="login-image-content">
              <h3>Welcome to AgriManager</h3>
              <p>Your comprehensive agricultural management solution</p>
              <div className="login-features">
                <div className="feature-item">
                  <FaSeedling className="feature-icon" />
                  <span>Smart Crop Management</span>
                </div>
                <div className="feature-item">
                  <FaChartLine className="feature-icon" />
                  <span>Advanced Analytics</span>
                </div>
                <div className="feature-item">
                  <FaCloud className="feature-icon" />
                  <span>Weather Intelligence</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Register Page Component
const RegisterPage = ({ registerType, onClose }) => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    address: '',
    businessName: '', // For seller
    businessLicense: '', // For seller
    agreeToTerms: false
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const getRegisterConfig = () => {
    switch (registerType) {
      case 'admin':
        return {
          title: 'Admin Registration',
          subtitle: 'Create administrative account',
          icon: <FaUserShield />,
          color: '#dc2626'
        };
      case 'seller':
        return {
          title: 'Seller (Farmer) Registration',
          subtitle: 'Join as an agricultural seller',
          icon: <FaUserTie />,
          color: '#16a34a'
        };
      case 'buyer':
        return {
          title: 'Buyer (Customer) Registration',
          subtitle: 'Create your customer account',
          icon: <FaShoppingCart />,
          color: '#2563eb'
        };
      default:
        return {
          title: 'Registration',
          subtitle: 'Create your account',
          icon: <FaSignInAlt />,
          color: '#16a34a'
        };
    }
  };

  const config = getRegisterConfig();

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    setError(''); // Clear error when user types
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match!');
      setLoading(false);
      return;
    }
    
    if (!formData.agreeToTerms) {
      setError('Please agree to the terms and conditions!');
      setLoading(false);
      return;
    }

    try {
      const endpoint = registerType === 'admin' ? '/api/admin/register' : `/api/${registerType}/register`;
      
      const response = await fetch(`http://localhost:5000${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          password: formData.password,
          phone: formData.phone,
          address: formData.address,
          ...(registerType === 'seller' && {
            businessName: formData.businessName,
            businessLicense: formData.businessLicense
          })
        })
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess('Registration successful! You can now login.');
        
        // Store token if provided
        if (data.data && data.data.token) {
          localStorage.setItem(`${registerType}Token`, data.data.token);
          
          // Store user data for immediate use
          if (registerType === 'admin' && data.data.admin) {
            localStorage.setItem('adminData', JSON.stringify(data.data.admin));
          } else if (registerType === 'seller' && data.data.seller) {
            localStorage.setItem('sellerData', JSON.stringify(data.data.seller));
          } else if (registerType === 'buyer' && data.data.buyer) {
            localStorage.setItem('buyerData', JSON.stringify(data.data.buyer));
          }
        }

        // Reset form
        setFormData({
          firstName: '',
          lastName: '',
          email: '',
          password: '',
          confirmPassword: '',
          phone: '',
          address: '',
          businessName: '',
          businessLicense: '',
          agreeToTerms: false
        });

        // Auto close after 2 seconds
        setTimeout(() => {
          onClose();
        }, 2000);
      } else {
        setError(data.message || 'Registration failed');
      }
    } catch (error) {
      console.error('Registration error:', error);
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">
      <div className="register-container">
        <div className="register-header">
          <button className="register-close" onClick={onClose}>
            <FaTimes />
          </button>
        </div>
        
        <div className="register-content">
          <div className="register-form-section">
            <div className="register-form-header">
              <div className="register-icon" style={{ background: config.color }}>
                {config.icon}
              </div>
              <h2 className="register-title">{config.title}</h2>
              <p className="register-subtitle">{config.subtitle}</p>
            </div>

            <form className="register-form" onSubmit={handleSubmit}>
              {error && (
                <div className="error-message">
                  {error}
                </div>
              )}
              
              {success && (
                <div className="success-message">
                  {success}
                </div>
              )}

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="firstName">First Name</label>
                  <input
                    type="text"
                    id="firstName"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleInputChange}
                    placeholder="Enter your first name"
                    required
                    disabled={loading}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="lastName">Last Name</label>
                  <input
                    type="text"
                    id="lastName"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleInputChange}
                    placeholder="Enter your last name"
                    required
                    disabled={loading}
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="email">Email Address</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="Enter your email"
                  required
                  disabled={loading}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="password">Password</label>
                  <input
                    type="password"
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    placeholder="Create a password"
                    required
                    disabled={loading}
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="confirmPassword">Confirm Password</label>
                  <input
                    type="password"
                    id="confirmPassword"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    placeholder="Confirm your password"
                    required
                    disabled={loading}
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="phone">Phone Number</label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="Enter your phone number"
                  required
                  disabled={loading}
                />
              </div>

              <div className="form-group">
                <label htmlFor="address">Address</label>
                <input
                  type="text"
                  id="address"
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  placeholder="Enter your address"
                  required
                  disabled={loading}
                />
              </div>

              {registerType === 'seller' && (
                <>
                  <div className="form-group">
                    <label htmlFor="businessName">Business/Farm Name</label>
                    <input
                      type="text"
                      id="businessName"
                      name="businessName"
                      value={formData.businessName}
                      onChange={handleInputChange}
                      placeholder="Enter your business or farm name"
                      required
                      disabled={loading}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="businessLicense">Business License Number</label>
                    <input
                      type="text"
                      id="businessLicense"
                      name="businessLicense"
                      value={formData.businessLicense}
                      onChange={handleInputChange}
                      placeholder="Enter your business license number"
                      disabled={loading}
                    />
                  </div>
                </>
              )}

              <div className="form-options">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    id="agreeToTerms"
                    name="agreeToTerms"
                    checked={formData.agreeToTerms}
                    onChange={handleInputChange}
                    required
                    disabled={loading}
                  />
                  <span className="checkbox-custom"></span>
                  I agree to the <a href="#" style={{ color: config.color }}>Terms & Conditions</a> and <a href="#" style={{ color: config.color }}>Privacy Policy</a>
                </label>
              </div>

              <button 
                type="submit" 
                className="register-submit" 
                style={{ background: config.color }}
                disabled={loading}
              >
                {loading ? 'Creating Account...' : 'Create Account'}
              </button>
            </form>

            <div className="register-footer">
              <p>Already have an account? <a href="#" style={{ color: config.color }} onClick={() => {
                onClose();
                // You could add logic here to switch to login page
              }}>Sign in here</a></p>
            </div>
          </div>

          <div className="register-image-section">
            <div className="register-image-content">
              <h3>Join AgriManager Today</h3>
              <p>Start your journey in modern agricultural management</p>
              <div className="register-benefits">
                <div className="benefit-item">
                  <FaSeedling className="benefit-icon" />
                  <div>
                    <h4>Smart Farming</h4>
                    <p>Access cutting-edge agricultural technology</p>
                  </div>
                </div>
                <div className="benefit-item">
                  <FaUsers className="benefit-icon" />
                  <div>
                    <h4>Community Network</h4>
                    <p>Connect with farmers and buyers worldwide</p>
                  </div>
                </div>
                <div className="benefit-item">
                  <FaChartLine className="benefit-icon" />
                  <div>
                    <h4>Analytics & Insights</h4>
                    <p>Make data-driven farming decisions</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    
  );
};