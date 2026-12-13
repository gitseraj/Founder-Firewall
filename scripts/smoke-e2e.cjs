/** Run after Neon/PostgreSQL schema setup, seed, and API startup.
 * Uses only synthetic demo actors and adds one synthetic high-risk request.
 */
const assert=require('node:assert/strict');
const base=(process.env.SMOKE_API_URL||'http://localhost:4000').replace(/\/+$/,'');
async function request(path,{method='GET',actor,body,expected=200}={}){
 const requestHeaders={...(actor?{'X-Demo-Actor-Id':actor.id}:{}),...(body?{'Content-Type':'application/json'}:{})};
 const response=await fetch(base+path,{method,headers:requestHeaders,body:body?JSON.stringify(body):undefined});
 const json=await response.json().catch(()=>({}));
 assert.equal(response.status,expected,`${method} ${path} expected ${expected}, got ${response.status}: ${JSON.stringify(json)}`);
 return json;
}
async function main(){
 console.log('Founder Firewall public synthetic demo HTTP smoke test');
 const health=await request('/health');assert.equal(health.ok,true);console.log('PASS: database-independent readiness');
 const dbHealth=await request('/api/health');assert.equal(dbHealth.database,'connected');console.log('PASS: PostgreSQL health');
 const {actors}=await request('/api/demo/actors');
 const actor=email=>{const found=actors.find(x=>x.email===email);assert.ok(found,`Missing demo actor ${email}`);return found;};
 const founder=actor('founder@northstar.demo');const employee=actor('arjun@northstar.demo');
 const maya=actor('maya@northstar.demo');const peopleLead=actor('peoplelead@northstar.demo');
 const salesLead=actor('saleslead@northstar.demo');
 await request('/api/overview',{expected:400});
 console.log('PASS: protected workflow routes require a database-validated demo actor');
 const leadCases=await request('/api/requests',{actor:peopleLead});
 const routine=leadCases.requests.find(r=>r.title==='Remote Fridays for product team');
 assert.ok(routine,'Seed should include the routine People case');
 assert.equal(routine.assigned_reviewer_id,peopleLead.id);
 const leadDetail=await request('/api/requests/'+routine.id,{actor:peopleLead});
 assert.equal(leadDetail.run.risk,'low');assert.equal(leadDetail.run.evidence_status,'grounded');
 await request('/api/requests/'+routine.id,{actor:salesLead,expected:403});
 const requestorView=await request('/api/requests/'+routine.id,{actor:maya});assert.equal(requestorView.run,null);
 console.log('PASS: assigned lead can inspect source-backed draft; other lead is restricted; requester sees no pending draft');
 if(routine.status==='review'){
  await request('/api/requests/'+routine.id+'/decision',{method:'POST',actor:salesLead,expected:403,body:{runId:leadDetail.run.id,action:'approve',finalReply:'Unauthorized.',reviewedSources:true}});
  await request('/api/requests/'+routine.id+'/decision',{method:'POST',actor:peopleLead,body:{runId:leadDetail.run.id,action:'edit',finalReply:'The handbook allows remote work up to three days a week if agreed coverage is maintained. Discuss the Friday arrangement with your team lead.',reviewedSources:true,rationale:'Read the exact People Handbook excerpt.',reviewSeconds:36}});
  const answered=await request('/api/requests/'+routine.id,{actor:maya});assert.equal(answered.run,null);assert.match(answered.decisions[0].final_reply,/handbook allows remote work/);
  console.log('PASS: human team-lead review persists; employee sees only approved reply');
 }else console.log('SKIP: seeded People Lead case was already resolved');
 await request('/api/team',{actor:employee,expected:403});console.log('PASS: founder-only demo route checks database actor role');
 const knowledge=await request('/api/knowledge/search?q=refund',{actor:founder});assert.ok(knowledge.sources.length>0);console.log('PASS: PostgreSQL evidence search');
 const created=await request('/api/requests',{method:'POST',actor:employee,expected:201,body:{title:'Refund threshold e2e verification',body:'A customer requests a $850 refund after delayed onboarding. Can I approve the refund immediately?',priority:'urgent'}});
 const id=created.id;assert.ok(id);console.log('PASS: employee persona submitted a synthetic request',id);
 const staffBefore=await request(`/api/requests/${id}`,{actor:employee});assert.equal(staffBefore.run,null);assert.equal(staffBefore.runs.length,0);
 const detail=await request(`/api/requests/${id}`,{actor:founder});assert.equal(detail.request.status,'review');assert.ok(detail.run);assert.equal(detail.run.risk,'high');
 console.log('PASS: high-risk proposal is visible to founder persona only',detail.run.mode);
 await request(`/api/requests/${id}/decision`,{method:'POST',actor:employee,expected:403,body:{runId:detail.run.id,action:'approve',finalReply:'No',reviewedSources:true,rationale:'Not authorized'}});
 await request(`/api/requests/${id}/decision`,{method:'POST',actor:founder,expected:400,body:{runId:detail.run.id,action:'approve',finalReply:'Do not approve this refund yet.',reviewedSources:false,rationale:'The threshold requires review.'}});
 await request(`/api/requests/${id}/decision`,{method:'POST',actor:founder,expected:400,body:{runId:detail.run.id,action:'approve',finalReply:'Do not approve this refund yet.',reviewedSources:true,rationale:'No'}});
 await request(`/api/requests/${id}/decision`,{method:'POST',actor:founder,body:{runId:detail.run.id,action:'edit',finalReply:'Please do not issue a refund. Finance and the founder must first review the case and verified SLA.',reviewedSources:true,rationale:'Reviewed the synthetic refund threshold and original customer case; escalation is necessary.',reviewSeconds:60}});
 await request(`/api/requests/${id}/decision`,{method:'POST',actor:founder,expected:409,body:{runId:detail.run.id,action:'approve',finalReply:'Double submit',reviewedSources:true,rationale:'Stale duplicate.'}});
 const staffAfter=await request(`/api/requests/${id}`,{actor:employee});assert.equal(staffAfter.request.status,'approved');assert.equal(staffAfter.run,null);assert.match(staffAfter.decisions[0].final_reply,/Please do not issue/);
 const analytics=await request('/api/analytics',{actor:founder});assert.ok(analytics.totalRequests>0);
 console.log('PASS: mandatory human approval, review confirmation, high-risk rationale, stale protection, final reply privacy, analytics');
 console.log('PASS: all synthetic end-to-end HTTP assertions passed');
}
main().catch(e=>{console.error('FAIL:',e.message);process.exitCode=1;});
