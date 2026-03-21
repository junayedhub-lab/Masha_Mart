import { create } from 'zustand';

interface UIState {
  searchOpen: boolean;
  filterOpen: boolean;

  setSearchOpen: (open: boolean) => void;
  setFilterOpen: (open: boolean) => void;
}

export const useUIStore = create<UIState>((set) => ({
  searchOpen: false,
  filterOpen: false,

  setSearchOpen: (open) => set({ searchOpen: open }),
  setFilterOpen: (open) => set({ filterOpen: open }),
}));
