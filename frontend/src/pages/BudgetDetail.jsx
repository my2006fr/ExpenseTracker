import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { budgetAPI } from '../services/api';
import { FiDownload, FiRefreshCw, FiCalendar, FiDollarSign } from 'react-icons/fi';

const BudgetDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [budget, setBudget] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generatingPDF, setGeneratingPDF] = useState(false);

  useEffect(() => {
    loadBudget();
  }, [id]);

  const loadBudget = async () => {
    try {
      const response = await budgetAPI.get(id);
      setBudget(response.data);
    } catch (error) {
      console.error('Failed to load budget:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRecalculate = async () => {
    try {
      await budgetAPI.calculate(id);
      loadBudget();
    } catch (error) {
      console.error('Failed to recalculate:', error);
      alert('Failed to recalculate budget.');
    }
  };

  const handleGeneratePDF = async () => {
    setGeneratingPDF(true);
    try {
      const response = await budgetAPI.generatePDF(id);
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `weekly_budget_${budget.week_start}.pdf`;
      link.click();
      window.URL.revokeObjectURL(url);
      loadBudget(); // Reload to update pdf_generated status
    } catch (error) {
      console.error('Failed to generate PDF:', error);
      alert('Failed to generate PDF. Please try again.');
    } finally {
      setGeneratingPDF(false);
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading...</div>;
  }

  if (!budget) {
    return <div className="text-center py-8">Budget not found</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <button
            onClick={() => navigate('/budgets')}
            className="text-blue-600 hover:text-blue-800 mb-2"
          >
            ← Back to Budgets
          </button>
          <h1 className="text-2xl font-bold text-gray-800">
            Budget: {new Date(budget.week_start).toLocaleDateString()} - {new Date(budget.week_end).toLocaleDateString()}
          </h1>
        </div>
        <div className="flex space-x-2">
          <button
            onClick={handleRecalculate}
            className="flex items-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            <FiRefreshCw className="w-5 h-5 mr-2" />
            Recalculate
          </button>
          <button
            onClick={handleGeneratePDF}
            disabled={generatingPDF}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            <FiDownload className="w-5 h-5 mr-2" />
            {generatingPDF ? 'Generating...' : 'Generate PDF'}
          </button>
        </div>
      </div>

      {/* Budget Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <p className="text-sm text-gray-600 mb-1">Weekly Allowance</p>
          <p className="text-2xl font-bold text-blue-600">
            ${parseFloat(budget.weekly_allowance).toFixed(2)}
          </p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <p className="text-sm text-gray-600 mb-1">Total Income</p>
          <p className="text-2xl font-bold text-green-600">
            ${parseFloat(budget.total_debit).toFixed(2)}
          </p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <p className="text-sm text-gray-600 mb-1">Total Expenses</p>
          <p className="text-2xl font-bold text-red-600">
            ${parseFloat(budget.total_credit).toFixed(2)}
          </p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <p className="text-sm text-gray-600 mb-1">Savings</p>
          <p className={`text-2xl font-bold ${
            budget.savings_percentage >= 20 ? 'text-green-600' : 'text-red-600'
          }`}>
            ${parseFloat(budget.savings_amount).toFixed(2)} ({budget.savings_percentage}%)
          </p>
        </div>
      </div>

      {/* Budget Breakdown */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-lg font-semibold mb-4">Budget Breakdown</h2>
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-gray-600">Daily Food Budget</span>
            <span className="font-semibold">${parseFloat(budget.daily_food_budget).toFixed(2)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-600">Weekly Food Total (7 days)</span>
            <span className="font-semibold">${(parseFloat(budget.daily_food_budget) * 7).toFixed(2)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-600">Transport Budget</span>
            <span className="font-semibold">${parseFloat(budget.transport_budget).toFixed(2)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-600">Data Connection Budget</span>
            <span className="font-semibold">${parseFloat(budget.data_connection_budget).toFixed(2)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-600">Other Expenses Budget</span>
            <span className="font-semibold">${parseFloat(budget.other_expenses_budget).toFixed(2)}</span>
          </div>
          <div className="border-t pt-3 flex justify-between items-center">
            <span className="font-semibold text-gray-800">Total Allocated</span>
            <span className="font-bold text-gray-800">
              ${(
                parseFloat(budget.daily_food_budget) * 7 +
                parseFloat(budget.transport_budget) +
                parseFloat(budget.data_connection_budget) +
                parseFloat(budget.other_expenses_budget)
              ).toFixed(2)}
            </span>
          </div>
        </div>
      </div>

      {/* AI Recommendations */}
      {budget.ai_recommendations && (
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-lg font-semibold mb-4">AI Recommendations</h2>
          <div className="prose max-w-none">
            <pre className="whitespace-pre-wrap text-sm text-gray-700 bg-gray-50 p-4 rounded-lg">
              {budget.ai_recommendations}
            </pre>
          </div>
        </div>
      )}

      {/* Expenses List */}
      {budget.expenses && budget.expenses.length > 0 && (
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-lg font-semibold mb-4">Week Expenses</h2>
          <div className="divide-y divide-gray-200">
            {budget.expenses.map((expense) => (
              <div key={expense.id} className="py-3 flex justify-between items-center">
                <div>
                  <p className="font-medium">{expense.description}</p>
                  <p className="text-sm text-gray-500">
                    {expense.category && `${expense.category} • `}
                    {new Date(expense.date).toLocaleDateString()}
                  </p>
                </div>
                <span className={`font-semibold ${
                  expense.type === 'debit' ? 'text-green-600' : 'text-red-600'
                }`}>
                  {expense.type === 'debit' ? '+' : '-'}${parseFloat(expense.amount).toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default BudgetDetail;

