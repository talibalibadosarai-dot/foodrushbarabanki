import { useEffect, useState } from 'react';
import { useStore } from '../store/useStore';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import { useNavigate, Link, Navigate } from 'react-router-dom';
import { Package, MapPin, Phone, User as UserIcon } from 'lucide-react';
import { format } from 'date-fns';

export default function Profile() {
  const { user, profile, setUser, setProfile } = useStore();
  const navigate = useNavigate();
  const [orders, setOrders] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;
    const fetchOrders = async () => {
      try {
        const q = query(
          collection(db, 'orders'), 
          where('userId', '==', user.uid)
        );
        const snap = await getDocs(q);
        const fetchedOrders = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        // Client side sort, since orderby + where needs index
        fetchedOrders.sort((a: any,b: any) => {
          const bTime = b.createdAt?.toMillis ? b.createdAt.toMillis() : new Date(b.createdAt).getTime();
          const aTime = a.createdAt?.toMillis ? a.createdAt.toMillis() : new Date(a.createdAt).getTime();
          return bTime - aTime;
        });
        setOrders(fetchedOrders);
      } catch (e) {
        handleFirestoreError(e, OperationType.LIST, 'orders');
      }
    };
    fetchOrders();
  }, [user]);

  if (!user) return <Navigate to="/login" replace />;

  const handleLogout = async () => {
    await signOut(auth);
    setUser(null);
    setProfile(null);
    navigate('/');
  };

  return (
    <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
      {/* Sidebar Profile */}
      <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 h-fit space-y-6">
        <div className="flex flex-col items-center border-b pb-6 dark:border-gray-700">
          <div className="w-24 h-24 bg-primary-100 rounded-full flex items-center justify-center mb-4 text-primary-600 text-3xl font-bold">
            {profile?.name?.charAt(0) || <UserIcon size={40} />}
          </div>
          <h2 className="text-xl font-bold dark:text-white">{profile?.name}</h2>
          <p className="text-sm text-gray-500">{user.email}</p>
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-3 text-gray-600 dark:text-gray-300 text-sm">
            <Phone size={16} />
            {profile?.phone || 'No phone added'}
          </div>
          <div className="flex items-start gap-3 text-gray-600 dark:text-gray-300 text-sm">
            <MapPin size={16} className="shrink-0 mt-0.5" />
            <p>{profile?.address || 'No address added'}</p>
          </div>
        </div>

        <div className="pt-4">
          <button 
            onClick={handleLogout}
            className="w-full border border-red-200 text-red-600 py-2 rounded-xl text-sm font-bold hover:bg-red-50 dark:hover:bg-red-900/20 transition"
          >
            Logout
          </button>
        </div>
      </div>

      {/* Orders List */}
      <div className="md:col-span-2 space-y-6">
        <h3 className="text-2xl font-bold dark:text-white mb-2">Order History</h3>
        
        {orders.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 p-8 rounded-3xl text-center shadow-sm border border-gray-100 dark:border-gray-700">
            <Package size={48} className="mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500">No orders yet</p>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map(order => (
              <Link to={`/orders/${order.id}`} key={order.id} className="block bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm border border-gray-100 dark:border-gray-700 hover:border-primary-200 transition group">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h4 className="font-bold text-lg dark:text-white">Order #{order.id.slice(-6).toUpperCase()}</h4>
                    <p className="text-xs text-gray-500">
                      {format(order.createdAt?.toDate ? order.createdAt.toDate() : new Date(order.createdAt), "MMM d, yyyy • h:mm a")}
                    </p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase
                    ${order.status === 'delivered' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                      order.status === 'cancelled' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' :
                      'bg-orange-100 text-brand-orange dark:bg-orange-900/30'
                    }`}
                  >
                    {order.status}
                  </span>
                </div>
                
                <div className="flex justify-between items-end border-t pt-4 mt-2 dark:border-gray-700">
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    {JSON.parse(order.items).length} items
                  </div>
                  <div className="font-bold dark:text-white">
                    ₹{order.totalAmount}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
