import { create } from 'zustand';
import { supabase } from '../lib/supabase';
import type { User } from '../types';
import type { Session } from '@supabase/supabase-js';

// Module-level guard to prevent multiple auth listeners from being registered
let authListenerRegistered = false;

interface AuthState {
  user: User | null;
  session: Session | null;
  loading: boolean;
  initialized: boolean;

  initialize: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (email: string, password: string, fullName: string) => Promise<{ error: string | null }>;
  signInWithGoogle: () => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ error: string | null }>;
  updateProfile: (data: Partial<User>) => Promise<{ error: string | null }>;
  fetchProfile: (userId: string) => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  session: null,
  loading: false,
  initialized: false,

  initialize: async () => {
    // Prevent re-initialization if already done
    if (get().initialized) return;

    try {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (session?.user) {
        set({ session });
        await get().fetchProfile(session.user.id);
      }
      
      // Only register the auth listener once for the lifetime of the app
      if (!authListenerRegistered) {
        authListenerRegistered = true;
        supabase.auth.onAuthStateChange(async (_event: any, session: any) => {
          set({ session });
          if (session?.user) {
            await get().fetchProfile(session.user.id);
          } else {
            set({ user: null });
          }
        });
      }
    } finally {
      set({ initialized: true });
    }
  },

  fetchProfile: async (userId: string) => {
    const { data } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .single();
    
    if (data) {
      set({ user: data as User });
    }
  },

  signIn: async (email: string, password: string) => {
    set({ loading: true });
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        if (error.message.includes('Invalid login')) return { error: 'Email or password is incorrect' };
        if (error.message.includes('rate')) return { error: 'Too many attempts. Try again in 30 minutes' };
        if (error.message.includes('not confirmed')) return { error: 'Please verify your email first' };
        return { error: error.message };
      }
      return { error: null };
    } finally {
      set({ loading: false });
    }
  },

  signUp: async (email: string, password: string, fullName: string) => {
    set({ loading: true });
    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName } },
      });
      if (error) return { error: error.message };
      return { error: null };
    } finally {
      set({ loading: false });
    }
  },

  signInWithGoogle: async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin + '/home' },
    });
    if (error) return { error: error.message };
    return { error: null };
  },

  signOut: async () => {
    await supabase.auth.signOut();
    set({ user: null, session: null });
  },

  resetPassword: async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin + '/reset-password',
    });
    if (error) return { error: error.message };
    return { error: null };
  },

  updateProfile: async (data: Partial<User>) => {
    const userId = get().user?.id;
    if (!userId) return { error: 'Not authenticated' };

    const { error } = await supabase
      .from('users')
      .update(data)
      .eq('id', userId);
    
    if (error) return { error: error.message };
    
    set({ user: { ...get().user!, ...data } });
    return { error: null };
  },
}));
