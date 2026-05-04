import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { doc, onSnapshot } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { Package, ChefHat, Bike, CheckCircle, XCircle, MapPin } from 'lucide-react';
import { motion } from 'motion/react';

const STATUS_STEPS = [
  { id: 'pending', label: 'Order Placed', icon: Package },
  { id: 'preparing', label: 'Preparing', icon: ChefHat },
  { id: 'picked', label: 'Picked Up', icon: Bike },
  { id: 'out_for_delivery', label: 'Out for Delivery', icon: Bike },
  { id: 'delivered', label: 'Delivered', icon: CheckCircle },
];

export default function OrderTracking() {
  const { id } = useParams();
  const [order, setOrder] = useState<any>(null);

  useEffect(() => {
    if (!id) return;
    const unsub = onSnapshot(doc(db, 'orders', id), 
      (docSnap) => {
        if (docSnap.exists()) {
          setOrder({ id: docSnap.id, ...docSnap.data() });
        }
      },
      (err) => handleFirestoreError(err, OperationType.GET, 'orders')
    );
    return () => unsub();
  }, [id]);

  if (!order) return <div className="text-center p-20">Loading order...</div>;

  const isCancelled = order.status === 'cancelled';
  let currentStepIndex = STATUS_STEPS.findIndex(s => s.id === order.status);
  if (currentStepIndex === -1) currentStepIndex = 0; // fallback

  return (
    <div className="max-w-2xl mx-auto space-y-8 pb-20">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold dark:text-white">Track Order</h1>
        <p className="text-gray-500">#{order.id.slice(-6).toUpperCase()}</p>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-3xl p-8 shadow-sm border border-gray-100 dark:border-gray-700">
        {isCancelled ? (
          <div className="flex flex-col items-center justify-center py-10 space-y-4 text-red-500">
            <XCircle size={64} />
            <h2 className="text-2xl font-bold">Order Cancelled</h2>
          </div>
        ) : (
          <div className="relative space-y-8">
            {STATUS_STEPS.map((step, i) => {
              const Icon = step.icon;
              const isActive = i <= currentStepIndex;
              const isCurrent = i === currentStepIndex;
              return (
                <div key={step.id} className="flex gap-6 relative z-10">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 border-4 ${isActive ? 'bg-primary-500 border-primary-100 text-white dark:border-primary-900/50' : 'bg-gray-100 border-white text-gray-400 dark:bg-gray-800 dark:border-gray-900'}`}>
                    <Icon size={20} />
                  </div>
                  <div className="pt-2">
                    <h3 className={`font-bold text-lg ${isActive ? 'text-black dark:text-white' : 'text-gray-400'}`}>
                      {step.label}
                    </h3>
                    {isCurrent && (
                      <motion.p 
                        initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }}
                        className="text-sm text-primary-600 mt-1"
                      >
                        {step.id === 'pending' ? 'Waiting for restaurant...' :
                         step.id === 'preparing' ? 'Dishing up your food...' :
                         step.id === 'picked' ? 'Driver is at the restaurant' :
                         step.id === 'out_for_delivery' ? 'Driver is on the way!' : 'Enjoy your meal!'}
                      </motion.p>
                    )}
                  </div>
                </div>
              );
            })}
            {/* Connecting line */}
            <div className="absolute top-6 bottom-6 left-6 w-0.5 bg-gray-100 dark:bg-gray-800 -z-0">
              <motion.div 
                className="w-full bg-primary-500"
                initial={{ height: 0 }}
                animate={{ height: `${(currentStepIndex / (STATUS_STEPS.length - 1)) * 100}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </div>
        )}
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
        <h3 className="font-bold border-b pb-3 mb-4 dark:border-gray-700 dark:text-white">Order Summary</h3>
        <div className="space-y-3 mb-4">
          {JSON.parse(order.items).map((item: any) => (
            <div key={item.id} className="flex justify-between text-sm">
              <span className="text-gray-600 dark:text-gray-300">{item.quantity} x {item.name}</span>
              <span className="font-medium dark:text-white">₹{item.price * item.quantity}</span>
            </div>
          ))}
        </div>
        <div className="flex justify-between border-t pt-4 font-bold dark:border-gray-700 dark:text-white">
          <span>Total Paid</span>
          <span>₹{order.totalAmount}</span>
        </div>
        <div className="mt-4 pt-4 border-t dark:border-gray-700 text-sm flex gap-2 items-start text-gray-500">
          <MapPin size={16} className="shrink-0 mt-0.5" />
          <p>{order.deliveryAddress}</p>
        </div>
      </div>
    </div>
  );
}
