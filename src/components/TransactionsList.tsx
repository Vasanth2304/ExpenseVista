import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { TransactionService } from '../services/transactionService';
import { getCategoryById, getCategoriesByType } from '../config/categories';
import { formatCurrency, formatDate, getDateRanges } from '../utils/calculations';
import { Edit, Trash2, Search, Filter, TrendingUp, TrendingDown } from 'lucide-react';
import type { Transaction, TransactionFilters } from '../types';

interface TransactionsListProps {
  onEditTransaction: (transaction: Transaction) => void;
}

export const TransactionsList: React.FC<TransactionsListProps> = ({ onEditTransaction }) => {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<TransactionFilters>({
    type: 'all',
    category: '',
    search: '',
    dateRange: getDateRanges().currentMonth,
  });
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    if (!user) return;

    const unsubscribe = TransactionService.subscribeToUserTransactions(
      user.uid,
      (updatedTransactions) => {
        setTransactions(updatedTransactions);
        setLoading(false);
      },
      filters
    );

    return unsubscribe;
  }, [user, filters]);

  const handleDeleteTransaction = async (transactionId: string) => {
    if (!window.confirm('Are you sure you want to delete this transaction?')) return;

    try {
      await TransactionService.deleteTransaction(transactionId);
    } catch (error) {
      console.error('Failed to delete transaction:', error);
    }
  };

  const handleFilterChange = (key: keyof TransactionFilters, value: unknown) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
    }));
  };

  const clearFilters = () => {
    setFilters({
      type: 'all',
      category: '',
      search: '',
      dateRange: getDateRanges().currentMonth,
    });
  };

  const dateRanges = getDateRanges();
  const categories = filters.type === 'all' 
    ? [] 
    : getCategoriesByType(filters.type as 'expense' | 'income');

  const totalAmount = transactions.reduce((sum, transaction) => {
    return transaction.type === 'income' 
      ? sum + transaction.amount 
      : sum - transaction.amount;
  }, 0);

  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpenses = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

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
        <h1 className="text-2xl font-bold text-gray-900">Transactions</h1>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="btn-secondary flex items-center gap-2"
        >
          <Filter className="h-4 w-4" />
          Filters
        </button>
      </div>

      {/* Filters */}
      {showFilters && (
        <div className="card">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
            {/* Search */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Search
              </label>
              <div className="relative">
                <Search className="h-4 w-4 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                <input
                  type="text"
                  value={filters.search || ''}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                  className="input-field pl-9"
                  placeholder="Search transactions..."
                />
              </div>
            </div>

            {/* Type Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Type
              </label>
              <select
                value={filters.type}
                onChange={(e) => handleFilterChange('type', e.target.value)}
                className="input-field"
              >
                <option value="all">All Types</option>
                <option value="expense">Expenses</option>
                <option value="income">Income</option>
              </select>
            </div>

            {/* Category Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Category
              </label>
              <select
                value={filters.category || ''}
                onChange={(e) => handleFilterChange('category', e.target.value)}
                className="input-field"
                disabled={filters.type === 'all'}
              >
                <option value="">All Categories</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.icon} {category.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Date Range */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date Range
              </label>
              <select
                value={JSON.stringify(filters.dateRange)}
                onChange={(e) => handleFilterChange('dateRange', JSON.parse(e.target.value))}
                className="input-field"
              >
                <option value={JSON.stringify(dateRanges.today)}>Today</option>
                <option value={JSON.stringify(dateRanges.last7Days)}>Last 7 Days</option>
                <option value={JSON.stringify(dateRanges.last30Days)}>Last 30 Days</option>
                <option value={JSON.stringify(dateRanges.currentMonth)}>This Month</option>
                <option value={JSON.stringify(dateRanges.previousMonth)}>Last Month</option>
                <option value={JSON.stringify(dateRanges.last90Days)}>Last 3 Months</option>
              </select>
            </div>
          </div>

          <button
            onClick={clearFilters}
            className="btn-secondary text-sm"
          >
            Clear Filters
          </button>
        </div>
      )}

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Income</p>
              <p className="text-xl font-bold text-success-600">{formatCurrency(totalIncome)}</p>
            </div>
            <div className="bg-success-100 p-3 rounded-full">
              <TrendingUp className="h-5 w-5 text-success-600" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Expenses</p>
              <p className="text-xl font-bold text-danger-600">{formatCurrency(totalExpenses)}</p>
            </div>
            <div className="bg-danger-100 p-3 rounded-full">
              <TrendingDown className="h-5 w-5 text-danger-600" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Net Amount</p>
              <p className={`text-xl font-bold ${totalAmount >= 0 ? 'text-success-600' : 'text-danger-600'}`}>
                {formatCurrency(totalAmount)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Transactions List */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-900">
            Transaction History ({transactions.length} transactions)
          </h2>
        </div>

        {transactions.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              {filters.search || filters.category || filters.type !== 'all' ? (
                <>
                  <Search className="h-12 w-12 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No transactions found</h3>
                  <p className="text-gray-600">Try adjusting your filters or search terms</p>
                </>
              ) : (
                <>
                  <TrendingUp className="h-12 w-12 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No transactions yet</h3>
                  <p className="text-gray-600">Start by adding your first transaction</p>
                </>
              )}
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Transaction
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Amount
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {transactions.map((transaction) => {
                  const category = getCategoryById(transaction.category);
                  return (
                    <tr key={transaction.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className={`p-2 rounded-full mr-3 ${
                            transaction.type === 'income' ? 'bg-success-100' : 'bg-danger-100'
                          }`}>
                            {transaction.type === 'income' ? (
                              <TrendingUp className="h-4 w-4 text-success-600" />
                            ) : (
                              <TrendingDown className="h-4 w-4 text-danger-600" />
                            )}
                          </div>
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              {transaction.description}
                            </div>
                            <div className="text-sm text-gray-500">
                              {transaction.type === 'income' ? 'Income' : 'Expense'}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {category ? `${category.icon} ${category.name}` : transaction.category}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatDate(transaction.date)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <span className={`text-sm font-semibold ${
                          transaction.type === 'income' ? 'text-success-600' : 'text-danger-600'
                        }`}>
                          {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() => onEditTransaction(transaction)}
                            className="text-primary-600 hover:text-primary-900 p-1"
                            title="Edit transaction"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteTransaction(transaction.id)}
                            className="text-danger-600 hover:text-danger-900 p-1"
                            title="Delete transaction"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};