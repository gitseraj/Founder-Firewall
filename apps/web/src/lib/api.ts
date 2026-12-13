const configuredApiUrl=(import.meta.env.VITE_API_URL as string|undefined)?.trim().replace(/\/+$/,'');
const base=configuredApiUrl||(import.meta.env.DEV?'http://localhost:4000':'');
const ACTOR_KEY='founder-firewall-demo-actor';

export function getDemoActorId(){return sessionStorage.getItem(ACTOR_KEY);}
export function setDemoActorId(id:string){sessionStorage.setItem(ACTOR_KEY,id);}
export function apiBase(){return base;}

function requestUrl(path:string){
 if(!base)throw new Error('Production API is not configured. Set VITE_API_URL in the frontend build environment and redeploy.');
 return base+path;
}

function requestHeaders(options:RequestInit){
 const headers=new Headers(options.headers||{});
 const actorId=getDemoActorId();
 if(actorId)headers.set('X-Demo-Actor-Id',actorId);
 if(options.body && !(options.body instanceof FormData) && !headers.has('Content-Type'))headers.set('Content-Type','application/json');
 return headers;
}

export async function api<T>(path:string,options:RequestInit={}):Promise<T>{
 let res:Response;
 try{res=await fetch(requestUrl(path),{...options,headers:requestHeaders(options)});}
 catch(e){
  if(e instanceof TypeError)throw new Error('Could not reach the API. Check the deployed API URL, backend availability, and CLIENT_ORIGIN CORS setting.');
  throw e;
 }
 const body=await res.json().catch(()=>null);
 if(!res.ok)throw new Error(body?.error||body?.message||`API request failed (${res.status}).`);
 return body as T;
}

export const post=<T>(path:string,data:unknown)=>api<T>(path,{method:'POST',body:JSON.stringify(data)});
export async function downloadCsv(){
 const res=await fetch(requestUrl('/api/analytics/export.csv'),{headers:requestHeaders({})});
 if(!res.ok){const body=await res.json().catch(()=>null);throw new Error(body?.error||body?.message||`CSV export failed (${res.status}).`);}
 const blob=await res.blob();const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='founder-firewall-audit.csv';a.click();URL.revokeObjectURL(url);
}
export function formatDate(s:string,short=false){return new Date(s).toLocaleDateString('en-US',short?{month:'short',day:'numeric'}:{month:'short',day:'numeric',year:'numeric'});}
export function formatTime(s:string){return new Date(s).toLocaleString('en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});}
export function initials(name:string){return name.split(' ').map(x=>x[0]).slice(0,2).join('').toUpperCase();}
