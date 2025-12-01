import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { siteSettingsAPI } from '../services/api';
import { useState } from 'react';
import { FiDollarSign, FiArrowUp, FiShield, FiBarChart } from 'react-icons/fi';
import { Link } from 'react-router-dom';

const Landing = () => {
  const { isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();
  const [siteSettings, setSiteSettings] = useState(null);

  useEffect(() => {
    if (!loading) {
      if (isAuthenticated) {
        navigate('/dashboard');
      }
    }
    loadSiteSettings();
  }, [isAuthenticated, loading, navigate]);

  const loadSiteSettings = async () => {
    try {
      const response = await siteSettingsAPI.get();
      setSiteSettings(response.data);
    } catch (error) {
      console.error('Failed to load site settings:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-indigo-700 to-purple-800">
      {/* Hero Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="text-center text-white mb-12">
          <h1 className="text-5xl md:text-6xl font-bold mb-4">
            {siteSettings?.site_name || 'Expense Tracker'}
          </h1>
          <p className="text-xl md:text-2xl text-blue-100 mb-8">
            {siteSettings?.welcome_message || 'Track your expenses, manage your budget, and achieve your financial goals'}
          </p>
          <div className="flex justify-center space-x-4">
            <Link
              to="/login"
              className="px-8 py-3 bg-white text-blue-600 rounded-lg font-semibold hover:bg-blue-50 transition shadow-lg hover:shadow-xl transform hover:-translate-y-1"
            >
              Get Started
            </Link>
            <Link
              to="/register"
              className="px-8 py-3 bg-blue-500 text-white rounded-lg font-semibold hover:bg-blue-400 transition shadow-lg hover:shadow-xl transform hover:-translate-y-1"
            >
              Sign Up
            </Link>
          </div>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mt-16">
          <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 text-white border border-white/20">
            <FiDollarSign className="w-12 h-12 mb-4 text-yellow-300" />
            <h3 className="text-xl font-semibold mb-2">Track Expenses</h3>
            <p className="text-blue-100">Monitor your income and expenses with ease</p>
          </div>
          <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 text-white border border-white/20">
            <FiArrowUp className="w-12 h-12 mb-4 text-green-300" />
            <h3 className="text-xl font-semibold mb-2">Smart Budgeting</h3>
            <p className="text-blue-100">AI-powered recommendations for better savings</p>
          </div>
          <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 text-white border border-white/20">
            <FiBarChart className="w-12 h-12 mb-4 text-blue-300" />
            <h3 className="text-xl font-semibold mb-2">Weekly Reports</h3>
            <p className="text-blue-100">Get detailed insights and PDF reports</p>
          </div>
          <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 text-white border border-white/20">
            <FiShield className="w-12 h-12 mb-4 text-purple-300" />
            <h3 className="text-xl font-semibold mb-2">Secure & Private</h3>
            <p className="text-blue-100">Your financial data is safe with us</p>
          </div>
        </div>

        {/* Ads Section */}
        {siteSettings?.ads && siteSettings.ads.length > 0 && (
          <div className="mt-16">
            <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20">
              <h2 className="text-2xl font-bold text-white mb-4 text-center">Announcements</h2>
              <div className="space-y-4">
                {siteSettings.ads.slice(-3).map((ad, index) => (
                  <div key={index} className="bg-white/20 rounded-lg p-4 text-white">
                    <h3 className="font-semibold mb-2">{ad.title || 'Announcement'}</h3>
                    <p className="text-blue-100">{ad.message}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Landing;

