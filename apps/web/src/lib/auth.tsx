import {createContext,useCallback,useContext,useEffect,useState,type ReactNode} from 'react';
import {api,clearToken,getToken,post,setToken} from './api';
import type {User} from '../types';
interface Context {user:User|null;organization:string;loading:boolean;signIn:(email:string,password:string)=>Promise<void>;signOut:()=>void;}
const AuthContext=createContext<Context|null>(null);
export function AuthProvider({children}:{children:ReactNode}){
 const [user,setUser]=useState<User|null>(null);const [organization,setOrganization]=useState('');const [loading,setLoading]=useState(true);
 const signOut=useCallback(()=>{clearToken();setUser(null);setOrganization('');},[]);
 useEffect(()=>{let active=true;async function init(){if(!getToken()){setLoading(false);return;}
  try{const me=await api<{user:User;organization:string}>('/api/me');if(active){setUser(me.user);setOrganization(me.organization);}}catch{if(active)signOut();}
  finally{if(active)setLoading(false);}}
  init();const invalid=()=>signOut();window.addEventListener('firewall:unauthorized',invalid);return()=>{active=false;window.removeEventListener('firewall:unauthorized',invalid);};
 },[signOut]);
 const signIn=async(email:string,password:string)=>{const v=await post<{token:string;user:User}>('/api/auth/login',{email,password});setToken(v.token);setUser(v.user);setOrganization('Northstar Labs');};
 return <AuthContext.Provider value={{user,organization,loading,signIn,signOut}}>{children}</AuthContext.Provider>;
}
export function useAuth(){const ctx=useContext(AuthContext);if(!ctx)throw Error('Missing AuthProvider');return ctx;}
