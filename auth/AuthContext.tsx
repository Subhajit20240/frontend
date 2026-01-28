import React, { createContext, useContext, useEffect, useState } from 'react';
import { Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '@/services/api';

interface Ctx { token: string|null; user: any; login:(email:string,pw:string)=>Promise<void>; logout:()=>Promise<void>; isLoading: boolean; }
const AuthCtx = createContext<Ctx>({ token:null, user:null, login: async()=>{}, logout: async()=>{} , isLoading: true});

export const AuthProvider = ({ children }: any) => {
  const [token, setToken] = useState<string|null>(null);
  const [user, setUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => { (async () => {
    try {
        const t = await AsyncStorage.getItem('token');
        if (t){
            setToken(t);
            api.setToken(t);
            try{
                const r = await api.get('/api/auth/me');
                setUser(r.data.data);
            } catch (e) {
                console.log('Failed to fetch user', e);

            }
        }
    } catch (e) {
        console.error("Auth init error", e);
    } finally {
        setIsLoading(false);
    }
  })(); }, []);

  useEffect(()=>{ api.setToken(token); }, [token]);

  const login = async (email:string, password:string) => {
    try {
      const r = await api.post('/api/auth/login', { email, password });
      const t = r.data.data.token;
      await AsyncStorage.setItem('token', t);
      setToken(t);
      setUser(r.data.data);
    } catch (e: any) {
      console.error(e);
      Alert.alert('Login Failed', e.response?.data?.message || e.message || 'Something went wrong');
      throw e;
    }
  };

  const logout = async () => { await AsyncStorage.removeItem('token'); setToken(null); setUser(null); };

  return <AuthCtx.Provider value={{ token, user, login, logout, isLoading }}>{children}</AuthCtx.Provider>;
};

export const useAuth = () => useContext(AuthCtx);
