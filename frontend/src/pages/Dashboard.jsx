import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { expenseAPI, budgetAPI } from '../services/api';
import { FiDollarSign, FiArrowUp, FiArrowDown, FiCalendar } from 'react-icons/fi';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalIncome: 0,
    totalExpenses: 0,
    netAmount: 0,
    recentBudgets: [],
  });
  const [loading, setLoading] = useState(true);
  const [expenses, setExpenses] = useState([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [expensesRes, budgetsRes] = await Promise.all([
        expenseAPI.list(),
        budgetAPI.list(),
      ]);

      const expensesData = expensesRes.data.results || expensesRes.data;
      const budgetsData = budgetsRes.data.results || budgetsRes.data;

      const totalIncome = expensesData
        .filter((e) => e.type === 'debit')
        .reduce((sum, e) => sum + parseFloat(e.amount), 0);

      const totalExpenses = expensesData
        .filter((e) => e.type === 'credit')
        .reduce((sum, e) => sum + parseFloat(e.amount), 0);

      setExpenses(expensesData);
      setStats({
        totalIncome,
        totalExpenses,
        netAmount: totalIncome - totalExpenses,
        recentBudgets: budgetsData.slice(0, 5),
      });
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const chartData = {
    labels: expenses.slice(-7).map((e) => new Date(e.date).toLocaleDateString()),
    datasets: [
      {
        label: 'Expenses',
        data: expenses.slice(-7).map((e) => parseFloat(e.amount)),
        borderColor: 'rgb(239, 68, 68)',
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
      },
    ],
  };

  if (loading) {
    return <div className="text-center py-8">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Income</p>
              <p className="text-2xl font-bold text-green-600">${stats.totalIncome.toFixed(2)}</p>
            </div>
            <FiArrowUp className="w-8 h-8 text-green-600" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Expenses</p>
              <p className="text-2xl font-bold text-red-600">${stats.totalExpenses.toFixed(2)}</p>
            </div>
            <FiArrowDown className="w-8 h-8 text-red-600" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Net Amount</p>
              <p className={`text-2xl font-bold ${stats.netAmount >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                ${stats.netAmount.toFixed(2)}
              </p>
            </div>
            <FiDollarSign className="w-8 h-8 text-blue-600" />
          </div>
        </div>
      </div>

      {/* Chart */}
      {expenses.length > 0 && (
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-4">Recent Expenses Trend</h3>
          <Line data={chartData} />
        </div>
      )}

      {/* Recent Budgets */}
      <div className="bg-white p-6 rounded-lg shadow">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Recent Weekly Budgets</h3>
          <Link
            to="/budgets"
            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
          >
            View All
          </Link>
        </div>
        {stats.recentBudgets.length > 0 ? (
          <div className="space-y-3">
            {stats.recentBudgets.map((budget) => (
              <Link
                key={budget.id}
                to={`/budgets/${budget.id}`}
                className="block p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">
                      Week of {new Date(budget.week_start).toLocaleDateString()}
                    </p>
                    <p className="text-sm text-gray-600">
                      Allowance: ${budget.weekly_allowance} | Savings: {budget.savings_percentage}%
                    </p>
                  </div>
                  <FiCalendar className="w-5 h-5 text-gray-400" />
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <p>No budgets yet. Create your first weekly budget!</p>
            <Link
              to="/budgets"
              className="mt-4 inline-block text-blue-600 hover:text-blue-800 font-medium"
            >
              Create Budget
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;

