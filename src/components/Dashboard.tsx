import React, { useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { TransactionService } from '../services/transactionService';
import { formatCurrency, calculateMonthlyStats, getCurrentMonth, getPreviousMonth } from '../utils/calculations';
import { TrendingUp, TrendingDown, DollarSign, Activity, Plus } from 'lucide-react';
import type { Transaction, MonthlyStats } from '../types';

interface DashboardProps {
  onAddTransaction: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onAddTransaction }) => {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentMonthStats, setCurrentMonthStats] = useState<MonthlyStats>({
    totalIncome: 0,
    totalExpenses: 0,
    netAmount: 0,
    transactionCount: 0,
  });
  const [previousMonthStats, setPreviousMonthStats] = useState<MonthlyStats>({
    totalIncome: 0,
    totalExpenses: 0,
    netAmount: 0,
    transactionCount: 0,
  });

  useEffect(() => {
    if (!user) return;

    const unsubscribe = TransactionService.subscribeToUserTransactions(
      user.uid,
      (updatedTransactions) => {
        setTransactions(updatedTransactions);
        
        // Calculate current month stats
        const currentStats = calculateMonthlyStats(updatedTransactions, getCurrentMonth());
        setCurrentMonthStats(currentStats);
        
        // Calculate previous month stats
        const previousStats = calculateMonthlyStats(updatedTransactions, getPreviousMonth());
        setPreviousMonthStats(previousStats);
        
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [user]);

  const calculatePercentageChange = (current: number, previous: number): number => {
    if (previous === 0) return current > 0 ? 100 : 0;
    return ((current - previous) / previous) * 100;
  };

  const incomeChange = calculatePercentageChange(currentMonthStats.totalIncome, previousMonthStats.totalIncome);
  const expenseChange = calculatePercentageChange(currentMonthStats.totalExpenses, previousMonthStats.totalExpenses);
  const netChange = calculatePercentageChange(currentMonthStats.netAmount, previousMonthStats.netAmount);

  const recentTransactions = transactions.slice(0, 5);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Welcome back, {user?.displayName || 'User'}!
            </h1>
            <p className="text-gray-600 mt-1">Here's your financial overview for this month</p>
          </div>
          <button
            onClick={onAddTransaction}
            className="btn-primary flex items-center gap-2"
          >
            <Plus className="h-4 w-4" />
            Add Transaction
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Income */}
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Income</p>
              <p className="text-2xl font-bold text-success-600">
                {formatCurrency(currentMonthStats.totalIncome)}
              </p>
            </div>
            <div className="bg-success-100 p-3 rounded-full">
              <TrendingUp className="h-6 w-6 text-success-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center">
            <span className={`text-sm font-medium ${incomeChange >= 0 ? 'text-success-600' : 'text-danger-600'}`}>
              {incomeChange >= 0 ? '+' : ''}{incomeChange.toFixed(1)}%
            </span>
            <span className="text-sm text-gray-600 ml-2">from last month</span>
          </div>
        </div>

        {/* Total Expenses */}
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Expenses</p>
              <p className="text-2xl font-bold text-danger-600">
                {formatCurrency(currentMonthStats.totalExpenses)}
              </p>
            </div>
            <div className="bg-danger-100 p-3 rounded-full">
              <TrendingDown className="h-6 w-6 text-danger-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center">
            <span className={`text-sm font-medium ${expenseChange <= 0 ? 'text-success-600' : 'text-danger-600'}`}>
              {expenseChange >= 0 ? '+' : ''}{expenseChange.toFixed(1)}%
            </span>
            <span className="text-sm text-gray-600 ml-2">from last month</span>
          </div>
        </div>

        {/* Net Amount */}
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Net Amount</p>
              <p className={`text-2xl font-bold ${currentMonthStats.netAmount >= 0 ? 'text-success-600' : 'text-danger-600'}`}>
                {formatCurrency(currentMonthStats.netAmount)}
              </p>
            </div>
            <div className="bg-primary-100 p-3 rounded-full">
              <DollarSign className="h-6 w-6 text-primary-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center">
            <span className={`text-sm font-medium ${netChange >= 0 ? 'text-success-600' : 'text-danger-600'}`}>
              {netChange >= 0 ? '+' : ''}{netChange.toFixed(1)}%
            </span>
            <span className="text-sm text-gray-600 ml-2">from last month</span>
          </div>
        </div>

        {/* Transaction Count */}
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Transactions</p>
              <p className="text-2xl font-bold text-gray-900">
                {currentMonthStats.transactionCount}
              </p>
            </div>
            <div className="bg-gray-100 p-3 rounded-full">
              <Activity className="h-6 w-6 text-gray-600" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-sm text-gray-600">this month</span>
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900">Recent Transactions</h2>
          {transactions.length > 5 && (
            <button className="text-primary-600 hover:text-primary-700 font-medium text-sm">
              View All
            </button>
          )}
        </div>

        {recentTransactions.length === 0 ? (
          <div className="text-center py-12">
            <Activity className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No transactions yet</h3>
            <p className="text-gray-600 mb-4">Start tracking your finances by adding your first transaction</p>
            <button
              onClick={onAddTransaction}
              className="btn-primary"
            >
              Add Your First Transaction
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {recentTransactions.map((transaction) => (
              <div key={transaction.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className={`p-2 rounded-full ${
                    transaction.type === 'income' ? 'bg-success-100' : 'bg-danger-100'
                  }`}>
                    {transaction.type === 'income' ? (
                      <TrendingUp className="h-4 w-4 text-success-600" />
                    ) : (
                      <TrendingDown className="h-4 w-4 text-danger-600" />
                    )}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{transaction.description}</p>
                    <p className="text-sm text-gray-600">{transaction.category}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`font-semibold ${
                    transaction.type === 'income' ? 'text-success-600' : 'text-danger-600'
                  }`}>
                    {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
                  </p>
                  <p className="text-sm text-gray-600">{new Date(transaction.date).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};