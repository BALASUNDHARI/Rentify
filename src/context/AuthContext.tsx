import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword 
} from "firebase/auth";
import app from "../firebase";
import { signOut } from "firebase/auth";

interface AuthContextType {
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

const auth = getAuth(app);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
  const unsubscribe = auth.onAuthStateChanged((user) => {
    setIsAuthenticated(!!user);
    setLoading(false);
  });

  return () => unsubscribe();
}, []);

  const login = async (email: string, password: string) => {
  await signInWithEmailAndPassword(auth, email, password);
  setIsAuthenticated(true);
  };

  const signup = async (email: string, password: string) => {
  await createUserWithEmailAndPassword(auth, email, password);
  setIsAuthenticated(true);
};

  const logout = async () => {
  await signOut(auth);
  setIsAuthenticated(false);
};
  if (loading) return null;
  return (
    <AuthContext.Provider value={{ isAuthenticated, login, logout, signup }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};
