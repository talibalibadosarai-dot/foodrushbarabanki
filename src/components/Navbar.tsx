import { Link } from "react-router-dom";
import { useStore } from "../store/useStore";
import { ShoppingCart, User, Moon, Sun } from "lucide-react";
import { cn } from "../lib/utils";

export default function Navbar() {
  const { user, profile, cart, theme, toggleTheme } = useStore();
  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <header className="sticky top-0 z-40 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <span className="text-2xl font-bold text-primary-600">Food Rush</span>
        </Link>
        
        <nav className="flex items-center gap-4">
          <Link to="/recipes" className="text-sm font-medium hover:text-primary-600 transition">
            Recipes
          </Link>
          
          <button onClick={toggleTheme} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition">
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          
          <Link to="/cart" className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition relative">
            <ShoppingCart size={20} />
            {cartCount > 0 && (
              <span className="absolute top-0 right-0 h-4 w-4 bg-brand-orange text-white text-[10px] font-bold flex items-center justify-center rounded-full">
                {cartCount}
              </span>
            )}
          </Link>

          {user ? (
            <Link to={profile?.role === 'admin' ? "/admin" : "/profile"} className="flex items-center gap-2 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition">
              <User size={20} />
            </Link>
          ) : (
            <Link to="/login" className="text-sm font-medium bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 transition">
              Login
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
