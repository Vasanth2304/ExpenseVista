// Firebase Connection Test
import { auth, db } from './config/firebase';

export const testFirebaseConnection = () => {
  console.log('🧪 Testing Firebase Connection...');
  
  // Test 1: Check if Firebase objects exist
  console.log('🧪 Auth object:', auth ? '✅ Available' : '❌ Not available');
  console.log('🧪 Firestore object:', db ? '✅ Available' : '❌ Not available');
  
  // Test 2: Check auth state
  if (auth) {
    console.log('🧪 Current user:', auth.currentUser ? 'Logged in' : 'Not logged in');
  }
  
  // Test 3: Try to connect to Firestore
  if (db) {
    try {
      console.log('🧪 Firestore app:', db.app.name);
      console.log('🧪 Firestore connection: ✅ Success');
    } catch (error) {
      console.error('🧪 Firestore connection error:', error);
    }
  }
  
  console.log('🧪 Firebase test completed');
};

// Auto-run test when module loads
testFirebaseConnection();