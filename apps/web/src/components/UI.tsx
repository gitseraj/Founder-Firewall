import type {ReactNode,ButtonHTMLAttributes} from 'react';
import {ArrowUpRight,LoaderCircle,ShieldCheck,AlertCircle} from 'lucide-react';
import type {Risk,RequestStatus,Mode} from '../types';
export function Badge({children,kind='neutral'}:{children:ReactNode;kind?:'blue'|'green'|'red'|'amber'|'neutral'|'purple'}){return <span className={`badge badge--${kind}`}>{children}</span>;}
export function Status({status}:{status:RequestStatus}){
 const map:Record<RequestStatus,['blue'|'green'|'red'|'amber'|'neutral'|'purple',string]>={triage:['purple','Analyzing'],review:['amber','Needs review'],approved:['green','Approved'],rejected:['red','Rejected'],escalated:['purple','Escalated'],needs_info:['neutral','Needs information']};
 const [kind,title]=map[status];return <Badge kind={kind}><span className="status-dot"/>{title}</Badge>;
}
export function RiskTag({risk}:{risk?:Risk}){if(!risk)return null;return <Badge kind={risk==='high'?'red':risk==='medium'?'amber':'green'}>{risk[0].toUpperCase()+risk.slice(1)} risk</Badge>;}
export function ModeTag({mode}:{mode?:Mode}){
 if(mode==='gemini_free')return <Badge kind="blue"><ShieldCheck size={12}/> Gemini free-tier</Badge>;
 if(mode==='seeded_example')return <Badge kind="neutral">Synthetic example</Badge>;
 return <Badge kind="amber"><AlertCircle size={12}/> Offline demo · no AI call</Badge>;
}
export function Button({children,variant='primary',className='',busy=false,...props}:{children:ReactNode;variant?:'primary'|'secondary'|'ghost'|'danger';className?:string;busy?:boolean}&ButtonHTMLAttributes<HTMLButtonElement>){return <button {...props} disabled={props.disabled||busy} className={`btn btn--${variant} ${className}`}>{busy?<LoaderCircle size={16} className="spin"/>:null}{children}</button>;}
export function Panel({children,className=''}:{children:ReactNode;className?:string}){return <div className={`panel ${className}`}>{children}</div>;}
export function PageHeader({eyebrow,title,description,action}:{eyebrow?:string;title:string;description?:string;action?:ReactNode}){return <div className="page-header"><div>{eyebrow&&<div className="eyebrow">{eyebrow}</div>}<h1>{title}</h1>{description&&<p>{description}</p>}</div>{action&&<div className="page-action">{action}</div>}</div>;}
export function Empty({title,description,children}:{title:string;description:string;children?:ReactNode}){return <div className="empty"><div className="empty-icon"><ArrowUpRight size={23}/></div><h3>{title}</h3><p>{description}</p>{children}</div>;}
export function Loading({label='Loading workspace...'}:{label?:string}){return <div className="loading"><LoaderCircle className="spin" size={24}/><span>{label}</span></div>;}
export function ErrorBanner({message}:{message?:string}){return message?<div role="alert" className="error-banner"><AlertCircle size={17}/><span>{message}</span></div>:null;}
export function Avatar({name,color,size=34}:{name:string;color?:string;size?:number}){return <span className="avatar" style={{background:color||'#6174ad',width:size,height:size,fontSize:size*.31}}>{name.split(' ').map(x=>x[0]).slice(0,2).join('').toUpperCase()}</span>;}
export function Metric({label,value,subtitle,icon}:{label:string;value:string|number;subtitle?:string;icon?:ReactNode}){return <div className="metric"><div className="metric-top"><span>{label}</span>{icon&&<span className="metric-icon">{icon}</span>}</div><strong>{value}</strong><div className="metric-sub">{subtitle||' '}</div></div>;}
export function NativeModal({title,onClose,children}:{title:string;onClose:()=>void;children:ReactNode}){return <div className="modal-backdrop" onClick={onClose}><div role="dialog" aria-modal="true" aria-label={title} className="modal" onClick={e=>e.stopPropagation()}><div className="modal-title"><h2>{title}</h2><button aria-label="Close" className="icon-btn" onClick={onClose}>×</button></div>{children}</div></div>;}
