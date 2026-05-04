import { useStore } from '../store/useStore';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Minus, Trash2, ArrowRight } from 'lucide-react';

export default function Cart() {
  const { cart, updateQuantity, removeFromCart } = useStore();
  const navigate = useNavigate();

  const subtotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const delivery = subtotal > 0 ? 40 : 0;
  const total = subtotal + delivery;

  if (cart.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="text-8xl mb-6">🛒</div>
        <h2 className="text-2xl font-bold dark:text-white mb-2">Your cart is empty</h2>
        <p className="text-gray-500 mb-8">Looks like you haven't added anything to your cart yet.</p>
        <Link to="/" className="bg-primary-600 text-white px-8 py-3 rounded-full font-medium hover:bg-primary-700 transition shadow-lg">
          Browse Restaurants
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <h1 className="text-3xl font-bold dark:text-white">Your Cart</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 space-y-6">
            {cart.map((item) => (
              <div key={item.id} className="flex justify-between items-center border-b pb-4 last:border-0 last:pb-0 dark:border-gray-700">
                <div>
                  <h3 className="font-bold text-lg dark:text-white">{item.name}</h3>
                  <p className="font-semibold text-gray-500">₹{item.price}</p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-3 bg-gray-100 dark:bg-gray-900 px-3 py-1.5 rounded-xl">
                    <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="text-gray-600 dark:text-gray-400 hover:text-black dark:hover:text-white"><Minus size={16} /></button>
                    <span className="font-bold w-4 text-center dark:text-white">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="text-primary-600 hover:text-primary-700"><Plus size={16} /></button>
                  </div>
                  <button onClick={() => removeFromCart(item.id)} className="text-gray-400 hover:text-red-500 transition">
                    <Trash2 size={20} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
            <h3 className="font-bold text-lg mb-4 border-b pb-2 dark:text-white dark:border-gray-700">Bill Details</h3>
            <div className="space-y-3 text-sm text-gray-600 dark:text-gray-300">
              <div className="flex justify-between">
                <span>Item Total</span>
                <span>₹{subtotal}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery Fee</span>
                <span>₹{delivery}</span>
              </div>
              <div className="flex justify-between font-bold text-lg text-black dark:text-white pt-2 border-t dark:border-gray-700">
                <span>To Pay</span>
                <span>₹{total}</span>
              </div>
            </div>
            <button 
              onClick={() => navigate('/checkout')}
              className="w-full mt-6 bg-primary-600 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-primary-700 transition"
            >
              Checkout <ArrowRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
