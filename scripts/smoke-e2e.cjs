/** Run against local PostgreSQL+Express after npm install, db:init, db:seed, npm run dev.
 * This script uses only synthetic demo accounts and data. It creates one new high-risk request per run.
 * Example: npm run smoke
 */
const assert=require('node:assert/strict');
const base=process.env.SMOKE_API_URL||'http://localhost:4000';
const password='Demo123!';
async function request(path,{method='GET',token,body,expected=200}={}){
 const r=await fetch(base+path,{method,headers:{...(token?{Authorization:`Bearer ${token}`}:{}) ,...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined});
 const json=await r.json().catch(()=>({}));
 assert.equal(r.status,expected,`${method} ${path} expected ${expected}, got ${r.status}: ${JSON.stringify(json)}`);
 return json;
}
async function main(){
 console.log('Founder Firewall synthetic end-to-end HTTP smoke test');
 const health=await request('/api/health');assert.equal(health.database,'connected');console.log('PASS: health + PostgreSQL');
 const founder=(await request('/api/auth/login',{method:'POST',body:{email:'founder@northstar.demo',password}})).token;
 const employee=(await request('/api/auth/login',{method:'POST',body:{email:'arjun@northstar.demo',password}})).token;
 assert.ok(founder&&employee);console.log('PASS: separate founder and employee sessions');
 const maya=(await request('/api/auth/login',{method:'POST',body:{email:'maya@northstar.demo',password}})).token;
 const peopleLead=(await request('/api/auth/login',{method:'POST',body:{email:'peoplelead@northstar.demo',password}})).token;
 const salesLead=(await request('/api/auth/login',{method:'POST',body:{email:'saleslead@northstar.demo',password}})).token;
 const leadMe=await request('/api/me',{token:peopleLead});
 const leadCases=await request('/api/requests',{token:peopleLead});
 const routine=leadCases.requests.find(r=>r.title==='Remote Fridays for product team');
 assert.ok(routine,'Seed should include an assigned routine People case');
 assert.equal(routine.assigned_reviewer_id,leadMe.user.id);
 const leadDetail=await request('/api/requests/'+routine.id,{token:peopleLead});
 assert.equal(leadDetail.run.risk,'low');assert.equal(leadDetail.run.evidence_status,'grounded');
 await request('/api/requests/'+routine.id,{token:salesLead,expected:403});
 const requestorView=await request('/api/requests/'+routine.id,{token:maya});assert.equal(requestorView.run,null);
 console.log('PASS: low-risk grounded seed routes to matching People Lead; unrelated lead and requester cannot access pending draft');
 if(routine.status==='review'){
  await request('/api/requests/'+routine.id+'/decision',{method:'POST',token:salesLead,expected:403,body:{runId:leadDetail.run.id,action:'approve',finalReply:'Unauthorized.',reviewedSources:true}});
  await request('/api/requests/'+routine.id+'/decision',{method:'POST',token:peopleLead,body:{runId:leadDetail.run.id,action:'edit',finalReply:'The handbook allows remote work up to three days a week if agreed coverage is maintained. Discuss the Friday arrangement with your team lead.',reviewedSources:true,rationale:'Read the exact People Handbook excerpt.',reviewSeconds:36}});
  const answered=await request('/api/requests/'+routine.id,{token:maya});assert.equal(answered.run,null);assert.match(answered.decisions[0].final_reply,/handbook allows remote work/);
  console.log('PASS: assigned human lead edited and released a source-reviewed answer; requester sees only the final reply');
 } else console.log('SKIP: seeded lead review case already resolved in an earlier smoke run');
 await request('/api/team',{token:employee,expected:403});console.log('PASS: protected founder-only route');
 const knowledge=await request('/api/knowledge/search?q=refund',{token:founder});assert.ok(knowledge.sources.length>0);console.log('PASS: PostgreSQL searchable sources');
 const created=await request('/api/requests',{method:'POST',token:employee,expected:201,body:{title:'Refund threshold e2e verification',body:'A customer requests a $850 refund after delayed onboarding. Can I approve the refund immediately?',priority:'urgent'}});
 const id=created.id;assert.ok(id);console.log('PASS: employee submitted synthetic request',id);
 const staffBefore=await request(`/api/requests/${id}`,{token:employee});assert.equal(staffBefore.run,null);assert.equal(staffBefore.runs.length,0);console.log('PASS: employee cannot view unapproved AI draft');
 const detail=await request(`/api/requests/${id}`,{token:founder});assert.equal(detail.request.status,'review');assert.ok(detail.run);assert.equal(detail.run.risk,'high');console.log('PASS: founder can see risk-protected decision brief',detail.run.mode);
 await request(`/api/requests/${id}/decision`,{method:'POST',token:employee,expected:403,body:{runId:detail.run.id,action:'approve',finalReply:'No',reviewedSources:true,rationale:'Unauthorized demo action'}});console.log('PASS: employee cannot approve');
 await request(`/api/requests/${id}/decision`,{method:'POST',token:founder,expected:400,body:{runId:detail.run.id,action:'approve',finalReply:'Do not approve this refund yet.',reviewedSources:false,rationale:'The refund threshold requires founder approval.'}});console.log('PASS: missing evidence-review confirmation rejected');
 await request(`/api/requests/${id}/decision`,{method:'POST',token:founder,expected:400,body:{runId:detail.run.id,action:'approve',finalReply:'Do not approve this refund yet.',reviewedSources:true,rationale:'No'}});console.log('PASS: insufficient high-risk rationale rejected');
 await request(`/api/requests/${id}/decision`,{method:'POST',token:founder,body:{runId:detail.run.id,action:'edit',finalReply:'Please do not issue a refund. Finance and the founder must first review the case and verified SLA.',reviewedSources:true,rationale:'Reviewed the synthetic refund threshold and original customer case; escalation is necessary.',reviewSeconds:60}});console.log('PASS: founder edit and approval');
 await request(`/api/requests/${id}/decision`,{method:'POST',token:founder,expected:409,body:{runId:detail.run.id,action:'approve',finalReply:'Double submit',reviewedSources:true,rationale:'This should be blocked as a stale duplicate.'}});console.log('PASS: duplicate/stale approval blocked');
 const staffAfter=await request(`/api/requests/${id}`,{token:employee});assert.equal(staffAfter.request.status,'approved');assert.equal(staffAfter.run,null);assert.match(staffAfter.decisions[0].final_reply,/Please do not issue/);console.log('PASS: employee sees human-edited answer, not agent draft');
 const analytics=await request('/api/analytics',{token:founder});assert.ok(analytics.totalRequests>0);console.log('PASS: audit and analytics reachable');
 console.log('PASS: all synthetic end-to-end HTTP assertions passed');
}
main().catch(e=>{console.error('FAIL:',e.message);process.exitCode=1;});
