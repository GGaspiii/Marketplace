import { create } from 'zustand';

const getStoredAuth = () => {
  try {
    const stored = localStorage.getItem('auth-storage');
    if (stored) {
      const parsed = JSON.parse(stored);
      return parsed.state || { user: null, token: null, isAuthenticated: false };
    }
  } catch (e) {
    console.error('Error loading auth from storage:', e);
  }
  return { user: null, token: null, isAuthenticated: false };
};

const setStoredAuth = (state) => {
  try {
    localStorage.setItem('auth-storage', JSON.stringify({ state }));
  } catch (e) {
    console.error('Error saving auth to storage:', e);
  }
};

export const useAuth = create((set, get) => {
  const initialState = getStoredAuth();
  
  return {
    ...initialState,
    login: (user, token) => {
      const newState = { user, token, isAuthenticated: true };
      setStoredAuth(newState);
      set(newState);
    },
    logout: () => {
      const newState = { user: null, token: null, isAuthenticated: false };
      localStorage.removeItem('auth-storage');
      set(newState);
    },
    setUser: (user) => {
      const currentState = get();
      const newState = { ...currentState, user };
      setStoredAuth(newState);
      set(newState);
    },
  };
});

