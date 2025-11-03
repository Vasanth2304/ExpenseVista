import { format, startOfMonth, endOfMonth, subMonths } from 'date-fns';
import type { Transaction, MonthlyStats, CategoryStats, ChartData } from '../types';

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
};

export const formatDate = (date: string | Date): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return format(dateObj, 'MMM dd, yyyy');
};

export const formatDateShort = (date: string | Date): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return format(dateObj, 'MM/dd');
};

export const getCurrentMonth = (): { start: string; end: string } => {
  const now = new Date();
  return {
    start: startOfMonth(now).toISOString().split('T')[0],
    end: endOfMonth(now).toISOString().split('T')[0],
  };
};

export const getPreviousMonth = (): { start: string; end: string } => {
  const now = new Date();
  const prevMonth = subMonths(now, 1);
  return {
    start: startOfMonth(prevMonth).toISOString().split('T')[0],
    end: endOfMonth(prevMonth).toISOString().split('T')[0],
  };
};

export const calculateMonthlyStats = (
  transactions: Transaction[],
  month?: { start: string; end: string }
): MonthlyStats => {
  const { start, end } = month || getCurrentMonth();
  
  const monthlyTransactions = transactions.filter(transaction => {
    const transactionDate = new Date(transaction.date);
    return transactionDate >= new Date(start) && transactionDate <= new Date(end);
  });

  const totalIncome = monthlyTransactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpenses = monthlyTransactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  return {
    totalIncome,
    totalExpenses,
    netAmount: totalIncome - totalExpenses,
    transactionCount: monthlyTransactions.length,
  };
};

export const calculateCategoryStats = (
  transactions: Transaction[],
  type: 'expense' | 'income'
): CategoryStats[] => {
  const typeTransactions = transactions.filter(t => t.type === type);
  const total = typeTransactions.reduce((sum, t) => sum + t.amount, 0);

  const categoryTotals = typeTransactions.reduce((acc, transaction) => {
    const category = transaction.category;
    if (!acc[category]) {
      acc[category] = { amount: 0, count: 0 };
    }
    acc[category].amount += transaction.amount;
    acc[category].count += 1;
    return acc;
  }, {} as Record<string, { amount: number; count: number }>);

  return Object.entries(categoryTotals)
    .map(([category, data]) => ({
      category,
      amount: data.amount,
      count: data.count,
      percentage: total > 0 ? (data.amount / total) * 100 : 0,
    }))
    .sort((a, b) => b.amount - a.amount);
};

export const generateChartData = (
  transactions: Transaction[],
  days: number = 30
): ChartData[] => {
  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(endDate.getDate() - days);

  const chartData: ChartData[] = [];

  for (let i = 0; i < days; i++) {
    const currentDate = new Date(startDate);
    currentDate.setDate(startDate.getDate() + i);
    const dateString = currentDate.toISOString().split('T')[0];

    const dayTransactions = transactions.filter(t => t.date === dateString);
    
    const income = dayTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const expenses = dayTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    chartData.push({
      date: dateString,
      income,
      expenses,
      net: income - expenses,
    });
  }

  return chartData;
};

export const getDateRanges = () => {
  const today = new Date();
  const currentMonth = getCurrentMonth();
  const previousMonth = getPreviousMonth();
  
  const last7Days = {
    start: new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    end: today.toISOString().split('T')[0],
  };

  const last30Days = {
    start: new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    end: today.toISOString().split('T')[0],
  };

  const last90Days = {
    start: new Date(today.getTime() - 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    end: today.toISOString().split('T')[0],
  };

  return {
    today: {
      start: today.toISOString().split('T')[0],
      end: today.toISOString().split('T')[0],
    },
    last7Days,
    last30Days,
    last90Days,
    currentMonth,
    previousMonth,
  };
};