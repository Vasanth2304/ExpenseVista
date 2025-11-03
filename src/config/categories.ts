import type { Category } from '../types';

export const DEFAULT_EXPENSE_CATEGORIES: Category[] = [
  { id: 'food', name: 'Food & Dining', type: 'expense', icon: '🍽️', color: '#ef4444' },
  { id: 'transport', name: 'Transportation', type: 'expense', icon: '🚗', color: '#3b82f6' },
  { id: 'shopping', name: 'Shopping', type: 'expense', icon: '🛍️', color: '#8b5cf6' },
  { id: 'entertainment', name: 'Entertainment', type: 'expense', icon: '🎬', color: '#f59e0b' },
  { id: 'bills', name: 'Bills & Utilities', type: 'expense', icon: '📄', color: '#10b981' },
  { id: 'healthcare', name: 'Healthcare', type: 'expense', icon: '🏥', color: '#ec4899' },
  { id: 'education', name: 'Education', type: 'expense', icon: '📚', color: '#6366f1' },
  { id: 'travel', name: 'Travel', type: 'expense', icon: '✈️', color: '#14b8a6' },
  { id: 'groceries', name: 'Groceries', type: 'expense', icon: '🛒', color: '#84cc16' },
  { id: 'fitness', name: 'Fitness & Sports', type: 'expense', icon: '💪', color: '#f97316' },
  { id: 'personal-care', name: 'Personal Care', type: 'expense', icon: '💄', color: '#d946ef' },
  { id: 'home', name: 'Home & Garden', type: 'expense', icon: '🏠', color: '#059669' },
  { id: 'insurance', name: 'Insurance', type: 'expense', icon: '🛡️', color: '#7c3aed' },
  { id: 'gifts', name: 'Gifts & Donations', type: 'expense', icon: '🎁', color: '#dc2626' },
  { id: 'other-expense', name: 'Other', type: 'expense', icon: '💸', color: '#6b7280' }
];

export const DEFAULT_INCOME_CATEGORIES: Category[] = [
  { id: 'salary', name: 'Salary', type: 'income', icon: '💰', color: '#22c55e' },
  { id: 'freelance', name: 'Freelance', type: 'income', icon: '💻', color: '#3b82f6' },
  { id: 'investment', name: 'Investment Returns', type: 'income', icon: '📈', color: '#8b5cf6' },
  { id: 'business', name: 'Business Income', type: 'income', icon: '🏢', color: '#f59e0b' },
  { id: 'rental', name: 'Rental Income', type: 'income', icon: '🏘️', color: '#10b981' },
  { id: 'bonus', name: 'Bonus', type: 'income', icon: '🎯', color: '#ec4899' },
  { id: 'refund', name: 'Refunds', type: 'income', icon: '↩️', color: '#6366f1' },
  { id: 'gift-income', name: 'Gifts Received', type: 'income', icon: '🎁', color: '#14b8a6' },
  { id: 'other-income', name: 'Other Income', type: 'income', icon: '💵', color: '#84cc16' }
];

export const ALL_CATEGORIES = [...DEFAULT_EXPENSE_CATEGORIES, ...DEFAULT_INCOME_CATEGORIES];

export const getCategoryById = (id: string): Category | undefined => {
  return ALL_CATEGORIES.find(category => category.id === id);
};

export const getCategoriesByType = (type: 'expense' | 'income'): Category[] => {
  return type === 'expense' ? DEFAULT_EXPENSE_CATEGORIES : DEFAULT_INCOME_CATEGORIES;
};