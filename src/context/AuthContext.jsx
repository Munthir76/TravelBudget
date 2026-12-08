import { createContext, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { auth, configured } from '../lib/firebase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(configured);

  // Keep the user state in sync with the Firebase session
  useEffect(() => {
    if (!auth) return;
    return onAuthStateChanged(
      auth,
      u => {
        setUser(u);
        setLoading(false);
      },
      () => setLoading(false)
    );
  }, []);

  const requireAuth = () => {
    if (!auth) throw new Error('Set up Firebase in .env first.');
    return auth;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        configured,
        register: (email, password) => createUserWithEmailAndPassword(requireAuth(), email, password),
        login: (email, password) => signInWithEmailAndPassword(requireAuth(), email, password),
        logout: () => signOut(requireAuth()),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
