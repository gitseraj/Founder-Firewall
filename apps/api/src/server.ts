import express,{Request,Response,NextFunction} from 'express';
import cors from 'cors';
import multer from 'multer';
import mammoth from 'mammoth';
import pdfParse from 'pdf-parse';
import {z} from 'zod';
import {config} from './config';
import {pool,query,transaction,uid,addAudit} from './db';
import {retrieveEvidence,storeDocument} from './retrieval';
import {runAgent} from './agent';
import {answerKnowledgeQuestion} from './knowledge-answer';
import {DemoActorRequest,DemoActor,AgentOutput} from './types';
const {validateDecision,estimateSavings,sanitizeInput,containsCredential,eligibleForTeamLead,canHumanReview,requiresHumanReview}=require('./policy.js');
const app=express();app.disable('x-powered-by');app.set('trust proxy',1);
app.use(cors({origin:(origin,cb)=>{if(!origin||config.clientOrigins.includes(origin))cb(null,true);else cb(new Error('Origin not permitted'));},allowedHeaders:['Content-Type','X-Demo-Actor-Id'],credentials:false}));
app.use(express.json({limit:'1mb'}));
app.use((req,res,next)=>{res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('X-Frame-Options','DENY');res.setHeader('Referrer-Policy','strict-origin-when-cross-origin');next();});
type Handler=(req:DemoActorRequest,res:Response,next:NextFunction)=>Promise<any>;
const wrap=(fn:Handler)=>(req:Request,res:Response,next:NextFunction)=>{Promise.resolve(fn(req as DemoActorRequest,res,next)).catch(next);};
const fail=(status:number,message:string)=>Object.assign(new Error(message),{status});
const DEMO_ORG_ID='northstar-labs-demo';
const DEMO_ACTOR_EMAILS=['founder@northstar.demo','maya@northstar.demo','arjun@northstar.demo','zoya@northstar.demo','ops@northstar.demo','peoplelead@northstar.demo','saleslead@northstar.demo','cslead@northstar.demo','financelead@northstar.demo','englead@northstar.demo'];
const rateLimits=new Map<string,{n:number,until:number}>();
function checkRate(key:string,limit=40,windowMs=60000){
 const now=Date.now();const prev=rateLimits.get(key);
 if(!prev||prev.until<now){
  if(rateLimits.size>10000)for(const [k,v] of rateLimits)if(v.until<now)rateLimits.delete(k);
  rateLimits.set(key,{n:1,until:now+windowMs});return;
 }
 prev.n++;if(prev.n>limit)throw fail(429,'Too many requests. Try again later.');
}
app.use('/api',(req,_res,next)=>{try{checkRate(`api:${req.ip}`,180);next();}catch(e){next(e);}});
async function demoActor(req:DemoActorRequest,_res:Response,next:NextFunction){
 try{
  if(!config.demoMode)throw fail(404,'Public demo mode is disabled.');
  const actorId=req.header('x-demo-actor-id');
  if(!actorId||!z.string().uuid().safeParse(actorId).success)throw fail(400,'Choose a demo actor before using the workspace.');
  const result=await query<DemoActor>('SELECT id,organization_id,name,email,role,department,avatar_color FROM users WHERE id=$1 AND organization_id=$2 AND email=ANY($3::text[])',[actorId,DEMO_ORG_ID,DEMO_ACTOR_EMAILS]);
  if(!result.rows[0])throw fail(403,'That demo actor is not available.');
  req.user=result.rows[0];next();
 }catch(e){next(e);}
}
const founderOnly=(req:DemoActorRequest,_res:Response,next:NextFunction)=>req.user?.role==='founder'?next():next(fail(403,'Founder workspace is required.'));
const leadership=(req:DemoActorRequest,_res:Response,next:NextFunction)=>['founder','lead'].includes(req.user?.role||'')?next():next(fail(403,'A founder or team lead workspace is required.'));
const uidString=z.string().uuid();
async function getRequest(req:DemoActorRequest,id:string){
 const result=await query(`SELECT r.*,u.name AS requester_name,u.email AS requester_email,u.department AS requester_department,rv.name AS reviewer_name
  FROM requests r JOIN users u ON u.id=r.requester_id LEFT JOIN users rv ON rv.id=r.assigned_reviewer_id WHERE r.id=$1 AND r.organization_id=$2`,[id,req.user!.organization_id]);
 const item=result.rows[0];if(!item)throw fail(404,'Request not found.');
 if(req.user!.role!=='founder'&&item.requester_id!==req.user!.id&&item.assigned_reviewer_id!==req.user!.id)throw fail(403,'This is not your request or assigned review.');
 return item;
}
async function getLatestRun(orgId:string,requestId:string){const result=await query('SELECT * FROM agent_runs WHERE request_id=$1 AND organization_id=$2 ORDER BY revision DESC LIMIT 1',[requestId,orgId]);return result.rows[0]||null;}
async function applyApprovedRouting(orgId:string,question:string,output:AgentOutput){
 const {scoreChunk}=require('./chunks.js');
 const rules=(await query('SELECT topic,owner_role,scope_text FROM delegation_rules WHERE organization_id=$1',[orgId])).rows;
 const matches=rules.map(r=>({...r,score:scoreChunk(question,r.scope_text,r.topic)})).sort((a,b)=>b.score-a.score);
 const match=matches[0];
 if(match&&match.score>=42&&output.risk!=='high'){
   output.suggestedOwner=match.owner_role;
   output.steps.push({stage:'Route',status:'done',detail:`Advisory routing rule matched: ${match.topic}; final approval remains mandatory.`});
 }else{
   output.steps.push({stage:'Route',status:'done',detail:'No applicable approved delegation rule found; founder approval remains mandatory.'});
 }
 return output;
}
async function saveRun(orgId:string,requestId:string,output:AgentOutput){
 return transaction(async c=>{
  const check=await c.query('SELECT status,requester_id FROM requests WHERE id=$1 AND organization_id=$2 FOR UPDATE',[requestId,orgId]);
  if(!check.rowCount)throw fail(404,'Request not found');
  if(!['triage','review'].includes(check.rows[0].status))throw fail(409,'This request is no longer pending review.');
  const v=await c.query('SELECT COALESCE(MAX(revision),0)+1 AS revision FROM agent_runs WHERE request_id=$1',[requestId]);
  let leadId:null|string=null;
  if(eligibleForTeamLead(output.risk,output.evidenceStatus)) {
    const leader=await c.query('SELECT id FROM users WHERE organization_id=$1 AND role=$2 AND department=$3 AND id<>$4 ORDER BY name LIMIT 1',[orgId,'lead',output.category,check.rows[0].requester_id]);
    leadId=leader.rows[0]?.id||null;
  }
  output.steps.push({stage:'Human routing',status:'done',detail:leadId?'Source-backed low-risk request assigned to a department lead for human approval.':'Escalated to founder checkpoint; no authorized lead or the issue is higher risk / unsupported.'});
  const id=uid();
  await c.query(`INSERT INTO agent_runs(id,organization_id,request_id,revision,mode,model,summary,category,risk,confidence,suggested_owner,proposed_reply,counterargument,challenge_question,uncertainty,evidence_status,recommendation,citations,steps,input_tokens,output_tokens,processing_ms)
    VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22)`,
    [id,orgId,requestId,v.rows[0].revision,output.mode,output.model,output.summary,output.category,output.risk,output.confidence,output.suggestedOwner,output.proposedReply,output.counterargument,output.challengeQuestion,output.uncertainty,output.evidenceStatus,output.recommendation,JSON.stringify(output.citations),JSON.stringify(output.steps),output.inputTokens,output.outputTokens,output.processingMs]);
  await c.query('UPDATE requests SET status=$1,department=$2,assigned_reviewer_id=$3,updated_at=NOW() WHERE id=$4',['review',output.category,leadId,requestId]);
  await addAudit(orgId,null,'agent_proposal_created',{mode:output.mode,revision:v.rows[0].revision,sourceCount:output.citations.length,risk:output.risk,reviewerRoute:leadId?'team_lead':'founder'},requestId,c);
  return {id,revision:v.rows[0].revision,...output};
 });
}
app.get('/health',(_req,res)=>res.status(200).json({ok:true}));
app.get('/api/health',wrap(async(_req,res)=>{try{await pool.query('SELECT 1');res.json({ok:true,database:'connected',geminiConfigured:Boolean(config.geminiKey),model:config.geminiKey?config.geminiModel:'offline demo'});}catch{res.status(503).json({ok:false,database:'disconnected',message:'Database unavailable.'});}}));
app.get('/api/demo/actors',wrap(async(_req,res)=>{
 if(!config.demoMode)throw fail(404,'Public demo mode is disabled.');
 checkRate(`actors:${_req.ip}`,30);
 const result=await query<DemoActor>('SELECT id,organization_id,name,email,role,department,avatar_color FROM users WHERE organization_id=$1 AND email=ANY($2::text[]) ORDER BY CASE role WHEN \'founder\' THEN 0 WHEN \'employee\' THEN 1 ELSE 2 END,name',[DEMO_ORG_ID,DEMO_ACTOR_EMAILS]);
 const organization=await query<{name:string}>('SELECT name FROM organizations WHERE id=$1',[DEMO_ORG_ID]);
 if(!result.rowCount||!organization.rowCount)throw fail(503,'Demo actors are not initialized.');
 res.json({actors:result.rows,organization:organization.rows[0].name,publicDemo:true});
}));
app.get('/api/team',demoActor,founderOnly,wrap(async(req,res)=>{
 const rows=await query('SELECT id,name,email,role,department,avatar_color,created_at FROM users WHERE organization_id=$1 AND email=ANY($2::text[]) ORDER BY role,name',[req.user!.organization_id,DEMO_ACTOR_EMAILS]);res.json({users:rows.rows});
}));
app.get('/api/overview',demoActor,wrap(async(req,res)=>{
 const org=req.user!.organization_id;const isFounder=req.user!.role==='founder';
 const filter=isFounder?'':'AND requester_id=$2';const params=isFounder?[org]:[org,req.user!.id];
 const [{rows:stats},{rows:recent},{rows:docs},{rows:approvals}]=await Promise.all([
  query(`SELECT status,COUNT(*)::int AS count,COUNT(*) FILTER (WHERE assigned_reviewer_id IS NULL)::int AS founder_count,COUNT(*) FILTER (WHERE assigned_reviewer_id IS NOT NULL)::int AS lead_count FROM requests WHERE organization_id=$1 ${filter} GROUP BY status`,params),
  query(`SELECT r.id,r.title,r.body,r.department,r.status,r.priority,r.created_at,r.assigned_reviewer_id,u.name AS requester_name,
     a.risk,a.confidence,a.mode,a.evidence_status,a.suggested_owner,a.recommendation
     FROM requests r JOIN users u ON r.requester_id=u.id
     LEFT JOIN LATERAL(SELECT risk,confidence,mode,evidence_status,suggested_owner,recommendation FROM agent_runs ar WHERE ar.request_id=r.id ORDER BY revision DESC LIMIT 1)a ON true
     WHERE r.organization_id=$1 ${isFounder?'':'AND r.requester_id=$2'}
     ORDER BY CASE WHEN r.status='review' THEN 0 ELSE 1 END,r.created_at DESC LIMIT 10`,params),
  query('SELECT COUNT(*)::int AS total FROM documents WHERE organization_id=$1',[org]),
  query('SELECT COUNT(*)::int AS count,COALESCE(SUM(review_seconds),0)::int AS review_seconds FROM decisions WHERE organization_id=$1 AND action IN (\'approve\',\'edit\')',[org])
 ]);
 const counts=Object.fromEntries(stats.map(s=>[s.status,Number(s.count)]));const reviewStat=stats.find(s=>s.status==='review');counts.founder_review=Number(reviewStat?.founder_count||0);counts.lead_review=Number(reviewStat?.lead_count||0);const total=stats.reduce((n,s)=>n+Number(s.count),0);
 const savings=estimateSavings({reviewed:Number(approvals[0].count),reviewSeconds:Number(approvals[0].review_seconds)});
 res.json({counts,total,documentCount:docs[0].total,recent,metrics:{resolved:Number(approvals[0].count),manualBaselineMinutes:4,...savings},geminiConfigured:Boolean(config.geminiKey),model:config.geminiKey?config.geminiModel:'offline_demo',syntheticDemo:true});
}));
app.get('/api/requests',demoActor,wrap(async(req,res)=>{
 const org=req.user!.organization_id;const isFounder=req.user!.role==='founder';const isLead=req.user!.role==='lead';
 const result=await query(`SELECT r.*,u.name AS requester_name,u.email AS requester_email,rv.name AS reviewer_name,
   a.id AS run_id,a.risk,a.confidence,a.mode,a.evidence_status,a.suggested_owner,a.summary,a.recommendation,
   (SELECT final_reply FROM decisions WHERE request_id=r.id AND action IN ('approve','edit') ORDER BY created_at DESC LIMIT 1) AS final_reply
   FROM requests r JOIN users u ON r.requester_id=u.id LEFT JOIN users rv ON rv.id=r.assigned_reviewer_id
   LEFT JOIN LATERAL(SELECT * FROM agent_runs ar WHERE ar.request_id=r.id ORDER BY revision DESC LIMIT 1)a ON true
   WHERE r.organization_id=$1 ${isFounder?'':isLead?'AND (r.requester_id=$2 OR r.assigned_reviewer_id=$2)':'AND r.requester_id=$2'} ORDER BY r.created_at DESC LIMIT 200`,isFounder?[org]:[org,req.user!.id]);
 res.json({requests:result.rows.map(row=>{const canReview=isFounder||(isLead&&row.assigned_reviewer_id===req.user!.id&&row.requester_id!==req.user!.id);if(canReview)return row;const {summary,confidence,evidence_status,suggested_owner,recommendation,...rest}=row;return rest;})});
}));
app.post('/api/requests',demoActor,wrap(async(req,res)=>{
 checkRate(`requests:${req.ip}`,12,60000);
 const parsed=z.object({title:z.string().trim().min(6).max(130),body:z.string().trim().min(12).max(4000),priority:z.enum(['low','normal','urgent']).default('normal')}).safeParse(req.body);
 if(!parsed.success)throw fail(400,parsed.error.issues[0].message);
 checkRate(`agent:${req.ip}`,8,60000);
 const v=parsed.data,id=uid();const org=req.user!.organization_id;
 if(containsCredential(v.title+' '+v.body))throw fail(400,'Potential API key or private credential detected. Remove secrets and try again.');
 const sources=await retrieveEvidence(org,`${v.title} ${v.body}`);
 const output=await runAgent(`${v.title}\n${v.body}`,sources);
 await applyApprovedRouting(org,`${v.title} ${v.body}`,output);
 await query('INSERT INTO requests(id,organization_id,requester_id,title,body,priority) VALUES($1,$2,$3,$4,$5,$6)',[id,org,req.user!.id,v.title,sanitizeInput(v.body,4000),v.priority]);
 await addAudit(org,req.user!.id,'employee_request_created',{priority:v.priority},id);
 await saveRun(org,id,output);
 res.status(201).json({id,notice:'Draft generated or moved to manual follow-up; nothing has been sent or approved automatically.'});
}));
app.get('/api/requests/:id',demoActor,wrap(async(req,res)=>{
 const item=await getRequest(req,req.params.id);const org=req.user!.organization_id;
 const [{rows:runs},{rows:decisions},{rows:allEvents}]=await Promise.all([
  query('SELECT * FROM agent_runs WHERE organization_id=$1 AND request_id=$2 ORDER BY revision DESC',[org,item.id]),
  query(`SELECT d.*,u.name AS reviewer_name FROM decisions d JOIN users u ON d.reviewer_id=u.id WHERE d.organization_id=$1 AND d.request_id=$2 ORDER BY d.created_at DESC`,[org,item.id]),
  query('SELECT a.kind,a.detail,a.created_at,u.name AS actor_name FROM audit_events a LEFT JOIN users u ON a.actor_id=u.id WHERE a.organization_id=$1 AND a.request_id=$2 ORDER BY a.created_at DESC',[org,item.id])
 ]);
 const citations=Array.isArray(runs[0]?.citations)?runs[0].citations:[];
 const sources=citations.length?(await query(`SELECT c.id,c.document_id,c.content,d.title,d.category FROM knowledge_chunks c JOIN documents d ON d.id=c.document_id WHERE c.organization_id=$1 AND c.id=ANY($2::text[])`,[org,citations])).rows:[];
 const canReview=req.user!.role==='founder'||(req.user!.role==='lead'&&item.assigned_reviewer_id===req.user!.id&&item.requester_id!==req.user!.id);
 if(!canReview) {
  // Employees must never see a generated draft, source analysis, or confidential human rationale before approval.
  const visible=decisions.filter(d=>['approve','edit'].includes(d.action)).map(d=>({id:d.id,action:d.action,final_reply:d.final_reply,reviewer_name:d.reviewer_name,created_at:d.created_at,review_seconds:0,rationale:''}));
  return res.json({request:item,run:null,runs:[],decisions:visible,sources:[],events:[]});
 }
 res.json({request:item,run:runs[0]||null,runs,decisions,sources,events:allEvents});
}));
app.post('/api/requests/:id/challenge',demoActor,wrap(async(req,res)=>{
 checkRate(`challenge:${req.ip}`,12,60000);
 const parsed=z.object({feedback:z.string().trim().min(8).max(1200),runId:uidString}).safeParse(req.body);
 if(!parsed.success)throw fail(400,parsed.error.issues[0].message);
 if(containsCredential(parsed.data.feedback))throw fail(400,'Possible secret detected in the challenge. Remove credentials before retrying.');
 const item=await getRequest(req,req.params.id);if(item.status!=='review')throw fail(409,'Request has already been decided.');
 const latest=await getLatestRun(req.user!.organization_id,item.id);if(latest?.id!==parsed.data.runId)throw fail(409,'A newer agent analysis exists. Refresh before challenging.');
 if(!canHumanReview(req.user,item,latest))throw fail(403,'This challenge requires the assigned authorized reviewer.');
 const org=req.user!.organization_id;
 checkRate(`agent:${req.ip}`,8,60000);
 const sources=await retrieveEvidence(org,`${item.title} ${item.body}`);
 const output=await runAgent(`${item.title}\n${item.body}`,sources,parsed.data.feedback);
 await applyApprovedRouting(org,`${item.title} ${item.body}`,output);
 const saved=await saveRun(org,item.id,output);
 await query('INSERT INTO decisions(id,organization_id,request_id,run_id,reviewer_id,action,rationale,reviewed_sources) VALUES($1,$2,$3,$4,$5,$6,$7,$8)',[uid(),org,item.id,latest.id,req.user!.id,'challenge',parsed.data.feedback,false]);
 await addAudit(org,req.user!.id,'human_challenged_ai',{previousRun:latest.id,newRun:saved.id,feedback:parsed.data.feedback},item.id);
 res.json({ok:true,runId:saved.id,message:'New draft created. Human approval is still required.'});
}));
app.post('/api/requests/:id/decision',demoActor,wrap(async(req,res)=>{
 const parsed=z.object({runId:uidString,action:z.enum(['approve','edit','reject','escalate','needs_info']),finalReply:z.string().max(3000).default(''),rationale:z.string().max(1000).default(''),reviewedSources:z.boolean().default(false),reviewSeconds:z.number().int().min(0).max(7200).default(0)}).safeParse(req.body);
 if(!parsed.success)throw fail(400,parsed.error.issues[0].message);
 const v=parsed.data;const org=req.user!.organization_id;
 const result=await transaction(async c=>{
  const row=await c.query('SELECT * FROM requests WHERE id=$1 AND organization_id=$2 FOR UPDATE',[req.params.id,org]);
  if(!row.rowCount)throw fail(404,'Request not found.');
  if(row.rows[0].status!=='review')throw fail(409,'This request has already been decided.');
  const run=await c.query('SELECT * FROM agent_runs WHERE request_id=$1 AND organization_id=$2 ORDER BY revision DESC LIMIT 1',[req.params.id,org]);
  const latest=run.rows[0];if(!latest||latest.id!==v.runId)throw fail(409,'This is not the newest analysis. Refresh the request.');
  const reviewerAuthorized=canHumanReview(req.user,row.rows[0],latest);
  if(!reviewerAuthorized)throw fail(403,'Only the founder or an explicitly assigned low-risk team lead may approve this request.');
  const issue=validateDecision({action:v.action,reviewedSources:v.reviewedSources,rationale:v.rationale,finalReply:v.finalReply,risk:latest.risk,hasEvidence:latest.evidence_status==='grounded'});
  if(issue)throw fail(400,issue);
  const status:Record<string,string>={approve:'approved',edit:'approved',reject:'rejected',escalate:'escalated',needs_info:'needs_info'};
  await c.query('INSERT INTO decisions(id,organization_id,request_id,run_id,reviewer_id,action,final_reply,rationale,reviewed_sources,review_seconds) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)',[uid(),org,req.params.id,latest.id,req.user!.id,v.action,v.finalReply,v.rationale,v.reviewedSources,v.reviewSeconds]);
  await c.query('UPDATE requests SET status=$1,updated_at=NOW() WHERE id=$2 AND organization_id=$3',[status[v.action],req.params.id,org]);
  await addAudit(org,req.user!.id,'human_decision_recorded',{action:v.action,rationale:v.rationale,reviewSeconds:v.reviewSeconds,runId:v.runId},req.params.id,c);
  return status[v.action];
 });
 res.json({ok:true,status:result,note:'Recorded in the internal app. No third-party email, payment, or Slack action was executed.'});
}));
app.get('/api/documents',demoActor,wrap(async(req,res)=>{
 const result=await query(`SELECT d.*,u.name AS author_name,COUNT(c.id)::int AS chunk_count
  FROM documents d LEFT JOIN users u ON d.created_by=u.id LEFT JOIN knowledge_chunks c ON c.document_id=d.id
  WHERE d.organization_id=$1 GROUP BY d.id,u.name ORDER BY d.created_at DESC`,[req.user!.organization_id]);res.json({documents:result.rows});
}));
app.get('/api/documents/:id',demoActor,wrap(async(req,res)=>{
 const doc=await query('SELECT * FROM documents WHERE id=$1 AND organization_id=$2',[req.params.id,req.user!.organization_id]);if(!doc.rowCount)throw fail(404,'Document not found');
 const chunks=await query('SELECT id,chunk_number,content FROM knowledge_chunks WHERE document_id=$1 AND organization_id=$2 ORDER BY chunk_number',[req.params.id,req.user!.organization_id]);
 res.json({document:doc.rows[0],chunks:chunks.rows});
}));
app.get('/api/knowledge/search',demoActor,wrap(async(req,res)=>{
 const term=String(req.query.q||'').slice(0,400).trim();if(term.length<3)return res.json({sources:[]});
 const sources=await retrieveEvidence(req.user!.organization_id,term,15);res.json({sources});
}));
app.post('/api/knowledge/answer',demoActor,wrap(async(req,res)=>{
 const parsed=z.object({question:z.string().trim().min(3).max(2500)}).safeParse(req.body);
 if(!parsed.success)throw fail(400,parsed.error.issues[0].message);
 const question=sanitizeInput(parsed.data.question,2500);
 if(containsCredential(question))throw fail(400,'Potential private credential detected. Remove secrets and try again.');
 checkRate(`agent:${req.ip}`,8,60000);
 const sources=await retrieveEvidence(req.user!.organization_id,question,6);
 const answer=await answerKnowledgeQuestion(question,sources);
 const requiresReview=requiresHumanReview(question);
 res.json({...answer,requiresReview,reviewNote:requiresReview?'This answer summarizes policy only. A human must review the specific action before it is taken.':null,sources:sources.filter(source=>answer.citations.includes(source.id)).map(source=>({id:source.id,title:source.title,category:source.category||'Company knowledge',excerpt:sanitizeInput(source.content,360)}))});
}));
app.post('/api/documents/text',demoActor,leadership,wrap(async(req,res)=>{
 const v=z.object({title:z.string().trim().min(3).max(150),category:z.string().trim().min(2).max(60),content:z.string().trim().min(40).max(160000)}).safeParse(req.body);
 if(!v.success)throw fail(400,v.error.issues[0].message);
 if(containsCredential(v.data.content))throw fail(400,'Potential private credential in document. Remove secrets before indexing.');
 const created=await storeDocument(req.user!.organization_id,req.user!.id,v.data.title,v.data.category,v.data.content,'text');res.status(201).json({document:created});
}));
const upload=multer({storage:multer.memoryStorage(),limits:{fileSize:5*1024*1024,files:1},fileFilter:(_req,file,cb)=>{
 if(/\.(pdf|docx|txt|md)$/i.test(file.originalname))cb(null,true);else cb(fail(400,'Only PDF, DOCX, TXT and Markdown files are accepted.'));
}});
app.post('/api/documents/upload',demoActor,leadership,upload.single('file'),wrap(async(req,res)=>{
 checkRate(`uploads:${req.ip}`,8,60000);
 if(!req.file)throw fail(400,'Attach a document.');
 const ext=req.file.originalname.split('.').pop()!.toLowerCase();let content='';
 try{if(ext==='pdf'){const parsed=await pdfParse(req.file.buffer);content=parsed.text;}
  else if(ext==='docx'){content=(await mammoth.extractRawText({buffer:req.file.buffer})).value;}
  else content=req.file.buffer.toString('utf8');
 }catch{throw fail(400,'Could not extract readable text from this file. Scanned PDFs require OCR and are not supported.');}
 if(content.trim().length<40)throw fail(400,'File does not contain enough extractable text.');
 if(containsCredential(content))throw fail(400,'Possible secret or private key found in file. Remove it before uploading.');
 const title=String(req.body.title||req.file.originalname).slice(0,150).trim();
 const category=String(req.body.category||'General').slice(0,60).trim();
 const created=await storeDocument(req.user!.organization_id,req.user!.id,title,category,content,ext);
 res.status(201).json({document:created});
}));
app.delete('/api/documents/:id',demoActor,founderOnly,wrap(async(req,res)=>{
 if(req.body?.confirm!==true)throw fail(400,'Explicit confirmation is required to delete a document.');
 const result=await query('DELETE FROM documents WHERE id=$1 AND organization_id=$2 RETURNING title',[req.params.id,req.user!.organization_id]);if(!result.rowCount)throw fail(404,'Document not found');
 await addAudit(req.user!.organization_id,req.user!.id,'knowledge_deleted',{title:result.rows[0].title});res.json({ok:true});
}));
app.get('/api/rules',demoActor,wrap(async(req,res)=>{
 const r=await query('SELECT d.*,u.name AS approver_name FROM delegation_rules d JOIN users u ON u.id=d.approved_by WHERE d.organization_id=$1 ORDER BY d.created_at DESC',[req.user!.organization_id]);res.json({rules:r.rows});
}));
app.post('/api/rules',demoActor,founderOnly,wrap(async(req,res)=>{
 const v=z.object({topic:z.string().trim().min(4).max(120),ownerRole:z.string().trim().min(3).max(90),scopeText:z.string().trim().min(20).max(900),confirm:z.literal(true)}).safeParse(req.body);
 if(!v.success)throw fail(400,'Provide topic, owner, meaningful scope, and founder confirmation.');
 if(containsCredential(`${v.data.topic} ${v.data.ownerRole} ${v.data.scopeText}`))throw fail(400,'Possible secret detected in the routing rule. Remove credentials before saving.');
 const id=uid();await query('INSERT INTO delegation_rules(id,organization_id,topic,owner_role,scope_text,approved_by) VALUES($1,$2,$3,$4,$5,$6)',[id,req.user!.organization_id,v.data.topic,v.data.ownerRole,v.data.scopeText,req.user!.id]);
 await addAudit(req.user!.organization_id,req.user!.id,'delegation_rule_approved',{topic:v.data.topic,owner:v.data.ownerRole});res.status(201).json({id,note:'Advisory routing rule saved. It never bypasses the approval gate.'});
}));
app.delete('/api/rules/:id',demoActor,founderOnly,wrap(async(req,res)=>{if(req.body?.confirm!==true)throw fail(400,'Explicit confirmation is required to delete a routing rule.');const r=await query('DELETE FROM delegation_rules WHERE id=$1 AND organization_id=$2 RETURNING topic',[req.params.id,req.user!.organization_id]);if(!r.rowCount)throw fail(404,'Rule not found');await addAudit(req.user!.organization_id,req.user!.id,'delegation_rule_deleted',{topic:r.rows[0].topic});res.json({ok:true});}));
app.get('/api/dependency',demoActor,founderOnly,wrap(async(req,res)=>{
 const org=req.user!.organization_id;
 const result=await query(`SELECT r.department AS department,
  COUNT(*)::int AS total,
  COUNT(*) FILTER (WHERE r.status='review')::int AS pending,
  COUNT(*) FILTER (WHERE r.status='approved')::int AS resolved,
  COUNT(*) FILTER (WHERE a.risk='high')::int AS high_risk
  FROM requests r LEFT JOIN LATERAL(SELECT risk FROM agent_runs WHERE request_id=r.id ORDER BY revision DESC LIMIT 1)a ON TRUE
  WHERE r.organization_id=$1 GROUP BY r.department ORDER BY pending DESC,total DESC`,[org]);
 const bottlenecks=result.rows.filter(x=>x.total>=2).map(x=>({department:x.department,total:x.total,pending:x.pending,
   suggestion:`Review repeated ${x.department.toLowerCase()} questions and consider a written routing rule. Do not auto-approve high-risk exceptions.`}));
 res.json({departments:result.rows,bottlenecks,method:'Simple counts of synthetic questions grouped by department; not an AI inference or proven root cause.'});
}));
app.get('/api/audit',demoActor,founderOnly,wrap(async(req,res)=>{
 const result=await query(`SELECT a.*,u.name AS actor_name,r.title AS request_title
   FROM audit_events a LEFT JOIN users u ON a.actor_id=u.id LEFT JOIN requests r ON a.request_id=r.id
   WHERE a.organization_id=$1 ORDER BY a.created_at DESC LIMIT 150`,[req.user!.organization_id]);res.json({events:result.rows});
}));
app.get('/api/analytics',demoActor,founderOnly,wrap(async(req,res)=>{
 const org=req.user!.organization_id;
 const [cats,status,risk,history,modelUse,reviewTotals,docs,requestCounts,routing]=await Promise.all([
  query('SELECT department AS name,COUNT(*)::int AS count FROM requests WHERE organization_id=$1 GROUP BY department ORDER BY count DESC',[org]),
  query('SELECT status AS name,COUNT(*)::int AS count FROM requests WHERE organization_id=$1 GROUP BY status',[org]),
  query(`SELECT a.risk AS name,COUNT(*)::int AS count FROM requests r JOIN LATERAL(SELECT risk FROM agent_runs WHERE request_id=r.id ORDER BY revision DESC LIMIT 1)a ON true WHERE r.organization_id=$1 GROUP BY a.risk`,[org]),
  query(`SELECT TO_CHAR(created_at AT TIME ZONE 'UTC','YYYY-MM-DD') AS day,COUNT(*)::int AS count FROM requests WHERE organization_id=$1 AND created_at > NOW()-INTERVAL '21 days' GROUP BY day ORDER BY day`,[org]),
  query(`SELECT mode,COUNT(*)::int AS runs,COALESCE(SUM(input_tokens),0)::int AS input_tokens,COALESCE(SUM(output_tokens),0)::int AS output_tokens,COALESCE(AVG(processing_ms),0)::int AS average_ms FROM agent_runs WHERE organization_id=$1 GROUP BY mode`,[org]),
  query(`SELECT COUNT(*)::int AS count,COALESCE(SUM(review_seconds),0)::int AS total_seconds FROM decisions WHERE organization_id=$1 AND action IN ('approve','edit')`,[org]),
  query('SELECT COUNT(*)::int AS count FROM documents WHERE organization_id=$1',[org]),
  query('SELECT COUNT(*)::int AS count FROM requests WHERE organization_id=$1',[org]),
  query(`SELECT COUNT(*) FILTER (WHERE assigned_reviewer_id IS NOT NULL)::int AS delegated,
    COUNT(*) FILTER (WHERE assigned_reviewer_id IS NULL AND status='review')::int AS founder_pending,
    COUNT(*) FILTER (WHERE EXISTS(
      SELECT 1 FROM decisions d WHERE d.request_id=r.id AND d.reviewer_id=r.assigned_reviewer_id AND d.action IN ('approve','edit')
    ))::int AS lead_reviewed
    FROM requests r WHERE r.organization_id=$1`,[org])
 ]);
 const measured=estimateSavings({reviewed:Number(reviewTotals.rows[0].count),reviewSeconds:Number(reviewTotals.rows[0].total_seconds)});
 res.json({categories:cats.rows,statuses:status.rows,risks:risk.rows,daily:history.rows,modelUse:modelUse.rows,
  totalRequests:requestCounts.rows[0].count,totalDocs:docs.rows[0].count,resolved:reviewTotals.rows[0].count,routing:routing.rows[0],
  metrics:{...measured,baselineAssumptionMinutes:4,measurement:'Illustrative baseline (4 min per question); review durations are user-entered and synthetic fixtures. Do not claim verified savings without timed user trials.'}});
}));
app.get('/api/analytics/export.csv',demoActor,founderOnly,wrap(async(req,res)=>{
 const rows=await query(`SELECT r.id,r.title,r.department,r.status,r.created_at,d.action,d.review_seconds,a.mode,a.risk,a.confidence
 FROM requests r LEFT JOIN LATERAL(SELECT action,review_seconds FROM decisions WHERE request_id=r.id AND action IN ('approve','edit','reject','escalate','needs_info') ORDER BY created_at DESC LIMIT 1)d ON true
 LEFT JOIN LATERAL(SELECT mode,risk,confidence FROM agent_runs WHERE request_id=r.id ORDER BY revision DESC LIMIT 1)a ON true
 WHERE r.organization_id=$1 ORDER BY r.created_at DESC`,[req.user!.organization_id]);
 const header=['id','title','department','status','created_at','action','review_seconds','mode','risk','confidence'];
 const esc=(x:unknown)=>`"${String(x??'').replace(/^[=+@-]/,"'$&").replace(/"/g,'""')}"`;
 const lines=[header.join(','),...rows.rows.map(row=>header.map(k=>esc(row[k])).join(','))];
 res.setHeader('Content-Type','text/csv; charset=utf-8');res.setHeader('Content-Disposition','attachment; filename="founder-firewall-audit.csv"');res.send(lines.join('\n'));
}));
app.use((_req,res)=>res.status(404).json({error:'Endpoint not found'}));
app.use((err:any,_req:Request,res:Response,_next:NextFunction)=>{
 const status=typeof err.status==='number'?err.status:err.code==='LIMIT_FILE_SIZE'?413:err.message==='Origin not permitted'?403:err.type==='entity.parse.failed'?400:500;
 if(status>=500&&typeof err.status!=='number')console.error('API error:',err);
 res.status(status).json({error:status>=500&&typeof err.status!=='number'?'Server error. Check the API log.':err.message||'Invalid request'});
});
if(require.main===module)app.listen(config.port,config.host,()=>{console.log(`Founder Firewall API listening on ${config.host}:${config.port}`);console.log(`Gemini mode: ${config.geminiKey?`${config.geminiModel} (configure free-tier key only)`:'deterministic offline demo (no AI calls)'}`);});
export {app};
