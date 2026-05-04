import { useState } from 'react';
import { useStore } from '../store/useStore';
import { useNavigate, Navigate } from 'react-router-dom';
import { collection, doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';

export default function Checkout() {
  const { user, profile, cart, clearCart } = useStore();
  const navigate = useNavigate();
  const [address, setAddress] = useState(profile?.address || '');
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [loading, setLoading] = useState(false);

  if (!user) return <Navigate to="/login" replace />;
  if (cart.length === 0) return <Navigate to="/cart" replace />;

  const subtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const total = subtotal + 40;

  const handlePlaceOrder = async () => {
    if (!address.trim()) return alert("Please enter delivery address");
    
    setLoading(true);
    try {
      const orderRef = doc(collection(db, 'orders'));
      await setDoc(orderRef, {
        userId: user.uid,
        restaurantId: cart[0].restaurantId, // Assuming 1 restaurant per order
        items: JSON.stringify(cart),
        status: 'pending',
        totalAmount: total,
        deliveryAddress: address,
        paymentMethod,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      
      clearCart();
      navigate(`/orders/${orderRef.id}`);
    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, 'orders');
      alert("Failed to place order.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <h1 className="text-3xl font-bold dark:text-white">Checkout</h1>
      
      <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 md:p-8 shadow-sm border border-gray-100 dark:border-gray-700 space-y-8">
        
        {/* Address */}
        <div>
          <h3 className="font-bold text-lg mb-3 dark:text-white">Delivery Address</h3>
          <textarea 
            rows={3}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Enter complete address, house no, landmark"
            className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl p-4 focus:outline-none focus:border-primary-500 dark:text-white"
          />
        </div>

        {/* Payment */}
        <div>
          <h3 className="font-bold text-lg mb-3 dark:text-white">Payment Method</h3>
          <div className="space-y-3">
            {[
              { id: 'cod', label: 'Cash on Delivery (COD)' },
              { id: 'upi', label: 'UPI (Simulation)' },
              { id: 'card', label: 'Credit/Debit Card (Simulation)' },
            ].map(method => (
              <label key={method.id} className={`flex items-center p-4 border rounded-xl cursor-pointer transition ${paymentMethod === method.id ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'border-gray-200 dark:border-gray-700 dark:text-gray-300'}`}>
                <input 
                  type="radio" 
                  name="payment" 
                  value={method.id} 
                  checked={paymentMethod === method.id}
                  onChange={() => setPaymentMethod(method.id)}
                  className="mr-4 w-5 h-5 text-primary-600 focus:ring-primary-500 border-gray-300"
                />
                <span className="font-medium">{method.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Bill */}
        <div className="pt-6 border-t dark:border-gray-700 flex justify-between items-center">
          <div>
            <p className="text-sm text-gray-500">Amount to pay</p>
            <p className="text-2xl font-bold dark:text-white">₹{total}</p>
          </div>
          <button 
            onClick={handlePlaceOrder}
            disabled={loading}
            className="bg-primary-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-primary-700 transition shadow-md disabled:opacity-50"
          >
            {loading ? 'Processing...' : 'Place Order'}
          </button>
        </div>
      </div>
    </div>
  );
}
