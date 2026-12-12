import {useState} from 'react';
import {Navigate,NavLink,Route,Routes,useNavigate} from 'react-router-dom';
import {Activity,ArrowLeft,ArrowRight,BarChart3,BookOpen,ChevronDown,ClipboardCheck,Command,FileText,HelpCircle,LayoutDashboard,LogOut,Menu,MessageSquarePlus,Settings2,Shield,ShieldCheck,Users,X} from 'lucide-react';
import {useAuth} from './lib/auth';
import {Avatar,Loading} from './components/UI';
import Login from './pages/Login';import Overview from './pages/Overview';import Inbox from './pages/Inbox';import Ask from './pages/Ask';import RequestDetail from './pages/RequestDetail';import Knowledge from './pages/Knowledge';import Team from './pages/Team';import Delegation from './pages/Delegation';import Analytics from './pages/Analytics';import ActivityPage from './pages/Activity';import Settings from './pages/Settings';
function Workspace(){
 const {user,organization,signOut}=useAuth();const navigate=useNavigate();const [mobile,setMobile]=useState(false);
 if(!user)return <Navigate to="/login" replace/>;
 const founder=user.role==='founder';
 const groups=[{label:'WORKSPACE',items:[{to:'/app',icon:LayoutDashboard,label:'Overview',founder:true},{to:'/app/ask',icon:MessageSquarePlus,label:'Ask Firewall'},{to:'/app/inbox',icon:ClipboardCheck,label:founder?'Approval inbox':user.role==='lead'?'Team review queue':'My requests'},{to:'/app/knowledge',icon:BookOpen,label:'Knowledge base'}]},
 {label:'INTELLIGENCE',items:[{to:'/app/delegation',icon:ShieldCheck,label:'Delegation rules',founder:true},{to:'/app/analytics',icon:BarChart3,label:'Impact & insights',founder:true},{to:'/app/team',icon:Users,label:'Team',founder:true},{to:'/app/activity',icon:Activity,label:'Audit trail',founder:true}]},
 {label:'PREFERENCES',items:[{to:'/app/settings',icon:Settings2,label:'Settings'}]}];
 return <div className="workspace">
  <aside className={`sidebar ${mobile?'sidebar--open':''}`}>
   <div className="sidebar-header"><div className="brand-mark"><Shield size={20} strokeWidth={2.5}/></div><div className="brand-copy"><strong>Founder<span>Firewall</span></strong><small>Decision intelligence</small></div><button className="mobile-close" aria-label="Close menu" onClick={()=>setMobile(false)}><X size={20}/></button></div>
   <div className="workspace-switch"><span className="workspace-logo">N</span><div><strong>{organization||'Northstar Labs'}</strong><small>Demo workspace</small></div><ChevronDown size={14}/></div>
   <div className="nav-content">{groups.map(group=><div key={group.label} className="nav-group"><div className="nav-heading">{group.label}</div>{group.items.filter(it=>!('founder' in it&&it.founder)||founder).map(it=><NavLink key={it.to} end={it.to==='/app'} to={it.to} onClick={()=>setMobile(false)} className={({isActive})=>`nav-link ${isActive?'nav-link--active':''}`}><it.icon size={18} strokeWidth={1.9}/><span>{it.label}</span></NavLink>)}</div>)}</div>
   <div className="sidebar-bottom"><div className="sidebar-message"><div className="side-message-top"><ShieldCheck size={18}/> BUILT FOR JUDGMENT</div><div>Less interruption.<br/>More deliberate decisions.</div><small>Every answer goes through a human.</small></div><button className="user-card" onClick={()=>{signOut();navigate('/login');}} title="Sign out"><Avatar name={user.name} color={user.avatar_color} size={38}/><span><strong>{user.name}</strong><small>{founder?'Founder':user.department}</small></span><LogOut size={17}/></button></div>
  </aside>
  {mobile&&<button aria-label="Close navigation" className="mobile-shade" onClick={()=>setMobile(false)}/>}
  <div className="main-column"><header className="topbar"><button className="mobile-menu" aria-label="Open menu" onClick={()=>setMobile(true)}><Menu size={22}/></button><div className="breadcrumb"><span>Northstar Labs</span><span className="breadcrumb-sep">/</span><strong>Workspace</strong></div><div className="topbar-right"><span className="top-synthetic"><span className="tiny-dot"/> SYNTHETIC DATA</span><span className="topbar-divider"/><Avatar name={user.name} color={user.avatar_color} size={30}/></div></header>
   <main className="main-body"><Routes>
    <Route index element={founder?<Overview/>:<Navigate to="/app/ask" replace/>}/>
    <Route path="ask" element={<Ask/>}/><Route path="inbox" element={<Inbox/>}/><Route path="requests/:id" element={<RequestDetail/>}/><Route path="knowledge" element={<Knowledge/>}/>
    <Route path="team" element={founder?<Team/>:<Navigate to="/app/ask" replace/>}/>
    <Route path="delegation" element={founder?<Delegation/>:<Navigate to="/app/ask" replace/>}/>
    <Route path="analytics" element={founder?<Analytics/>:<Navigate to="/app/ask" replace/>}/>
    <Route path="activity" element={founder?<ActivityPage/>:<Navigate to="/app/ask" replace/>}/>
    <Route path="settings" element={<Settings/>}/><Route path="*" element={<Navigate to="/app" replace/>}/>
   </Routes></main>
   <footer className="app-footer"><span>Founder Firewall · Evidence over assumption</span><span>Free-tier AI · Humans approve every action</span></footer>
  </div>
 </div>;
}
export default function App(){const {user,loading}=useAuth();if(loading)return <div className="init-loading"><Loading/></div>;return <Routes><Route path="/login" element={user?<Navigate to="/app" replace/>:<Login/>}/><Route path="/app/*" element={<Workspace/>}/><Route path="*" element={<Navigate to={user?'/app':'/login'} replace/>}/></Routes>;}
