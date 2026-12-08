import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import api from '../services/api';
const AuthContext=createContext(null);
export function AuthProvider({children}){
 const[user,setUser]=useState(null),[loading,setLoading]=useState(false),[sessionReady,setSessionReady]=useState(false);
 useEffect(()=>{api.get('/auth/me').then(({data})=>setUser(data.user)).catch(()=>setUser(null)).finally(()=>setSessionReady(true));},[]);
 async function post(path,payload){setLoading(true);try{const{data}=await api.post(path,payload);if(data.user)setUser(data.user);return data;}finally{setLoading(false);}}
 async function logout(){try{await api.post('/auth/logout')}finally{setUser(null)}}
 async function updateUser(next){const{data}=await api.patch('/auth/me',next);setUser(data.user);return data.user;}
 const value=useMemo(()=>({user,isAuthenticated:!!user,loading,sessionReady,login:p=>post('/auth/login',p),signup:p=>post('/auth/signup',p),verifyCode:(email,code)=>post('/auth/verify-code',{email,code}),logout,updateUser}),[user,loading,sessionReady]);
 return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export const useAuth=()=>useContext(AuthContext);
