import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDocs,
  query,
  where,
  orderBy,
  onSnapshot,
  serverTimestamp
} from 'firebase/firestore';
import { db, auth } from '../config/firebase';
import type { Transaction, TransactionFilters } from '../types';

export class TransactionService {
  private static readonly COLLECTION_NAME = 'transactions';

  static async createTransaction(
    userId: string,
    transactionData: Omit<Transaction, 'id' | 'userId' | 'createdAt' | 'updatedAt'>
  ): Promise<string> {
    try {
      const docRef = await addDoc(collection(db, this.COLLECTION_NAME), {
        ...transactionData,
        userId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return docRef.id;
    } catch (error) {
      console.error('Error creating transaction:', error);
      throw new Error('Failed to create transaction');
    }
  }

  static async updateTransaction(
    transactionId: string,
    updates: Partial<Omit<Transaction, 'id' | 'userId' | 'createdAt'>>
  ): Promise<void> {
    try {
      const docRef = doc(db, this.COLLECTION_NAME, transactionId);
      await updateDoc(docRef, {
        ...updates,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      console.error('Error updating transaction:', error);
      throw new Error('Failed to update transaction');
    }
  }

  static async deleteTransaction(transactionId: string): Promise<void> {
    try {
      const docRef = doc(db, this.COLLECTION_NAME, transactionId);
      await deleteDoc(docRef);
    } catch (error) {
      console.error('Error deleting transaction:', error);
      throw new Error('Failed to delete transaction');
    }
  }

  static async getUserTransactions(userId: string, filters?: TransactionFilters): Promise<Transaction[]> {
    try {
      let q = query(
        collection(db, this.COLLECTION_NAME),
        where('userId', '==', userId),
        orderBy('date', 'desc')
      );

      // Apply filters
      if (filters?.type && filters.type !== 'all') {
        q = query(q, where('type', '==', filters.type));
      }

      if (filters?.category) {
        q = query(q, where('category', '==', filters.category));
      }

      const querySnapshot = await getDocs(q);
      const transactions: Transaction[] = [];

      querySnapshot.forEach((doc) => {
        const data = doc.data();
        transactions.push({
          id: doc.id,
          ...data,
          createdAt: data.createdAt?.toDate?.()?.toISOString() || data.createdAt,
          updatedAt: data.updatedAt?.toDate?.()?.toISOString() || data.updatedAt,
        } as Transaction);
      });

      // Apply date range filter if specified
      if (filters?.dateRange) {
        const { start, end } = filters.dateRange;
        return transactions.filter(transaction => {
          const transactionDate = new Date(transaction.date);
          return transactionDate >= new Date(start) && transactionDate <= new Date(end);
        });
      }

      // Apply search filter if specified
      if (filters?.search) {
        const searchTerm = filters.search.toLowerCase();
        return transactions.filter(transaction =>
          transaction.description.toLowerCase().includes(searchTerm) ||
          transaction.category.toLowerCase().includes(searchTerm)
        );
      }

      return transactions;
    } catch (error) {
      console.error('Error fetching transactions:', error);
      throw new Error('Failed to fetch transactions');
    }
  }

  static subscribeToUserTransactions(
    userId: string,
    callback: (transactions: Transaction[]) => void,
    filters?: TransactionFilters
  ): () => void {
    // Debug: Log authentication status
    console.log('Setting up subscription for user:', userId);
    console.log('Auth object:', auth.currentUser);
    
    if (!userId) {
      console.error('No userId provided to subscribeToUserTransactions');
      return () => {};
    }
    let q = query(
      collection(db, this.COLLECTION_NAME),
      where('userId', '==', userId),
      orderBy('date', 'desc')
    );

    // Apply filters
    if (filters?.type && filters.type !== 'all') {
      q = query(q, where('type', '==', filters.type));
    }

    if (filters?.category) {
      q = query(q, where('category', '==', filters.category));
    }

    return onSnapshot(q, (querySnapshot) => {
      const transactions: Transaction[] = [];
      
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        transactions.push({
          id: doc.id,
          ...data,
          createdAt: data.createdAt?.toDate?.()?.toISOString() || data.createdAt,
          updatedAt: data.updatedAt?.toDate?.()?.toISOString() || data.updatedAt,
        } as Transaction);
      });

      // Apply client-side filters
      let filteredTransactions = transactions;

      if (filters?.dateRange) {
        const { start, end } = filters.dateRange;
        filteredTransactions = transactions.filter(transaction => {
          const transactionDate = new Date(transaction.date);
          return transactionDate >= new Date(start) && transactionDate <= new Date(end);
        });
      }

      if (filters?.search) {
        const searchTerm = filters.search.toLowerCase();
        filteredTransactions = filteredTransactions.filter(transaction =>
          transaction.description.toLowerCase().includes(searchTerm) ||
          transaction.category.toLowerCase().includes(searchTerm)
        );
      }

      callback(filteredTransactions);
    }, (error) => {
      console.error('Error in transaction subscription:', error);
      console.error('Error code:', error.code);
      console.error('Error message:', error.message);
      console.error('User ID:', userId);
      
      // Provide more specific error information
      if (error.code === 'permission-denied') {
        console.error('Permission denied. Check Firestore security rules.');
      }
    });
  }
}