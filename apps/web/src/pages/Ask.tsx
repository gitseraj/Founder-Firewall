import {useState,type FormEvent} from 'react';
import {useNavigate} from 'react-router-dom';
import {ArrowRight,BookOpen,CheckCircle2,FileCheck2,Lock,MessageSquareText,ShieldAlert,Sparkles,UserRoundCheck} from 'lucide-react';
import {post} from '../lib/api';
import {Button,ErrorBanner,PageHeader,Panel} from '../components/UI';
import type {KnowledgeAnswer} from '../types';

type AskMode='answer'|'decision';
interface Example {title:string;body:string;type:string;}

const ANSWER_EXAMPLES:Example[]=[
 {title:'Remote work policy',body:'What is our remote work policy for Fridays when team coverage is maintained?',type:'People'},
 {title:'Sharing customer data',body:'What does our policy say about sharing customer data with an external partner?',type:'Security'},
 {title:'Discount limits',body:'What is the standard discount limit and who owns exceptions?',type:'Sales'},
 {title:'Purchasing equipment',body:'What is the process for requesting standard work equipment?',type:'Operations'}
];
const DECISION_EXAMPLES:Example[]=[
 {title:'Can we offer a 7% discount?',body:'A prospect with a $9,000 annual contract is asking for a 7% discount on our standard plan. Who needs to approve this?',type:'Sales'},
 {title:'Customer asking for $850 refund',body:'A customer wants an $850 refund due to an onboarding delay. Can our support team promise the refund?',type:'Customer Success'},
 {title:'Share customer data with a partner?',body:'A prospective channel partner asks us to send customer contact details for co-marketing. Can I share the spreadsheet?',type:'Security'}
];

export default function Ask(){
 const navigate=useNavigate();
 const [mode,setMode]=useState<AskMode>('answer');
 const [title,setTitle]=useState('');
 const [question,setQuestion]=useState('');
 const [priority,setPriority]=useState('normal');
 const [answer,setAnswer]=useState<KnowledgeAnswer|null>(null);
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState('');
 const examples=mode==='answer'?ANSWER_EXAMPLES:DECISION_EXAMPLES;

 function changeMode(next:AskMode){
  setMode(next);setAnswer(null);setError('');
  if(next==='decision'&&!title.trim()&&question.trim())setTitle(question.trim().slice(0,125));
 }
 function chooseExample(example:Example){
  setTitle(example.title);setQuestion(example.body);setAnswer(null);setError('');
  window.scrollTo({top:0,behavior:'smooth'});
 }
 async function submit(event:FormEvent){
  event.preventDefault();setError('');setAnswer(null);setBusy(true);
  try{
   if(mode==='answer'){
    const result=await post<KnowledgeAnswer>('/api/knowledge/answer',{question:question.trim()});
    setAnswer(result);
   }else{
    const result=await post<{id:string}>('/api/requests',{title:title.trim(),body:question.trim(),priority});
    navigate('/app/requests/'+result.id);
   }
  }catch(err){setError(err instanceof Error?err.message:'Could not process your question.');}
  finally{setBusy(false);}
 }

 return <div className="page enter">
  <PageHeader eyebrow="KNOWLEDGE + DECISION SUPPORT" title="Ask Firewall" description="Get a sourced answer for a policy question, or start a human-reviewed decision when authorization is needed."/>
  <div className="ask-mode-switch" role="group" aria-label="Choose what you need">
   <button type="button" className={mode==='answer'?'active':''} aria-pressed={mode==='answer'} onClick={()=>changeMode('answer')}><BookOpen size={16}/><span><strong>Get an answer</strong><small>Ask about company knowledge</small></span></button>
   <button type="button" className={mode==='decision'?'active':''} aria-pressed={mode==='decision'} onClick={()=>changeMode('decision')}><UserRoundCheck size={16}/><span><strong>Request a decision</strong><small>Ask for approval or an exception</small></span></button>
  </div>

  <div className="ask-layout"><div>
   <Panel className="ask-form-panel">
    <div className="ask-heading"><span className="ask-icon">{mode==='answer'?<Sparkles size={22}/>:<MessageSquareText size={22}/>}</span><div><h2>{mode==='answer'?'Ask a knowledge question':'What decision do you need?'}</h2><p>{mode==='answer'?'Gemini searches your indexed company guidance and answers with verified source citations.':'This creates a review item for the authorized human decision-maker.'}</p></div></div>
    <form onSubmit={submit} className="ask-form">
     {mode==='decision'&&<><label htmlFor="ask-title" className="field-label">Short description <span>*</span></label><input id="ask-title" maxLength={130} minLength={6} placeholder="e.g. Can I approve a 7% discount?" value={title} onChange={event=>setTitle(event.target.value)} required/></>}
     <label htmlFor="ask-question" className="field-label">{mode==='answer'?'Your question':'Give the context'} <span>*</span></label>
     <textarea id="ask-question" maxLength={mode==='answer'?2500:4000} minLength={mode==='answer'?3:12} rows={mode==='answer'?5:7} placeholder={mode==='answer'?'e.g. What is our policy for remote work on Fridays?':'Include the customer, amount, exception, deadline, and relevant conditions...'} value={question} onChange={event=>{setQuestion(event.target.value);setAnswer(null);}} required/>
     {mode==='decision'&&<div className="ask-form-row"><div><label className="field-label" htmlFor="ask-priority">Priority</label><select id="ask-priority" value={priority} onChange={event=>setPriority(event.target.value)}><option value="low">Low - can wait</option><option value="normal">Normal</option><option value="urgent">Urgent - time sensitive</option></select></div><div className="ask-form-note"><Lock size={15}/> Proposed replies stay private until a human reviews them.</div></div>}
     {mode==='answer'&&<div className="ask-answer-note"><ShieldAlert size={16}/> Answers are informational, cited from your company knowledge, and never approve an action.</div>}
     <ErrorBanner message={error}/>
     <div className="ask-form-actions"><span><CheckCircle2 size={16}/>{mode==='answer'?'Source citations are checked':'A human makes the final decision'}</span><Button type="submit" busy={busy} disabled={mode==='answer'?question.trim().length<3:title.trim().length<6||question.trim().length<12}>{busy?(mode==='answer'?'Searching company knowledge...':'Preparing decision brief...'):(mode==='answer'?'Ask AI':'Prepare decision request')} <ArrowRight size={17}/></Button></div>
    </form>
   </Panel>

   {answer&&<Panel className="knowledge-answer-panel">
    <div className="knowledge-answer-header"><span className={`knowledge-answer-icon ${answer.mode==='gemini_free'?'':'knowledge-answer-icon--empty'}`}>{answer.mode==='gemini_free'?<Sparkles size={18}/>:<BookOpen size={18}/>}</span><div><div className="eyebrow">{answer.mode==='gemini_free'?'GEMINI · SOURCE-VERIFIED':'NO MATCHING SOURCE'}</div><h2>{answer.mode==='gemini_free'?'Answer':'Could not find an answer'}</h2></div>{answer.mode==='gemini_free'&&<span className="knowledge-answer-model">{answer.model}</span>}</div>
    <p className="knowledge-answer-text">{answer.answer}</p>
    {answer.sources.length>0&&<div className="knowledge-answer-sources"><div className="knowledge-answer-sources-title"><FileCheck2 size={15}/> SOURCES FROM YOUR KNOWLEDGE BASE</div>{answer.sources.map(source=><div className="knowledge-answer-source" key={source.id}><span><strong>{source.title}</strong><small>{source.category}</small></span><p>{source.excerpt}</p></div>)}</div>}
    {answer.reviewNote&&<div className="knowledge-review-note"><ShieldAlert size={16}/>{answer.reviewNote}</div>}
    <div className="knowledge-answer-footer"><span>This is information, not authorization. Check the source before acting.</span><button type="button" onClick={()=>changeMode('decision')}>Need a decision? <ArrowRight size={14}/></button></div>
   </Panel>}

   <div className="ask-hint"><ShieldAlert size={18}/><span>Use synthetic demonstration data only. Do not submit passwords, real customer data, or sensitive employee records. Free-tier Gemini requests may be used by the provider to improve its products.</span></div>
  </div><div className="ask-side">
   <Panel className="examples-panel"><div className="eyebrow">{mode==='answer'?'ASK ABOUT YOUR POLICIES':'TRY A DECISION SCENARIO'}</div><h3>{mode==='answer'?'Questions with sourced answers':'Examples that need a human decision'}</h3><p>{mode==='answer'?'These examples search the demo knowledge base and do not create review tickets.':'These examples create a decision request and route it to a human reviewer.'}</p><div className="example-list">{examples.map(example=><button type="button" key={example.title} onClick={()=>chooseExample(example)}><span className="example-icon"><BookOpen size={17}/></span><span><strong>{example.title}</strong><small>{example.type}</small></span><ArrowRight size={16}/></button>)}</div></Panel>
   <Panel className="what-happens"><div className="eyebrow">HOW FIREWALL USES AI</div>
    <div className="what-step"><span>01</span><div><strong>Search your database</strong><small>Find relevant, indexed company policy excerpts.</small></div></div>
    <div className="what-step"><span>02</span><div><strong>Answer with verified sources</strong><small>Gemini answers only from retrieved company knowledge.</small></div></div>
    <div className="what-step"><span>03</span><div><strong>Escalate decisions, not questions</strong><small>Approval requests are separate and always remain human-controlled.</small></div></div>
   </Panel>
  </div></div>
 </div>;
}
