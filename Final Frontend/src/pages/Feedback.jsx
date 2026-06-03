import React from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { AuthProvider } from '../context/authContext';
import FeedbackForm from '../components/Feedback/FeedbackForm';
import FeedbackSection from '../components/Feedback/FeedbackSection';
import ManageFeedback from '../components/Feedback/ManageFeedback';
import '../App.css';

// Navigation component with active state tracking
const Navigation = () => {
  const location = useLocation();
  const isActive = (path) => location.pathname === path;

  return (
    <nav className="bg-gradient-to-r from-green-600 to-green-500 shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex flex-col lg:flex-row justify-between items-center py-4">
          <div className="flex items-center space-x-3 mb-4 lg:mb-0">
            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center">
              <span className="text-green-600 font-bold text-lg">💬</span>
            </div>
            <h1 className="text-2xl font-bold text-white">Agri connect</h1>
          </div>

          <div className="flex space-x-1 bg-white/20 rounded-xl p-1">
            {[
              { path: '/feedback', label: 'Submit Feedback', icon: '📝' },
              { path: '/feedback/view', label: 'View Feedback', icon: '👁️' },
              { path: '/feedback/manage', label: 'Manage Feedback', icon: '⚙️' },
            ].map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-semibold transition-all duration-200 ${
                  isActive(item.path)
                    ? 'bg-white text-green-600 shadow-lg'
                    : 'text-white hover:bg-white/20'
                }`}
              >
                <span>{item.icon}</span>
                <span className="hidden sm:inline">{item.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
};

// Main Feedback Component
function Feedback() {
  return (
    <AuthProvider>
      <div className="App min-h-screen flex flex-col bg-gradient-to-br from-white to-green-50">
        <Navigation />

        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<FeedbackForm />} />
            <Route path="/feedback/view" element={<FeedbackSection />} />
            <Route path="/feedback/manage" element={<ManageFeedback />} />
          </Routes>
        </main>

        <footer className="bg-gradient-to-r from-green-700 to-green-600 text-white py-8">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-6">
              <div>
                <h3 className="text-xl font-bold mb-4 flex items-center">
                  <span className="mr-2">💬</span>
                  Agri connect
                </h3>
                <p className="text-green-100 leading-relaxed">
                  Empowering businesses with meaningful customer insights through our comprehensive feedback management system.
                </p>
              </div>

              <div>
                <h4 className="text-lg font-semibold mb-4">Quick Links</h4>
                <ul className="space-y-2">
                  <li><Link to="/" className="text-green-100 hover:text-white">Submit Feedback</Link></li>
                  <li><Link to="/view" className="text-green-100 hover:text-white">View Feedbacks</Link></li>
                  <li><Link to="/manage" className="text-green-100 hover:text-white">Manage Feedbacks</Link></li>
                </ul>
              </div>

              <div>
                <h4 className="text-lg font-semibold mb-4">Contact Us</h4>
                <ul className="space-y-2 text-green-100">
                  <li className="flex items-center"><span className="mr-2">📧</span>support@feedbackpro.com</li>
                  <li className="flex items-center"><span className="mr-2">📞</span>+1 (555) 123-4567</li>
                  <li className="flex items-center"><span className="mr-2">🏢</span>123 Business Ave, Suite 100</li>
                </ul>
              </div>
            </div>

            <div className="border-t border-green-500 pt-6 text-center">
              <p className="text-green-100">
                &copy; {new Date().getFullYear()} Agri connect Management System. All rights reserved. |
                <span className="mx-2">•</span>
                Designed with ❤️ for better customer experiences
              </p>
            </div>
          </div>
        </footer>
      </div>
    </AuthProvider>
  );
}

export default Feedback;
