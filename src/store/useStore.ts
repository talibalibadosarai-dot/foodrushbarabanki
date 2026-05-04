import { create } from 'zustand';
import { auth, db } from '../lib/firebase';
import { User } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';

export interface CartItem {
  id: string; // item id
  name: string;
  price: number;
  quantity: number;
  restaurantId: string;
}

interface AppState {
  user: User | null;
  profile: any | null;
  cart: CartItem[];
  addToCart: (item: any, restaurantId: string) => void;
  removeFromCart: (itemId: string) => void;
  updateQuantity: (itemId: string, qty: number) => void;
  clearCart: () => void;
  setUser: (user: User | null) => void;
  setProfile: (profile: any) => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
}

export const useStore = create<AppState>((set, get) => ({
  user: null,
  profile: null,
  cart: [],
  theme: 'light',
  toggleTheme: () => set((state) => {
    const newTheme = state.theme === 'light' ? 'dark' : 'light';
    if (typeof window !== 'undefined') {
      if (newTheme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    }
    return { theme: newTheme };
  }),
  setUser: (user) => set({ user }),
  setProfile: (profile) => set({ profile }),
  addToCart: (item, restaurantId) => set((state) => {
    // Check if new array would have elements from different restaurants (optional restriction, but typical for food apps)
    const hasOtherRestaurant = state.cart.some(ci => ci.restaurantId !== restaurantId);
    if (hasOtherRestaurant) {
      // Clear cart or warn. Let's just replace if they add from another restaurant.
      if (confirm('Adding an item from a different restaurant will clear your current cart. Proceed?')) {
        return { cart: [{ id: item.id, name: item.name, price: item.price, quantity: 1, restaurantId }] };
      } else {
        return { cart: state.cart };
      }
    }
    
    const existing = state.cart.find((ci) => ci.id === item.id);
    if (existing) {
      return {
        cart: state.cart.map((ci) =>
          ci.id === item.id ? { ...ci, quantity: ci.quantity + 1 } : ci
        ),
      };
    }
    return { cart: [...state.cart, { id: item.id, name: item.name, price: item.price, quantity: 1, restaurantId }] };
  }),
  removeFromCart: (itemId) => set((state) => ({
    cart: state.cart.filter((ci) => ci.id !== itemId),
  })),
  updateQuantity: (itemId, qty) => set((state) => ({
    cart: state.cart.map((ci) =>
      ci.id === itemId ? { ...ci, quantity: Math.max(1, qty) } : ci
    ),
  })),
  clearCart: () => set({ cart: [] })
}));
