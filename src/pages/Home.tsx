import { useEffect, useState } from 'react';
import { collection, query, limit, getDocs, doc, updateDoc } from 'firebase/firestore';
import { db, auth, handleFirestoreError, OperationType } from '../lib/firebase';
import { Link, useNavigate } from 'react-router-dom';
import { Search, MapPin, Clock, Star, MapPinned, AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { calculateDistance } from '../lib/utils';
import { useStore } from '../store/useStore';

const CATEGORIES = [
  { name: 'Pizza', icon: '🍕' },
  { name: 'Burger', icon: '🍔' },
  { name: 'Biryani', icon: '🥘' },
  { name: 'Drinks', icon: '🥤' },
  { name: 'Sweets', icon: '🍩' },
  { name: 'Chinese', icon: '🥢' },
  { name: 'Desserts', icon: '🍰' },
];

export default function Home() {
  const [restaurants, setRestaurants] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const [userLocation, setUserLocation] = useState<{lat: number, lng: number} | null>(null);
  const [cityName, setCityName] = useState<string | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchRestaurants = async () => {
      try {
        const q = query(collection(db, 'restaurants'), limit(20));
        const snap = await getDocs(q);
        setRestaurants(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'restaurants');
      } finally {
        setLoading(false);
      }
    };
    fetchRestaurants();
  }, []);

  const handleGetLocation = () => {
    setLocating(true);
    setLocationError(null);
    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported by your browser");
      setLocating(false);
      return;
    }
    
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        
        setUserLocation({ lat, lng });

        try {
          // Attempt reverse geocoding
          const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
          const data = await response.json();
          let city = data.address?.city || data.address?.town || data.address?.village || data.address?.county || 'Unknown Location';
          setCityName(city);

          // Save to Firestore if user is logged in
          if (auth.currentUser) {
            await updateDoc(doc(db, 'users', auth.currentUser.uid), {
             lat,
             lng,
             city
            });
          }
        } catch (e) {
          console.error("Geocoding/Firestore error:", e);
        }

        setLocating(false);
      },
      (error) => {
        setLocationError("Location access denied. Please enable location to see nearby restaurants.");
        setLocating(false);
      }
    );
  };

  const filteredRestaurants = restaurants.filter(r => 
    r.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    (r.tags && r.tags.some((t: string) => t.toLowerCase().includes(searchTerm.toLowerCase())))
  );

  const categoryRestaurants = selectedCategory 
    ? filteredRestaurants.filter(r => r.tags?.includes(selectedCategory))
    : filteredRestaurants;

  // Calculate distances and sort
  const displayedRestaurants = categoryRestaurants.map(r => {
    let distance = null;
    if (userLocation && r.lat && r.lng) {
      distance = calculateDistance(userLocation.lat, userLocation.lng, r.lat, r.lng);
    }
    return { ...r, distance };
  }).sort((a, b) => {
    if (a.distance !== null && b.distance !== null) return a.distance - b.distance;
    return 0;
  });

  return (
    <div className="space-y-8 pb-10">
      {/* Search Header */}
      <section className="bg-primary-600 rounded-3xl p-6 sm:p-10 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 space-y-4 max-w-2xl">
          <h1 className="text-3xl sm:text-5xl font-bold">What are you craving?</h1>
          <p className="text-primary-100 italic">Discovered in Barabanki, delivered to your door.</p>
          <div className="flex bg-white rounded-full p-2 items-center shadow-lg">
            <Search className="text-gray-400 ml-3 shrink-0" />
            <input 
              type="text" 
              placeholder="Search food or restaurants..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 bg-transparent border-none focus:outline-none px-4 text-gray-800"
            />
          </div>
        </div>
        
        {/* Banner decorations */}
        <div className="absolute -right-10 -bottom-10 opacity-20 transform rotate-12 pointer-events-none hidden sm:block">
          <span className="text-[15rem]">🍔</span>
        </div>
      </section>

      {/* Categories */}
      <section>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-4">
          <h2 className="text-xl font-bold dark:text-white">Eat what makes you happy</h2>
          
          <div className="flex flex-col items-end gap-1">
            <button 
              onClick={handleGetLocation} 
              disabled={locating}
              className="flex items-center gap-2 text-sm bg-primary-50 dark:bg-primary-900 border border-primary-200 dark:border-primary-700 px-4 py-2 rounded-full shadow-sm hover:bg-primary-100 dark:hover:bg-primary-800 transition font-medium text-primary-700 dark:text-primary-300"
            >
              {locating ? <AlertCircle className="animate-spin" size={16} /> : <MapPinned size={16} />}
              {locating ? 'Finding...' : (userLocation ? '📍 Location Updated' : '📍 Use My Current Location')}
            </button>
            {cityName && <span className="text-xs text-green-600 dark:text-green-400 font-medium">Delivering to: {cityName}</span>}
            {locationError && <span className="text-xs text-red-500 max-w-[200px] text-right">{locationError}</span>}
          </div>
        </div>

        <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar">
          {CATEGORIES.map(cat => (
            <button 
              key={cat.name} 
              onClick={() => setSelectedCategory(selectedCategory === cat.name ? null : cat.name)}
              className={`flex flex-col items-center min-w-[80px] p-3 rounded-2xl transition hover:scale-105 shadow-sm
                ${selectedCategory === cat.name ? 'bg-primary-100 dark:bg-primary-900 border-2 border-primary-500' : 'bg-white dark:bg-gray-800'}`}
            >
              <span className="text-3xl mb-2">{cat.icon}</span>
              <span className="text-sm font-medium dark:text-gray-200">{cat.name}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Restaurants */}
      <section>
        <h2 className="text-2xl font-bold mb-6 dark:text-white">
          {selectedCategory ? `${selectedCategory} near you` : (userLocation ? 'Restaurants Nearby' : 'Popular Restaurants')}
        </h2>
        
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1,2,3].map(i => <div key={i} className="h-64 bg-gray-200 dark:bg-gray-800 animate-pulse rounded-2xl" />)}
          </div>
        ) : displayedRestaurants.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-2xl shadow-sm">
            <div className="text-6xl mb-4">🍽️</div>
            <h3 className="text-xl font-medium text-gray-600 dark:text-gray-300">No restaurants found</h3>
            <p className="text-gray-400 mt-2">Try adjusting your search or contact admin to add data!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayedRestaurants.map((restaurant, i) => (
              <motion.div 
                initial={{ opacity: 0, y: 20 }} 
                animate={{ opacity: 1, y: 0 }} 
                transition={{ delay: i * 0.1 }}
                key={restaurant.id}
              >
                <Link to={`/restaurant/${restaurant.id}`} className="group block bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-shadow border border-gray-100 dark:border-gray-700 flex flex-col h-full">
                  <div className="relative h-48 overflow-hidden shrink-0">
                    <img 
                      src={restaurant.imageUrl || 'https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=800&q=80'} 
                      alt={restaurant.name} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-3 right-3 bg-white dark:bg-gray-800 px-2 flex justify-center py-1 rounded-full text-xs font-bold flex items-center gap-1 shadow-md">
                      <span>{restaurant.rating}</span>
                      <Star size={12} className="fill-yellow-400 text-yellow-400" />
                    </div>
                  </div>
                  <div className="p-4 space-y-3 flex-1 flex flex-col">
                    <div>
                      <div className="flex justify-between items-start">
                        <h3 className="text-xl font-bold line-clamp-1 dark:text-white">{restaurant.name}</h3>
                        {restaurant.distance !== null && (
                          <span className="text-xs font-bold bg-primary-100 dark:bg-primary-900 text-primary-600 dark:text-primary-300 px-2 py-1 rounded-full whitespace-nowrap">
                            {restaurant.distance} km
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-1 mt-1">
                        {restaurant.tags?.join(' • ')}
                      </p>
                    </div>
                    
                    <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-300 mt-auto pt-2 border-t border-gray-100 dark:border-gray-700">
                      <div className="flex items-center gap-1">
                        <Clock size={14} className="text-primary-500" />
                        {restaurant.deliveryTime}
                      </div>
                      <div className="flex items-center gap-1">
                        <MapPin size={14} className="text-brand-orange" />
                        Barabanki
                      </div>
                    </div>
                    
                    <div className="mt-4 flex items-center justify-between">
                      <span className="text-primary-600 dark:text-primary-400 font-medium text-sm flex items-center gap-1 group-hover:underline">
                        View Menu &rarr;
                      </span>
                      <button 
                        onClick={(e) => { e.preventDefault(); navigate(`/restaurant/${restaurant.id}`); }}
                        className="text-xs bg-brand-orange text-white px-3 py-1.5 rounded-full font-bold hover:bg-orange-600 transition shadow-sm z-10 block"
                      >
                        Order Now
                      </button>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
