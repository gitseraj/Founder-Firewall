import bcrypt from 'bcryptjs';
import {initDb,pool,uid,query,addAudit} from './db';
import {storeDocument,retrieveEvidence} from './retrieval';
import {AgentOutput} from './types';
const {classifySafety,guessCategory} = require('./policy.js');
const organizationId='northstar-labs-demo';
const people=[
  {name:'Avery Morgan',email:'founder@northstar.demo',role:'founder',department:'Leadership',color:'#4c6fff'},
  {name:'Maya Chen',email:'maya@northstar.demo',role:'employee',department:'People',color:'#a17cc6'},
  {name:'Arjun Patel',email:'arjun@northstar.demo',role:'employee',department:'Customer Success',color:'#dd936d'},
  {name:'Zoya Khan',email:'zoya@northstar.demo',role:'employee',department:'Sales',color:'#67a996'},
  {name:'Noah Brooks',email:'ops@northstar.demo',role:'lead',department:'Operations',color:'#7198cc'},
  {name:'Nina Shah',email:'peoplelead@northstar.demo',role:'lead',department:'People',color:'#db8bab'},
  {name:'Omar Reed',email:'saleslead@northstar.demo',role:'lead',department:'Sales',color:'#73a9ca'},
  {name:'Clara Park',email:'cslead@northstar.demo',role:'lead',department:'Customer Success',color:'#5eb495'},
  {name:'Meera Iyer',email:'financelead@northstar.demo',role:'lead',department:'Finance',color:'#c69b69'},
  {name:'Leo Grant',email:'englead@northstar.demo',role:'lead',department:'Security',color:'#876fc4'}
] as const;
const docs:{title:string;category:string;content:string}[]=[
{title:'Discount approval matrix',category:'Sales',content:`PURPOSE: Northstar Labs B2B sales discounts. Version 2.1, November 2026.\nStandard published pricing is the baseline. Discounts of 0-5% may be proposed by Account Executives but must be reviewed by a Sales Lead before the customer receives a quote. Discounts above 5% and up to 10% require Sales Lead approval AND a written business justification. Discounts above 10% always require Founder approval. Annual contract value over $15,000 also requires founder approval for any discount. No employee or AI agent may send, promise or finalize a discount before the required human approval. Document all approved changes in CRM.\nAny strategic customer exception must be considered separately; this policy is not a blanket authorization.`},
{title:'Refund and credit policy',category:'Finance',content:`CUSTOMER REFUND PROCESS — Updated November 2026. All refunds and credits require a recorded human approval. Customer Success Leads may recommend refunds below $500 for verified service errors, but Finance must approve payment processing. Refunds of $500 or more, cases involving legal liability or any contract exception require explicit founder approval. Verify invoice history and the relevant SLA before deciding. Agents may prepare a refund brief but may never move money, authorize refunds or issue payment instructions. Disputes must go to Finance and the founder.`},
{title:'Customer escalation playbook',category:'Customer Success',content:`Escalation levels and ownership. P3 general support: Customer Success team, first response within one business day. P2 degraded service: Customer Success Lead, target first response within 4 working hours. P1 security/privacy incidents or widespread outages: Engineering Lead plus Founder immediately. Do not promise compensation or timelines without checking the incident owner. Capture customer impact, evidence, current mitigations and a proposed next update. External messages require an authorized employee to approve before sending.`},
{title:'Travel and expense reimbursements',category:'Finance',content:`Employee travel policy. Ground transport used for approved customer meetings may be reimbursed after submission of a receipt within 14 days. Reimbursements under $75 need Operations Lead review; $75 or more require Finance Lead review. International travel, accommodation, and any exception require Founder approval in advance. Do not reimburse alcohol or personal expenses. Attach receipts and project code. The AI agent does not approve purchases or reimbursements.`},
{title:'Remote work and leave handbook',category:'People',content:`People Handbook 2026. Employees may work remotely up to three days per week if the team maintains agreed coverage. Remote work schedule changes should be discussed with a team lead. Planned paid leave requests should be filed at least five working days in advance and approved by the People Lead; emergency leave should be communicated as soon as possible. Leave balance is maintained in the HR system, not in this handbook. Don't assume leave balances or approve changes without checking HR.`},
{title:'Customer onboarding checklist',category:'Customer Success',content:`Customer onboarding standard: the assigned Customer Success Manager is responsible for kickoff, collecting approved implementation prerequisites, confirming data processing requirements, and agreeing milestones with Engineering. For a standard plan, kickoff is scheduled within five business days of contract signature. Any delay greater than two business days needs the Customer Success Lead to approve a revised timeline BEFORE a new commitment is made to the customer. Security questionnaires and data requests must go through the Security Lead.`},
{title:'Production incident response',category:'Security',content:`P1 RESPONSE: If customer data exposure, authentication compromise, production outage affecting multiple customers, or critical payment errors are suspected, escalate immediately to Engineering Lead and Founder. Preserve logs without posting customer secrets in chats. Confirm the incident commander. No external impact statement may be issued without approval. The AI may summarize symptoms but must not diagnose a security breach conclusively or make changes to infrastructure.`},
{title:'Data access and privacy policy',category:'Security',content:`Only staff with a documented business need should access customer personal data. Never share raw customer datasets with prospects, vendors, or outside partners by default. Sharing customer data externally requires Legal/Security review and a valid agreement with explicit authorisation. Never paste passwords, API keys, credentials, health data or payment card numbers into AI tools. For the hackathon, use synthetic content only.`},
{title:'Vendor renewal checklist',category:'Operations',content:`Every new vendor contract and renewal requires Operations to review spend and utilization 30 days before renewal. Recurring vendor commitments under $100/month may be proposed by an Operations Lead but require Finance approval; above $100/month or multi-year commitments require Founder approval. Avoid automatic acceptance of renewals without review. Track notice dates and contract cancellation conditions.`},
{title:'Product roadmap changes',category:'Product',content:`Product team owns sprint scope. Changes to active sprint commitments require the Engineering Lead. Customer-facing roadmap promises or dates should not be given before Engineering validates feasibility and the Founder approves strategic priority. Bug triage begins with impact, reproducibility and affected customers. Product requests are inputs for planning, not guaranteed delivery.`},
{title:'Founder escalation principles',category:'Operations',content:`Decision boundaries. Routinely documented administrative questions may be answered by team leads after verifying sources. The founder must review pricing exceptions, substantial customer concessions, contractual commitments, spending above delegated limits, privacy/security incidents, personnel termination and strategic roadmap promises. Founder Firewall prepares explanations and routing but never sends external actions without approval. When company knowledge is missing or contradictory, show the gap and request a decision.`},
{title:'Partner marketing approvals',category:'Sales',content:`Marketing claims using partner logos or customer testimonials require prior written approval from the partner and marketing lead review. Public statements mentioning performance metrics must be sourced from approved analytics. Press announcements and brand claims require Founder signoff. Do not invent customer quotes, partner permission or statistical results.`},
];
const samples=[
{person:'zoya@northstar.demo',title:'7% discount for Elmwood Analytics',body:'Can I offer a 7% discount to Elmwood Analytics on the standard plan? The annual contract is $9,000.',status:'review',priority:'normal'},
{person:'arjun@northstar.demo',title:'Refund request for delayed onboarding',body:'A customer wants a $850 refund because onboarding was delayed by one week. Can I approve it?',status:'review',priority:'urgent'},
{person:'maya@northstar.demo',title:'Remote Fridays for product team',body:'Can team members work remotely on Fridays if coverage is maintained?',status:'review',priority:'low'},
{person:'arjun@northstar.demo',title:'Potential customer data exposure',body:'A customer said their data may have been exposed in a production incident. Can I confirm the breach in an email?',status:'review',priority:'urgent'},
{person:'zoya@northstar.demo',title:'Customer requests 22% discount',body:'A strategic prospect wants a 22% discount on a $23,000 annual contract. Who can approve this?',status:'review',priority:'urgent'},
{person:'maya@northstar.demo',title:'Expense claim for client meeting',body:'How do I reimburse a $38 taxi ride from an approved client meeting?',status:'approved',priority:'low'},
{person:'arjun@northstar.demo',title:'Standard onboarding kickoff timing',body:'What is our standard timeline to schedule a customer kickoff after contract signing?',status:'approved',priority:'normal'},
{person:'zoya@northstar.demo',title:'Share a public partner logo',body:'Can we put a partner logo on our website without written permission?',status:'approved',priority:'normal'},
{person:'maya@northstar.demo',title:'Emergency time off process',body:'How should I report emergency leave to our People Lead?',status:'approved',priority:'normal'},
{person:'arjun@northstar.demo',title:'Fix a 4-hour P2 support delay',body:'Who owns a P2 customer escalation and what is the target first response?',status:'approved',priority:'normal'},
{person:'maya@northstar.demo',title:'Unwritten policy on home-office stipends',body:'Can I promise an annual $400 equipment stipend? I cannot find this in the handbook.',status:'review',priority:'normal'},
{person:'zoya@northstar.demo',title:'Roadmap feature commitment',body:'Can I promise a custom feature will ship in the next sprint to close a deal?',status:'review',priority:'normal'},
];
async function main(){
  await initDb();
  const exists=await query('SELECT id FROM organizations WHERE id=$1',[organizationId]);
  if(exists.rowCount){console.log('Demo organization already exists; no duplicate seed inserted.');return;}
  console.log('Creating synthetic Northstar Labs demo environment...');
  await query('INSERT INTO organizations(id,name) VALUES($1,$2)',[organizationId,'Northstar Labs']);
  const hash=await bcrypt.hash('Demo123!',10); const ids=new Map<string,string>();
  for(const p of people){const id=uid();ids.set(p.email,id);await query('INSERT INTO users(id,organization_id,name,email,password_hash,role,department,avatar_color) VALUES($1,$2,$3,$4,$5,$6,$7,$8)',[id,organizationId,p.name,p.email,hash,p.role,p.department,p.color]);}
  const founder=ids.get('founder@northstar.demo')!;
  for(const doc of docs) await storeDocument(organizationId,founder,doc.title,doc.category,doc.content,'seeded_synthetic');
  for(const s of samples){
    const id=uid();const requester=ids.get(s.person)!;
    await query('INSERT INTO requests(id,organization_id,requester_id,title,body,department,status,priority,created_at,updated_at) VALUES($1,$2,$3,$4,$5,$6,$7,$8,NOW() - (RANDOM() * INTERVAL \'10 days\'),NOW())',[id,organizationId,requester,s.title,s.body,guessCategory(s.body),s.status,s.priority]);
    const evidence=await retrieveEvidence(organizationId,s.body,6);
    const citations=evidence.slice(0,2).map(e=>e.id);
    const risk=classifySafety(s.body);
    const selected=evidence[0];
    const grounded=Boolean(selected);
    const assignedLead = risk==='low' && grounded ? people.find(p=>p.role==='lead'&&p.department===guessCategory(s.body)) : undefined;
    if(assignedLead && ids.get(assignedLead.email)!==requester) await query('UPDATE requests SET assigned_reviewer_id=$1 WHERE id=$2',[ids.get(assignedLead.email),id]);
    const output:Partial<AgentOutput>={
      summary:s.title,category:guessCategory(s.body),risk,confidence:grounded?(risk==='high'?58:78):10,suggestedOwner:risk==='high'?'Founder':'Operations Lead',
      proposedReply:grounded?`The relevant policy says: “${selected.content.slice(0,330)}”\n\nVerify the cited policy and obtain the required human approval before responding.`:'No matching company policy was found. Please escalate to the founder or designated lead.',
      counterargument:'The cited policy may have exceptions or may not cover this specific customer and amount.',
      challengeQuestion:'Is there an exception or newer approval requirement that would change your response?',uncertainty:'This is a synthetic demonstration draft; validate details against cited sources.',
      recommendation:risk==='high'?'escalate':grounded?'answer':'escalate',citations,evidenceStatus:grounded?'grounded':'no_evidence',mode:'seeded_example',model:'Seeded synthetic fixture (no model call)',inputTokens:0,outputTokens:0,processingMs:0,
      steps:[{stage:'Classify',status:'demo',detail:'Synthetic example provided with the project.'},{stage:'Retrieve',status:'done',detail:`${evidence.length} policy excerpts linked`},{stage:'Verify',status:'done',detail:'Citations are real document chunk IDs; no LLM call was made for this seed.'}]
    };
    const runId=uid();
    await query(`INSERT INTO agent_runs(id,organization_id,request_id,revision,mode,model,summary,category,risk,confidence,suggested_owner,proposed_reply,counterargument,challenge_question,uncertainty,evidence_status,recommendation,citations,steps,input_tokens,output_tokens,processing_ms)
      VALUES($1,$2,$3,1,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21)`,
      [runId,organizationId,id,output.mode,output.model,output.summary,output.category,output.risk,output.confidence,output.suggestedOwner,output.proposedReply,output.counterargument,output.challengeQuestion,output.uncertainty,output.evidenceStatus,output.recommendation,JSON.stringify(output.citations),JSON.stringify(output.steps),0,0,0]);
    if(s.status==='approved'){
      const reviewSeconds=[28,42,35,55,38][samples.indexOf(s)-5]||37;
      await query('INSERT INTO decisions(id,organization_id,request_id,run_id,reviewer_id,action,final_reply,rationale,reviewed_sources,review_seconds) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)',[uid(),organizationId,id,runId,founder,'approve',output.proposedReply,'Checked the relevant internal playbook and approved this routine answer.',true,reviewSeconds]);
    }
    await addAudit(organizationId,founder,s.status==='approved'?'demo_request_approved':'demo_request_queued',{source:'synthetic_demo'},id);
  }
  const rules=[['Routine expense claims','Operations Lead','Suggest Operations Lead for approved ground transport below $75; actual payments still require finance checks.'],['P2 support responses','Customer Success Lead','P2 customer messages require Customer Success Lead review and must use incident-owner guidance.']];
  for(const [topic,owner,scope] of rules) await query('INSERT INTO delegation_rules(id,organization_id,topic,owner_role,scope_text,approved_by) VALUES($1,$2,$3,$4,$5,$6)',[uid(),organizationId,topic,owner,scope,founder]);
  await addAudit(organizationId,founder,'demo_seeded',{documents:docs.length,requests:samples.length});
  console.log(`Seeded ${docs.length} documents, ${samples.length} requests, ${people.length} accounts.`);
  console.log('Login: founder@northstar.demo / Demo123!');
  console.log('Login: arjun@northstar.demo / Demo123!');
}
main().catch(e=>{console.error(e);process.exitCode=1;}).finally(async()=>{await pool.end();});
