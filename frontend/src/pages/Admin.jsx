import { useState, useEffect } from 'react';
import { adminAPI, siteSettingsAPI } from '../services/api';
import { FiUsers, FiSettings, FiSend, FiLock, FiUnlock, FiBarChart } from 'react-icons/fi';

const Admin = () => {
  const [dashboard, setDashboard] = useState(null);
  const [users, setUsers] = useState([]);
  const [siteSettings, setSiteSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [dashboardRes, usersRes, settingsRes] = await Promise.all([
        adminAPI.getDashboard(),
        adminAPI.getUserList(),
        adminAPI.getSiteSettings(),
      ]);
      setDashboard(dashboardRes.data);
      setUsers(usersRes.data);
      setSiteSettings(settingsRes.data);
    } catch (error) {
      console.error('Failed to load admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBlockUser = async (userId) => {
    if (!window.confirm('Are you sure you want to block this user?')) return;
    try {
      await adminAPI.blockUser(userId);
      alert('User blocked successfully!');
      loadData();
    } catch (error) {
      console.error('Failed to block user:', error);
      const errorMsg = error.response?.data?.error || 'Failed to block user.';
      alert(`Error: ${errorMsg}`);
    }
  };

  const handleUnblockUser = async (userId) => {
    try {
      await adminAPI.unblockUser(userId);
      alert('User unblocked successfully!');
      loadData();
    } catch (error) {
      console.error('Failed to unblock user:', error);
      const errorMsg = error.response?.data?.error || 'Failed to unblock user.';
      alert(`Error: ${errorMsg}`);
    }
  };

  const handleSendProgressAd = async () => {
    if (!window.confirm('Send best progress as ad to all users?')) return;
    try {
      await adminAPI.sendProgressAd();
      alert('Ad sent successfully to all users!');
      loadData(); // Reload to refresh dashboard
    } catch (error) {
      console.error('Failed to send ad:', error);
      const errorMsg = error.response?.data?.error || 'Failed to send ad.';
      alert(`Error: ${errorMsg}`);
    }
  };

  const handleUpdateSettings = async (e) => {
    e.preventDefault();
    try {
      await adminAPI.updateSiteSettings(siteSettings);
      alert('Settings updated successfully!');
      // Reload to get updated settings
      loadData();
    } catch (error) {
      console.error('Failed to update settings:', error);
      const errorMsg = error.response?.data?.error || error.response?.data?.detail || 'Failed to update settings.';
      alert(`Error: ${errorMsg}`);
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Admin Dashboard</h1>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: FiBarChart },
            { id: 'users', label: 'Users', icon: FiUsers },
            { id: 'settings', label: 'Site Settings', icon: FiSettings },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Dashboard Tab */}
      {activeTab === 'dashboard' && dashboard && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-lg shadow">
              <p className="text-sm text-gray-600 mb-1">Total Users</p>
              <p className="text-3xl font-bold text-blue-600">{dashboard.total_users}</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow">
              <p className="text-sm text-gray-600 mb-1">Active Users</p>
              <p className="text-3xl font-bold text-green-600">{dashboard.active_users}</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow">
              <p className="text-sm text-gray-600 mb-1">Blocked Users</p>
              <p className="text-3xl font-bold text-red-600">{dashboard.blocked_users}</p>
            </div>
          </div>

          {dashboard.best_progress && (
            <div className="bg-white p-6 rounded-lg shadow">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Best Progress This Week</h3>
                <button
                  onClick={handleSendProgressAd}
                  className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  <FiSend className="w-5 h-5 mr-2" />
                  Send as Ad
                </button>
              </div>
              <div className="p-4 bg-green-50 rounded-lg">
                <p className="font-medium">
                  {dashboard.best_progress.user?.username} achieved{' '}
                  {dashboard.best_progress.savings_percentage}% savings
                </p>
                <p className="text-sm text-gray-600">
                  Savings: ${dashboard.best_progress.savings_achieved}
                </p>
              </div>
            </div>
          )}

          {dashboard.weekly_progress && dashboard.weekly_progress.length > 0 && (
            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-lg font-semibold mb-4">Top Weekly Progress</h3>
              <div className="space-y-2">
                {dashboard.weekly_progress.map((progress) => (
                  <div
                    key={progress.id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <span>{progress.user?.username}</span>
                    <span className="font-semibold text-green-600">
                      {progress.savings_percentage}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Users Tab */}
      {activeTab === 'users' && (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Username
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Email
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {users.map((user) => (
                  <tr key={user.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {user.username}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {user.email}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-2 py-1 text-xs font-medium rounded-full ${
                          user.is_blocked
                            ? 'bg-red-100 text-red-800'
                            : 'bg-green-100 text-green-800'
                        }`}
                      >
                        {user.is_blocked ? 'Blocked' : 'Active'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      {user.is_blocked ? (
                        <button
                          onClick={() => handleUnblockUser(user.id)}
                          className="text-green-600 hover:text-green-900 flex items-center"
                        >
                          <FiUnlock className="w-4 h-4 mr-1" />
                          Unblock
                        </button>
                      ) : (
                        <button
                          onClick={() => handleBlockUser(user.id)}
                          className="text-red-600 hover:text-red-900 flex items-center"
                        >
                          <FiLock className="w-4 h-4 mr-1" />
                          Block
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Settings Tab */}
      {activeTab === 'settings' && siteSettings && (
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">Site Settings</h3>
          <form onSubmit={handleUpdateSettings} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Site Name
              </label>
              <input
                type="text"
                value={siteSettings.site_name || ''}
                onChange={(e) =>
                  setSiteSettings({ ...siteSettings, site_name: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Welcome Message
              </label>
              <textarea
                value={siteSettings.welcome_message || ''}
                onChange={(e) =>
                  setSiteSettings({ ...siteSettings, welcome_message: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                rows="3"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                About Us
              </label>
              <textarea
                value={siteSettings.about_us || ''}
                onChange={(e) =>
                  setSiteSettings({ ...siteSettings, about_us: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                rows="5"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Contact Us
              </label>
              <textarea
                value={siteSettings.contact_us || ''}
                onChange={(e) =>
                  setSiteSettings({ ...siteSettings, contact_us: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                rows="3"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Privacy Policy
              </label>
              <textarea
                value={siteSettings.privacy_policy || ''}
                onChange={(e) =>
                  setSiteSettings({ ...siteSettings, privacy_policy: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                rows="5"
              />
            </div>

            <div className="pt-4">
              <button
                type="submit"
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Update Settings
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default Admin;

