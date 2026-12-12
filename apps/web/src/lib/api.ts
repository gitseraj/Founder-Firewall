const base=(import.meta.env.VITE_API_URL as string|undefined)||'http://localhost:4000';
const TOKEN_KEY='founder-firewall-demo-token';
export const getToken=()=>sessionStorage.getItem(TOKEN_KEY);
export const setToken=(token:string)=>sessionStorage.setItem(TOKEN_KEY,token);
export const clearToken=()=>sessionStorage.removeItem(TOKEN_KEY);
export function apiBase(){return base;}
export async function api<T>(path:string,options:RequestInit={}):Promise<T>{
 const token=getToken();const headers=new Headers(options.headers||{});
 if(token)headers.set('Authorization',`Bearer ${token}`);
 if(options.body && !(options.body instanceof FormData) && !headers.has('Content-Type'))headers.set('Content-Type','application/json');
 let res:Response;
 try{res=await fetch(base+path,{...options,headers});}catch{throw new Error('Cannot reach the API. Start Express on port 4000 and PostgreSQL.');}
 const body=await res.json().catch(()=>null);
 if(!res.ok){if(res.status===401&&path!=='/api/auth/login'){clearToken();window.dispatchEvent(new CustomEvent('firewall:unauthorized'));}
 throw new Error(body?.error||`Request failed (${res.status})`);}
 return body as T;
}
export const post=<T>(path:string,data:unknown)=>api<T>(path,{method:'POST',body:JSON.stringify(data)});
export async function downloadCsv(){const token=getToken();const res=await fetch(base+'/api/analytics/export.csv',{headers:token?{Authorization:`Bearer ${token}`}:{}});if(!res.ok)throw new Error('Could not export the report.');const blob=await res.blob();const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='founder-firewall-audit.csv';a.click();URL.revokeObjectURL(url);}
export function formatDate(s:string,short=false){return new Date(s).toLocaleDateString('en-US',short?{month:'short',day:'numeric'}:{month:'short',day:'numeric',year:'numeric'});}
export function formatTime(s:string){return new Date(s).toLocaleString('en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});}
export function initials(name:string){return name.split(' ').map(x=>x[0]).slice(0,2).join('').toUpperCase();}
