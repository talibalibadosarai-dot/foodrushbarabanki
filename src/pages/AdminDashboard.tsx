import { useEffect, useState } from 'react';
import { useStore } from '../store/useStore';
import { Navigate } from 'react-router-dom';
import { collection, query, getDocs, doc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { LayoutDashboard, Users, Store, Coffee, ChevronRight, Plus, Package } from 'lucide-react';
import { format } from 'date-fns';

// Helper to seed data if empty
async function seedMockData() {
  const restaurants = [
    { id: 'rest1', name: "Pizza Hut", rating: 4.5, deliveryTime: "30-40 min", imageUrl: "https://images.unsplash.com/photo-1513104890138-7c749659a591", tags: ["Pizza", "Fast Food"], isOpen: true, lat: 26.9272, lng: 81.1890 },
    { id: 'rest2', name: "Burger King", rating: 4.2, deliveryTime: "25-35 min", imageUrl: "https://images.unsplash.com/photo-1550547660-d9450f859349", tags: ["Burger", "American"], isOpen: true, lat: 26.9300, lng: 81.1850 },
    { id: 'rest3', name: "Biryani Blues", rating: 4.6, deliveryTime: "40-50 min", imageUrl: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8", tags: ["Biryani", "Indian"], isOpen: true, lat: 26.9250, lng: 81.1920 },
    { id: 'rest4', name: "Sweet Tooth", rating: 4.8, deliveryTime: "15-25 min", imageUrl: "https://images.unsplash.com/photo-1481391319762-47dcb729566d", tags: ["Desserts", "Sweets"], isOpen: true, lat: 26.9200, lng: 81.1800 }
  ];

  const items = [
    { id: 'item1', restaurantId: 'rest1', name: "Margherita Pizza", price: 299, category: "Pizza", imageUrl: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002", description: "Classic cheese pizza", isVeg: true },
    { id: 'item2', restaurantId: 'rest1', name: "Pepperoni Pizza", price: 399, category: "Pizza", imageUrl: "https://images.unsplash.com/photo-1628840042765-356cda07504e", description: "Spicy pepperoni", isVeg: false },
    { id: 'item3', restaurantId: 'rest2', name: "Whopper Burger", price: 199, category: "Burger", imageUrl: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd", description: "Signature burger", isVeg: false },
    { id: 'item4', restaurantId: 'rest3', name: "Chicken Biryani", price: 349, category: "Biryani", imageUrl: "https://images.unsplash.com/photo-1631515243349-e0cb75fb8d3a", description: "Aromatic dum biryani", isVeg: false },
    { id: 'item5', restaurantId: 'rest4', name: "Chocolate Cake", price: 149, category: "Desserts", imageUrl: "https://images.unsplash.com/photo-1578985545062-69928b1eaab3", description: "Rich chocolate slice", isVeg: true },
  ];

  const recipes = [
    { id: 'recipe1', title: 'Homemade Margherita Pizza', imageUrl: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002', ingredients: ['Pizza dough', 'Tomato Sauce', 'Mozzarella', 'Basil', 'Olive oil'], steps: ['Preheat oven to 250C', 'Roll dough', 'Spread sauce', 'Add cheese and basil', 'Bake for 10-12 mins'] },
    { id: 'recipe2', title: 'Chicken Biryani', imageUrl: 'https://images.unsplash.com/photo-1631515243349-e0cb75fb8d3a', ingredients: ['Basmati Rice', 'Chicken', 'Yogurt', 'Biryani Masala', 'Onions', 'Mint', 'Saffron'], steps: ['Marinate chicken with yogurt and spices', 'Fry onions until golden brown', 'Partially cook the rice', 'Layer chicken, rice, onions, and mint', 'Cook on low heat (dum) for 30 mins'] }
  ];

  for (const r of restaurants) {
    await setDoc(doc(db, 'restaurants', r.id), { ...r, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
  }
  for (const i of items) {
    await setDoc(doc(db, 'items', i.id), { ...i, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
  }
  for (const rec of recipes) {
    await setDoc(doc(db, 'recipes', rec.id), { ...rec, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
  }
}

export default function AdminDashboard() {
  const { user, profile } = useStore();
  const [activeTab, setActiveTab] = useState('orders');
  const [data, setData] = useState<{orders: any[], users: any[], restaurants: any[], items: any[]}>({orders:[], users:[], restaurants:[], items:[]});
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [oSnap, uSnap, rSnap, iSnap] = await Promise.all([
        getDocs(query(collection(db, 'orders'))),
        getDocs(query(collection(db, 'users'))),
        getDocs(query(collection(db, 'restaurants'))),
        getDocs(query(collection(db, 'items')))
      ]);
      setData({
        orders: oSnap.docs.map(d => ({id: d.id, ...d.data()})).sort((a:any,b:any) => {
          const bTime = b.createdAt?.toMillis ? b.createdAt.toMillis() : new Date(b.createdAt).getTime();
          const aTime = a.createdAt?.toMillis ? a.createdAt.toMillis() : new Date(a.createdAt).getTime();
          return bTime - aTime;
        }),
        users: uSnap.docs.map(d => ({id: d.id, ...d.data()})),
        restaurants: rSnap.docs.map(d => ({id: d.id, ...d.data()})),
        items: iSnap.docs.map(d => ({id: d.id, ...d.data()}))
      });
    } catch (e) {
      console.error(e);
      handleFirestoreError(e, OperationType.LIST, 'admin_collections');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (profile?.role === 'admin') fetchData();
  }, [profile]);

  if (!user || profile?.role !== 'admin') return <Navigate to="/" replace />;

  const handleUpdateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), { status: newStatus, updatedAt: serverTimestamp() });
      fetchData(); // refresh
    } catch (e) {
      handleFirestoreError(e, OperationType.UPDATE, 'orders');
    }
  };

  const handleSeed = async () => {
    await seedMockData();
    fetchData();
  };

  return (
    <div className="flex h-[80vh] bg-white dark:bg-gray-900 rounded-3xl overflow-hidden border border-gray-200 dark:border-gray-800">
      {/* Sidebar */}
      <div className="w-64 bg-gray-50 dark:bg-gray-950 border-r border-gray-200 dark:border-gray-800 p-6 flex flex-col">
        <h2 className="text-xl font-bold mb-8 dark:text-white flex items-center gap-2 text-primary-600">
          <LayoutDashboard /> Admin Panel
        </h2>
        <nav className="space-y-2 flex-1">
          {[
            { id: 'orders', label: 'Orders', icon: Package, count: data.orders.length },
            { id: 'restaurants', label: 'Restaurants', icon: Store, count: data.restaurants.length },
            { id: 'items', label: 'Food Items', icon: Coffee, count: data.items.length },
            { id: 'users', label: 'Users', icon: Users, count: data.users.length },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center justify-between p-3 rounded-xl transition ${activeTab === tab.id ? 'bg-primary-600 text-white shadow-md' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-800'}`}
            >
              <div className="flex items-center gap-3">
                <tab.icon size={18} />
                <span className="font-medium">{tab.label}</span>
              </div>
              <span className="text-xs font-bold bg-white/20 px-2 py-0.5 rounded-full">{tab.count}</span>
            </button>
          ))}
        </nav>
        <button onClick={handleSeed} className="mt-auto text-sm bg-gray-200 dark:bg-gray-800 p-2 rounded-lg font-bold text-gray-600 dark:text-gray-300">
          Seed Sample Data
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-8 relative">
        {loading && <div className="absolute inset-0 bg-white/50 dark:bg-gray-900/50 flex items-center justify-center z-10">Loading...</div>}
        
        {activeTab === 'orders' && (
          <div className="space-y-6">
            <h3 className="text-2xl font-bold dark:text-white border-b pb-4 dark:border-gray-800">Recent Orders</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b dark:border-gray-800 text-gray-500 dark:text-gray-400">
                    <th className="p-3 font-medium">Order ID</th>
                    <th className="p-3 font-medium">Date</th>
                    <th className="p-3 font-medium">Amount</th>
                    <th className="p-3 font-medium">Status</th>
                    <th className="p-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {data.orders.map(o => (
                    <tr key={o.id} className="border-b dark:border-gray-800/50 hover:bg-gray-50 dark:hover:bg-gray-800/20">
                      <td className="p-3 font-medium dark:text-white">#{o.id.slice(-6).toUpperCase()}</td>
                      <td className="p-3 text-sm text-gray-500">{format(o.createdAt?.toDate ? o.createdAt.toDate() : new Date(o.createdAt), 'MMM d, h:mm a')}</td>
                      <td className="p-3 font-medium text-primary-600">₹{o.totalAmount}</td>
                      <td className="p-3">
                        <span className={`px-2 py-1 rounded text-xs font-bold ${o.status === 'pending' ? 'bg-orange-100 text-brand-orange' : o.status === 'delivered' ? 'bg-green-100 text-green-700' : o.status === 'cancelled' ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'}`}>
                          {o.status}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <select 
                          className="text-xs bg-gray-100 dark:bg-gray-800 border-none rounded p-1 dark:text-white"
                          value={o.status}
                          onChange={(e) => handleUpdateOrderStatus(o.id, e.target.value)}
                        >
                          <option value="pending">Pending</option>
                          <option value="preparing">Preparing</option>
                          <option value="picked">Picked Up</option>
                          <option value="out_for_delivery">Out for Delivery</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Other tabs omitted for brevity but they could list simple data similarly */}
        {['restaurants', 'items', 'users'].includes(activeTab) && (
          <div className="space-y-6">
            <h3 className="text-2xl font-bold dark:text-white capitalize">{activeTab}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {data[activeTab as keyof typeof data].map(item => (
                <div key={item.id} className="p-4 border dark:border-gray-800 rounded-xl">
                  <h4 className="font-bold dark:text-white">{item.name || item.email || item.id.slice(0,8)}</h4>
                  <p className="text-xs text-gray-500 mt-2 break-all">{JSON.stringify(item).slice(0, 80)}...</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
