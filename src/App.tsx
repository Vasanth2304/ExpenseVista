import React, { useState } from 'react';
import { AuthProvider } from './contexts/AuthContext';
import { useAuth } from './hooks/useAuth';
import { AuthForm } from './components/AuthForm';
import { Navigation } from './components/Navigation';
import { Dashboard } from './components/Dashboard';
import { TransactionsList } from './components/TransactionsList';
import { TransactionForm } from './components/TransactionForm';
import { Analytics } from './components/Analytics';
import type { Transaction } from './types';
import './firebaseTest'; // Import Firebase connection test

const AppContent: React.FC = () => {
  const { user, loading } = useAuth();
  const [isLoginForm, setIsLoginForm] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showTransactionForm, setShowTransactionForm] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | undefined>();

  const handleAddTransaction = () => {
    setEditingTransaction(undefined);
    setShowTransactionForm(true);
  };

  const handleEditTransaction = (transaction: Transaction) => {
    setEditingTransaction(transaction);
    setShowTransactionForm(true);
  };

  const handleCloseTransactionForm = () => {
    setShowTransactionForm(false);
    setEditingTransaction(undefined);
  };

  const handleSaveTransaction = () => {
    setShowTransactionForm(false);
    setEditingTransaction(undefined);
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  // Show loading spinner while checking authentication
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading ExpenseVista...</p>
          <p className="text-xs text-gray-500 mt-2">Check browser console (F12) for debug info</p>
        </div>
      </div>
    );
  }

  // Show authentication form if user is not logged in
  if (!user) {
    return (
      <AuthForm 
        isLogin={isLoginForm} 
        onToggle={() => setIsLoginForm(!isLoginForm)} 
      />
    );
  }

  // Render main application for authenticated users
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex h-screen">
        {/* Navigation Sidebar */}
        <Navigation
          activeTab={activeTab}
          onTabChange={setActiveTab}
          isMobileMenuOpen={isMobileMenuOpen}
          onMobileMenuToggle={toggleMobileMenu}
        />

        {/* Main Content Area */}
        <div className="flex-1 lg:ml-0">
          {/* Mobile header spacer */}
          <div className="lg:hidden h-16"></div>
          
          {/* Page Content */}
          <main className="h-full overflow-y-auto">
            <div className="p-4 lg:p-8 pb-20 lg:pb-8">
              {activeTab === 'dashboard' && (
                <Dashboard onAddTransaction={handleAddTransaction} />
              )}
              
              {activeTab === 'transactions' && (
                <TransactionsList onEditTransaction={handleEditTransaction} />
              )}
              
              {activeTab === 'analytics' && (
                <Analytics />
              )}
            </div>
          </main>
        </div>
      </div>

      {/* Transaction Form Modal */}
      {showTransactionForm && (
        <TransactionForm
          transaction={editingTransaction}
          onClose={handleCloseTransactionForm}
          onSave={handleSaveTransaction}
        />
      )}

      {/* Floating Add Button (Mobile) */}
      <button
        onClick={handleAddTransaction}
        className="lg:hidden fixed bottom-6 right-6 bg-primary-600 hover:bg-primary-700 text-white p-4 rounded-full shadow-lg transition-colors duration-200 z-40"
      >
        <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
      </button>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};

export default App;
