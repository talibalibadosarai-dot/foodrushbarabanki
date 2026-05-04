import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { LogIn } from 'lucide-react';

export default function Login() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError('');
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      
      // Check if user exists
      const userRef = doc(db, 'users', user.uid);
      const docSnap = await getDoc(userRef);
      
      if (!docSnap.exists()) {
        try {
          // Setup new user
          await setDoc(userRef, {
            email: user.email,
            name: user.displayName || 'Food Rush User',
            phone: user.phoneNumber || '',
            address: '',
            role: 'user', // Set default user
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (e) {
          handleFirestoreError(e, OperationType.CREATE, 'users');
        }
      }
      
      navigate('/');
    } catch (err: any) {
      if (err.code === 'auth/unauthorized-domain') {
        console.error("The domain is not authorized in Firebase. Please add this domain in the Firebase Console -> Authentication -> Settings -> Authorized domains.");
      } else {
        console.error("Login Error:", err);
      }
      setError('Login failed. Please try again or contact support.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh]">
      <div className="bg-white dark:bg-gray-800 p-8 rounded-3xl shadow-xl w-full max-w-md text-center border border-gray-100 dark:border-gray-700">
        <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center mx-auto mb-6">
          <LogIn className="text-primary-600 dark:text-primary-400" size={32} />
        </div>
        <h1 className="text-3xl font-bold mb-2 dark:text-white">Welcome Back</h1>
        <p className="text-gray-500 dark:text-gray-400 mb-8">Sign in to order your favorite food</p>
        
        {error && (
          <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-6 text-sm text-left">
            {error}
          </div>
        )}
        
        <button 
          onClick={handleGoogleLogin}
          disabled={loading}
          className="w-full flex items-center justify-center gap-3 bg-white text-gray-800 border-2 border-gray-200 py-3 px-4 rounded-xl hover:bg-gray-50 font-medium transition disabled:opacity-50"
        >
          <img src="https://www.google.com/favicon.ico" alt="Google" className="w-5 h-5" />
          {loading ? 'Signing in...' : 'Continue with Google'}
        </button>
        
        <p className="mt-8 text-sm text-gray-500">
          By signing in you accept our terms and conditions.
        </p>
      </div>
    </div>
  );
}
