import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { budgetAPI } from '../services/api';
import { FiPlus, FiCalendar, FiDownload } from 'react-icons/fi';

const Budgets = () => {
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    week_start: '',
    week_end: '',
    weekly_allowance: '',
    daily_food_budget: '',
    transport_budget: '',
    data_connection_budget: '',
    other_expenses_budget: '',
  });

  useEffect(() => {
    loadBudgets();
  }, []);

  const loadBudgets = async () => {
    try {
      const response = await budgetAPI.list();
      setBudgets(response.data.results || response.data);
    } catch (error) {
      console.error('Failed to load budgets:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await budgetAPI.create(formData);
      setShowModal(false);
      resetForm();
      loadBudgets();
    } catch (error) {
      console.error('Failed to create budget:', error);
      alert('Failed to create budget. Please try again.');
    }
  };

  const handleGeneratePDF = async (budgetId) => {
    try {
      const response = await budgetAPI.generatePDF(budgetId);
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `weekly_budget_${budgetId}.pdf`;
      link.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to generate PDF:', error);
      alert('Failed to generate PDF. Please try again.');
    }
  };

  const resetForm = () => {
    const today = new Date();
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - today.getDay());
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);

    setFormData({
      week_start: weekStart.toISOString().split('T')[0],
      week_end: weekEnd.toISOString().split('T')[0],
      weekly_allowance: '',
      daily_food_budget: '',
      transport_budget: '',
      data_connection_budget: '',
      other_expenses_budget: '',
    });
  };

  if (loading) {
    return <div className="text-center py-8">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">Weekly Budgets</h1>
        <button
          onClick={() => {
            resetForm();
            setShowModal(true);
          }}
          className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          <FiPlus className="w-5 h-5 mr-2" />
          Create Budget
        </button>
      </div>

      {/* Budgets List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {budgets.map((budget) => (
          <div
            key={budget.id}
            className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <FiCalendar className="w-5 h-5 text-blue-600" />
                <span className="text-sm text-gray-600">
                  {new Date(budget.week_start).toLocaleDateString()} - {new Date(budget.week_end).toLocaleDateString()}
                </span>
              </div>
            </div>

            <div className="space-y-2 mb-4">
              <div className="flex justify-between">
                <span className="text-gray-600">Allowance:</span>
                <span className="font-semibold">${parseFloat(budget.weekly_allowance).toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Savings:</span>
                <span className={`font-semibold ${
                  budget.savings_percentage >= 20 ? 'text-green-600' : 'text-red-600'
                }`}>
                  ${parseFloat(budget.savings_amount).toFixed(2)} ({budget.savings_percentage}%)
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Net Amount:</span>
                <span className={`font-semibold ${
                  budget.net_amount >= 0 ? 'text-green-600' : 'text-red-600'
                }`}>
                  ${parseFloat(budget.net_amount).toFixed(2)}
                </span>
              </div>
            </div>

            {budget.savings_percentage < 20 && (
              <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <p className="text-sm text-yellow-800">
                  ⚠️ Savings below 20% threshold. Check recommendations.
                </p>
              </div>
            )}

            <div className="flex space-x-2">
              <Link
                to={`/budgets/${budget.id}`}
                className="flex-1 text-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
              >
                View Details
              </Link>
              {budget.pdf_generated && (
                <button
                  onClick={() => handleGeneratePDF(budget.id)}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                  title="Download PDF"
                >
                  <FiDownload className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {budgets.length === 0 && (
        <div className="text-center py-12 bg-white rounded-lg shadow">
          <FiCalendar className="w-12 h-12 mx-auto mb-4 text-gray-400" />
          <p className="text-gray-500">No budgets yet. Create your first weekly budget!</p>
        </div>
      )}

      {/* Create Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">Create Weekly Budget</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Week Start *
                  </label>
                  <input
                    type="date"
                    value={formData.week_start}
                    onChange={(e) => setFormData({ ...formData, week_start: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Week End *
                  </label>
                  <input
                    type="date"
                    value={formData.week_end}
                    onChange={(e) => setFormData({ ...formData, week_end: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Weekly Allowance *
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.weekly_allowance}
                  onChange={(e) => setFormData({ ...formData, weekly_allowance: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Daily Food Budget *
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.daily_food_budget}
                  onChange={(e) => setFormData({ ...formData, daily_food_budget: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Transport Budget
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.transport_budget}
                  onChange={(e) => setFormData({ ...formData, transport_budget: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="0.00"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Data Connection Budget
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.data_connection_budget}
                  onChange={(e) => setFormData({ ...formData, data_connection_budget: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="0.00"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Other Expenses Budget
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.other_expenses_budget}
                  onChange={(e) => setFormData({ ...formData, other_expenses_budget: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="0.00"
                />
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    resetForm();
                  }}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Budgets;

