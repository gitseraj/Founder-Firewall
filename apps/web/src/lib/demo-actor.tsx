import {createContext,useContext,useEffect,useState,type ReactNode} from 'react';
import {api,getDemoActorId,setDemoActorId} from './api';
import type {DemoActor,Role} from '../types';
interface Context {actor:DemoActor|null;actors:DemoActor[];organization:string;loading:boolean;error:string;selectActor:(id:string)=>void;selectRole:(role:Role)=>void;}
const ActorContext=createContext<Context|null>(null);
const defaultActors:Record<Role,string>={founder:'founder@northstar.demo',employee:'maya@northstar.demo',lead:'peoplelead@northstar.demo'};

export function DemoActorProvider({children}:{children:ReactNode}){
 const [actor,setActor]=useState<DemoActor|null>(null);const [actors,setActors]=useState<DemoActor[]>([]);
 const [organization,setOrganization]=useState('');const [loading,setLoading]=useState(true);const [error,setError]=useState('');
 useEffect(()=>{let active=true;
  async function load(){
   try{
    const result=await api<{actors:DemoActor[];organization:string}>('/api/demo/actors');
    if(!active)return;
    if(!result.actors.length)throw new Error('No demo actors are available. Initialize and seed the database.');
    const storedId=getDemoActorId();
    const selected=result.actors.find(x=>x.id===storedId)
      ||result.actors.find(x=>x.email===defaultActors.employee)
      ||result.actors[0];
    setActors(result.actors);setOrganization(result.organization);setActor(selected);setDemoActorId(selected.id);
   }catch(e){if(active)setError(e instanceof Error?e.message:'Could not load demo workspaces.');}
   finally{if(active)setLoading(false);}
  }
  load();return()=>{active=false;};
 },[]);
 function selectActor(id:string){
  const selected=actors.find(x=>x.id===id);
  if(!selected)throw new Error('That demo actor is unavailable.');
  setDemoActorId(selected.id);setActor(selected);
 }
 function selectRole(role:Role){
  const selected=actors.find(x=>x.email===defaultActors[role])||actors.find(x=>x.role===role);
  if(selected)selectActor(selected.id);
 }
 return <ActorContext.Provider value={{actor,actors,organization,loading,error,selectActor,selectRole}}>{children}</ActorContext.Provider>;
}
export function useDemoActor(){const ctx=useContext(ActorContext);if(!ctx)throw Error('Missing DemoActorProvider');return ctx;}
