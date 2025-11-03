import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { TransactionService } from '../services/transactionService';
import { 
  calculateCategoryStats, 
  generateChartData, 
  formatCurrency, 
  getDateRanges,
  calculateMonthlyStats
} from '../utils/calculations';
import { getCategoryById } from '../config/categories';
import { 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  PieChart, 
  Pie, 
  Cell, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend
} from 'recharts';
import { TrendingUp, TrendingDown, DollarSign, Calendar } from 'lucide-react';
import type { Transaction } from '../types';

export const Analytics: React.FC = () => {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('last30Days');

  useEffect(() => {
    if (!user) return;

    const ranges = getDateRanges();
    const selectedRange = ranges[dateRange as keyof typeof ranges];

    const unsubscribe = TransactionService.subscribeToUserTransactions(
      user.uid,
      (updatedTransactions) => {
        setTransactions(updatedTransactions);
        setLoading(false);
      },
      { dateRange: selectedRange }
    );

    return unsubscribe;
  }, [user, dateRange]);

  const chartData = generateChartData(transactions, 30);
  const expenseStats = calculateCategoryStats(transactions, 'expense');
  const incomeStats = calculateCategoryStats(transactions, 'income');
  const monthlyStats = calculateMonthlyStats(transactions);

  // Prepare data for expense pie chart
  const expensePieData = expenseStats.slice(0, 6).map((stat) => {
    const category = getCategoryById(stat.category);
    return {
      name: category?.name || stat.category,
      value: stat.amount,
      color: category?.color || '#6b7280',
    };
  });

  // Colors for charts
  const COLORS = ['#ef4444', '#3b82f6', '#8b5cf6', '#f59e0b', '#10b981', '#ec4899', '#6366f1', '#14b8a6'];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-gray-500" />
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="input-field"
          >
            <option value="last7Days">Last 7 Days</option>
            <option value="last30Days">Last 30 Days</option>
            <option value="last90Days">Last 3 Months</option>
            <option value="currentMonth">This Month</option>
            <option value="previousMonth">Last Month</option>
          </select>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Income</p>
              <p className="text-2xl font-bold text-success-600">
                {formatCurrency(monthlyStats.totalIncome)}
              </p>
            </div>
            <div className="bg-success-100 p-3 rounded-full">
              <TrendingUp className="h-6 w-6 text-success-600" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Expenses</p>
              <p className="text-2xl font-bold text-danger-600">
                {formatCurrency(monthlyStats.totalExpenses)}
              </p>
            </div>
            <div className="bg-danger-100 p-3 rounded-full">
              <TrendingDown className="h-6 w-6 text-danger-600" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Net Amount</p>
              <p className={`text-2xl font-bold ${
                monthlyStats.netAmount >= 0 ? 'text-success-600' : 'text-danger-600'
              }`}>
                {formatCurrency(monthlyStats.netAmount)}
              </p>
            </div>
            <div className="bg-primary-100 p-3 rounded-full">
              <DollarSign className="h-6 w-6 text-primary-600" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Avg Daily Spending</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(monthlyStats.totalExpenses / 30)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Income vs Expenses Over Time */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Income vs Expenses Trend</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="date" 
                  tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                />
                <YAxis tickFormatter={(value) => `$${value}`} />
                <Tooltip 
                  formatter={(value: number) => [formatCurrency(value)]}
                  labelFormatter={(label) => new Date(label).toLocaleDateString()}
                />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="income" 
                  stroke="#22c55e" 
                  strokeWidth={2}
                  name="Income"
                />
                <Line 
                  type="monotone" 
                  dataKey="expenses" 
                  stroke="#ef4444" 
                  strokeWidth={2}
                  name="Expenses"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Expense Categories Pie Chart */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Expense Categories</h3>
          {expensePieData.length > 0 ? (
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={expensePieData}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                    label
                  >
                    {expensePieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => [formatCurrency(value)]} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-80 flex items-center justify-center text-gray-500">
              <p>No expense data available</p>
            </div>
          )}
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Expense Categories */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Expense Categories</h3>
          {expenseStats.length > 0 ? (
            <div className="space-y-3">
              {expenseStats.slice(0, 8).map((stat, index) => {
                const category = getCategoryById(stat.category);
                return (
                  <div key={stat.category} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div 
                        className="w-4 h-4 rounded-full"
                        style={{ backgroundColor: category?.color || COLORS[index % COLORS.length] }}
                      ></div>
                      <span className="text-sm font-medium">
                        {category?.icon} {category?.name || stat.category}
                      </span>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-danger-600">
                        {formatCurrency(stat.amount)}
                      </p>
                      <p className="text-xs text-gray-500">
                        {stat.percentage.toFixed(1)}% • {stat.count} transactions
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="h-40 flex items-center justify-center text-gray-500">
              <p>No expense data available</p>
            </div>
          )}
        </div>

        {/* Top Income Sources */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Income Sources</h3>
          {incomeStats.length > 0 ? (
            <div className="space-y-3">
              {incomeStats.slice(0, 8).map((stat, index) => {
                const category = getCategoryById(stat.category);
                return (
                  <div key={stat.category} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div 
                        className="w-4 h-4 rounded-full"
                        style={{ backgroundColor: category?.color || COLORS[index % COLORS.length] }}
                      ></div>
                      <span className="text-sm font-medium">
                        {category?.icon} {category?.name || stat.category}
                      </span>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-success-600">
                        {formatCurrency(stat.amount)}
                      </p>
                      <p className="text-xs text-gray-500">
                        {stat.percentage.toFixed(1)}% • {stat.count} transactions
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="h-40 flex items-center justify-center text-gray-500">
              <p>No income data available</p>
            </div>
          )}
        </div>
      </div>

      {/* Net Flow Chart */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Daily Net Flow</h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="date" 
                tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              />
              <YAxis tickFormatter={(value) => `$${value}`} />
              <Tooltip 
                formatter={(value: number) => [formatCurrency(value)]}
                labelFormatter={(label) => new Date(label).toLocaleDateString()}
              />
              <Bar 
                dataKey="net" 
                fill="#3b82f6"
                name="Net Amount"
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};