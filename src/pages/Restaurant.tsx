import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { doc, getDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useStore } from '../store/useStore';
import { Star, Clock, MapPin, Plus, Loader } from 'lucide-react';
import { motion } from 'motion/react';

export default function Restaurant() {
  const { id } = useParams();
  const { addToCart, cart } = useStore();
  
  const [restaurant, setRestaurant] = useState<any>(null);
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    const fetchData = async () => {
      try {
        const restDoc = await getDoc(doc(db, 'restaurants', id));
        if (restDoc.exists()) {
          setRestaurant({ id: restDoc.id, ...restDoc.data() });
        }
        
        const q = query(collection(db, 'items'), where('restaurantId', '==', id));
        const snap = await getDocs(q);
        setItems(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, 'restaurants/items');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  if (loading) return <div className="flex justify-center p-20"><Loader className="animate-spin text-primary-500" size={40}/></div>;
  if (!restaurant) return <div className="text-center p-20">Restaurant not found</div>;

  return (
    <div className="space-y-8 pb-20">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 rounded-3xl overflow-hidden shadow-sm border border-gray-100 dark:border-gray-700">
        <div className="h-64 sm:h-80 relative">
          <img src={restaurant.imageUrl || 'https://images.unsplash.com/photo-1552566626-52f8b828add9'} alt={restaurant.name} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex flex-col justify-end p-6 sm:p-10 text-white">
            <h1 className="text-4xl font-bold mb-2">{restaurant.name}</h1>
            <p className="text-gray-200">{restaurant.tags?.join(', ')}</p>
          </div>
        </div>
        <div className="p-6 flex flex-wrap gap-6 items-center border-t border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-2">
            <Star className="text-yellow-400 fill-yellow-400" />
            <span className="font-bold dark:text-white">{restaurant.rating}</span>
          </div>
          <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
            <Clock size={18} />
            <span>{restaurant.deliveryTime}</span>
          </div>
          <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
            <MapPin size={18} />
            <span>Barabanki</span>
          </div>
        </div>
      </div>

      {/* Menu */}
      <div>
        <h2 className="text-2xl font-bold mb-6 dark:text-white border-b pb-2 dark:border-gray-700">Full Menu</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {items.map((item, i) => {
            const qtyInCart = cart.find(ci => ci.id === item.id)?.quantity || 0;
            return (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                key={item.id} 
                className="bg-white dark:bg-gray-800 p-4 rounded-2xl flex gap-4 shadow-sm border border-gray-100 dark:border-gray-700 hover:border-primary-200 transition"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`w-3 h-3 rounded-full border border-gray-300 flex items-center justify-center p-[2px]`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${item.isVeg ? 'bg-green-500' : 'bg-red-500'}`} />
                    </span>
                    <h3 className="font-bold text-lg dark:text-white">{item.name}</h3>
                  </div>
                  <p className="font-semibold text-gray-700 dark:text-gray-300 mb-2">₹{item.price}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2">{item.description}</p>
                </div>
                <div className="flex flex-col items-center justify-between">
                  <img src={item.imageUrl || 'https://via.placeholder.com/100'} alt={item.name} className="w-24 h-24 object-cover rounded-xl shadow-sm" />
                  <div className="relative -mt-4">
                    <button 
                      onClick={() => addToCart(item, restaurant.id!)}
                      className="bg-primary-50 text-primary-600 border border-primary-200 px-6 py-1.5 rounded-lg font-bold text-sm hover:bg-primary-100 transition shadow-sm bg-white dark:bg-gray-800 dark:border-gray-600 dark:text-primary-400"
                    >
                      ADD
                    </button>
                    {qtyInCart > 0 && (
                      <span className="absolute -top-2 -right-2 bg-brand-orange text-white w-5 h-5 flex items-center justify-center rounded-full text-xs font-bold shadow-md">
                        {qtyInCart}
                      </span>
                    )}
                  </div>
                </div>
              </motion.div>
            )
          })}
          {items.length === 0 && (
            <p className="text-gray-500 col-span-full">No items added to this restaurant yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
