import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import { Platform } from 'react-native';

import { useColorScheme } from '@/hooks/use-color-scheme';

export const unstable_settings = {
  anchor: '(tabs)',
};

// Configuration de l'hôte - doit correspondre à index.tsx
// const HOST = Platform.OS === 'android' ? '10.0.2.2' : 'localhost';
// Pour appareil physique, utilisez votre IP locale:
const HOST = '192.168.9.178';

const API_BASE = `http://${HOST}:8000/api`;

console.log('🔐 Auth API URL:', API_BASE);

// Optional Secure storage (guarded require to avoid hard dependency if not installed yet)
let SecureStore: any = null;
try {
  SecureStore = require('expo-secure-store');
} catch (e) {
  // expo-secure-store not installed; will fallback to in-memory storage
}

const memStore = new Map<string, string>();
const storage = {
  getItem: async (key: string) => {
    if (SecureStore?.getItemAsync) return SecureStore.getItemAsync(key);
    return memStore.get(key) ?? null;
  },
  setItem: async (key: string, value: string) => {
    if (SecureStore?.setItemAsync) return SecureStore.setItemAsync(key, value);
    memStore.set(key, value);
  },
  deleteItem: async (key: string) => {
    if (SecureStore?.deleteItemAsync) return SecureStore.deleteItemAsync(key);
    memStore.delete(key);
  },
};

// Simple API helpers
async function apiRequest(path: string, options: RequestInit = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });
  const ct = res.headers.get('content-type') || '';
  const isJson = ct.includes('application/json');
  const data = isJson ? await res.json() : await res.text();
  if (!res.ok) {
    const msg = (isJson ? data?.message : data) || `HTTP ${res.status}`;
    throw new Error(typeof msg === 'string' ? msg : JSON.stringify(msg));
  }
  return data;
}

async function apiAuthRequest(token: string | null, path: string, options: RequestInit = {}) {
  return apiRequest(path, {
    ...options,
    headers: {
      ...(options.headers || {}),
      Authorization: token ? `Bearer ${token}` : '',
    },
  });
}

// Auth Context
export interface AuthUser {
  id?: number;
  firstname?: string;
  lastname?: string;
  email?: string;
  phone_number?: string;
  role?: string;
  [k: string]: any;
}

interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  initializing: boolean;
  signin: (identifiant: string, password: string) => Promise<void>;
  signup: (payload: Record<string, any>) => Promise<void>;
  signout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const saved = await storage.getItem('auth_token');
        if (saved) {
          setToken(saved);
          await refreshProfile(saved);
        }
      } catch (e) {
        // ignore
      } finally {
        setInitializing(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const refreshProfile = async (tok?: string) => {
    const t = tok ?? token;
    if (!t) return;
    const profile = await apiAuthRequest(t, '/me', { method: 'GET' });
    const data = profile?.data || profile;
    setUser(data || null);
  };

  const signin = async (identifiant: string, password: string) => {
    const res = await apiRequest('/connexion', {
      method: 'POST',
      body: JSON.stringify({ identifiant, password }),
    });
    const tok: string | null = res?.token || null;
    const role: string | null = res?.role || null;
    const userData: AuthUser = res?.user || {};
    
    // Ajouter le rôle aux données utilisateur
    if (role) {
      userData.role = role;
    }
    
    setUser(userData);
    
    // Pour les comptes admin sans token, on stocke quand même les infos
    if (tok) {
      setToken(tok);
      await storage.setItem('auth_token', tok);
    } else if (role) {
      // Stocker les infos admin même sans token
      await storage.setItem('user_role', role);
      await storage.setItem('user_data', JSON.stringify(userData));
    }
    
    return res;
  };

  const signup = async (payload: Record<string, any>) => {
    // Expect payload aligned with web signup
    const res = await apiRequest('/inscription', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    // Optionally auto-login if API returns token. Otherwise just return.
    if (res?.token) {
      setToken(res.token);
      await storage.setItem('auth_token', res.token);
      await refreshProfile(res.token);
    }
  };

  const signout = async () => {
    setUser(null);
    setToken(null);
    await storage.deleteItem('auth_token');
  };

  const value = useMemo(
    () => ({ user, token, initializing, signin, signup, signout, refreshProfile }),
    [user, token, initializing]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <AuthProvider>
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen 
            name="auth" 
            options={{ 
              title: 'Authentification',
              headerStyle: { backgroundColor: '#A0522D' },
              headerTintColor: '#fff',
              headerTitleStyle: { fontWeight: 'bold' }
            }} 
          />
          <Stack.Screen 
            name="profile" 
            options={{ 
              title: 'Profil',
              headerStyle: { backgroundColor: '#A0522D' },
              headerTintColor: '#fff',
              headerTitleStyle: { fontWeight: 'bold' }
            }} 
          />
          <Stack.Screen name="admin" options={{ headerShown: false }} />
          <Stack.Screen 
            name="tenant-register-enhanced" 
            options={{ 
              title: 'Créer votre hôtel',
              headerStyle: { backgroundColor: '#667eea' },
              headerTintColor: '#fff',
              headerTitleStyle: { fontWeight: 'bold' }
            }} 
          />
          <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
        </Stack>
        <StatusBar style="auto" />
      </AuthProvider>
    </ThemeProvider>
  );
}
