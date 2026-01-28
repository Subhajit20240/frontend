import axios from 'axios';
import { Platform } from 'react-native';


const BASE = Platform.select({
    android: 'http://10.0.2.2:5001',
    web: 'http://localhost:5001',
    default: 'http://localhost:5001'
});

const instance = axios.create({ baseURL: BASE, timeout: 10000 });
let token: string | null = null;
instance.interceptors.request.use(cfg => { if (token) cfg.headers.Authorization = `Bearer ${token}`; return cfg; });

export default {
    setToken: (t: string | null) => { token = t; },
    get: (url: string, cfg?: any) => instance.get(url, cfg),
    post: (url: string, data?: any, cfg?: any) => instance.post(url, data, cfg),
    put: (url: string, data?: any, cfg?: any) => instance.put(url, data, cfg),
    delete: (url: string, cfg?: any) => instance.delete(url, cfg)
}
