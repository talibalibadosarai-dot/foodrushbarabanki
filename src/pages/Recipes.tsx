import { useEffect, useState } from 'react';
import { collection, query, getDocs } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { motion } from 'motion/react';
import { Search, Info } from 'lucide-react';

export default function Recipes() {
  const [recipes, setRecipes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedRecipe, setExpandedRecipe] = useState<string | null>(null);

  useEffect(() => {
    const fetchRecipes = async () => {
      try {
        const q = query(collection(db, 'recipes'));
        const snap = await getDocs(q);
        setRecipes(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'recipes');
      } finally {
        setLoading(false);
      }
    };
    fetchRecipes();
  }, []);

  const filteredRecipes = recipes.filter(r => 
    r.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    r.ingredients.some((i: string) => i.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-8 pb-10">
      <div className="bg-primary-600 dark:bg-primary-900 rounded-3xl p-8 sm:p-12 text-white relative overflow-hidden">
        <div className="relative z-10 max-w-2xl">
          <h1 className="text-4xl md:text-5xl font-black italic tracking-tighter mb-4 uppercase drop-shadow-md">
            Secret <span className="text-brand-orange">Recipes</span>
          </h1>
          <p className="text-primary-100 text-lg mb-8">
            Cook your favorite dishes at home with our step-by-step guides.
          </p>
          
          <div className="flex bg-white/20 backdrop-blur-md rounded-full p-2 border border-white/30 text-white placeholder-white max-w-md">
            <div className="flex items-center pl-3">
              <Search size={20} className="text-white/80" />
            </div>
            <input 
              type="text" 
              placeholder="Search recipes or ingredients..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 bg-transparent border-none focus:outline-none px-4 text-white placeholder-white/80"
            />
          </div>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1,2].map(i => <div key={i} className="h-96 bg-gray-200 dark:bg-gray-800 animate-pulse rounded-2xl" />)}
        </div>
      ) : filteredRecipes.length === 0 ? (
        <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-2xl shadow-sm">
          <div className="text-6xl mb-4">👨‍🍳</div>
          <h3 className="text-xl font-medium text-gray-600 dark:text-gray-300">No recipes found</h3>
          <p className="text-gray-400 mt-2">Try adjusting your search</p>
        </div>
      ) : (
        <div className="space-y-8">
          {filteredRecipes.map((recipe, i) => (
            <motion.div 
              key={recipe.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-white dark:bg-gray-800 rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition flex flex-col md:flex-row border border-gray-100 dark:border-gray-700"
            >
              <div className="md:w-1/3 h-64 md:h-auto relative shrink-0">
                <img 
                  src={recipe.imageUrl || 'https://images.unsplash.com/photo-1495521821757-a1efb6729352?auto=format&fit=crop&w=800&q=80'} 
                  alt={recipe.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6 md:p-8 flex-1">
                <h2 className="text-3xl font-bold dark:text-white mb-4">{recipe.title}</h2>
                
                <div className="flex gap-4 mb-6">
                  <div className="flex-1 bg-primary-50 dark:bg-gray-700 rounded-xl p-4">
                    <h3 className="font-bold text-primary-900 dark:text-primary-100 mb-2 flex items-center gap-2">
                      <Info size={18} /> Ingredients
                    </h3>
                    <ul className="list-disc list-inside text-sm text-gray-700 dark:text-gray-300 space-y-1">
                      {recipe.ingredients.map((ing: string, idx: number) => (
                        <li key={idx}>{ing}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="font-bold text-lg dark:text-white border-b pb-2 dark:border-gray-700">Instructions</h3>
                  <div className="space-y-4">
                    {recipe.steps.map((step: string, idx: number) => (
                      <div key={idx} className="flex gap-4">
                        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-brand-orange text-white flex items-center justify-center font-bold">
                          {idx + 1}
                        </div>
                        <p className="text-gray-700 dark:text-gray-300 pt-1">{step}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
