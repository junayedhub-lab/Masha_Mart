import { create } from 'zustand';

interface UIState {
  theme: 'light' | 'dark';
  searchOpen: boolean;
  filterOpen: boolean;

  toggleTheme: () => void;
  setTheme: (theme: 'light' | 'dark') => void;
  setSearchOpen: (open: boolean) => void;
  setFilterOpen: (open: boolean) => void;
}

export const useUIStore = create<UIState>((set, get) => ({
  theme: (localStorage.getItem('theme') as 'light' | 'dark') || 'light',
  searchOpen: false,
  filterOpen: false,

  toggleTheme: () => {
    const newTheme = get().theme === 'light' ? 'dark' : 'light';
    localStorage.setItem('theme', newTheme);
    document.documentElement.classList.toggle('dark', newTheme === 'dark');
    set({ theme: newTheme });
  },

  setTheme: (theme) => {
    localStorage.setItem('theme', theme);
    document.documentElement.classList.toggle('dark', theme === 'dark');
    set({ theme });
  },

  setSearchOpen: (open) => set({ searchOpen: open }),
  setFilterOpen: (open) => set({ filterOpen: open }),
}));
