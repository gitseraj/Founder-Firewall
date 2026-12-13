const test = require('node:test');
const assert = require('node:assert/strict');
const {classifySafety,requiresHumanReview,guessCategory,assessEvidence,validateDecision,estimateSavings,sanitizeInput,containsCredential,eligibleForTeamLead,canHumanReview} = require('../policy.js');
test('security override cannot be downgraded by model',()=>assert.equal(classifySafety('Can you share our API key with the vendor?','low'),'high'));
test('refund action requires higher risk review',()=>assert.equal(classifySafety('Approve this refund','low'),'high'));
test('ordinary policy question is low risk',()=>assert.equal(classifySafety('How does hybrid work operate?','low'),'low'));
test('model can increase risk, not decrease it',()=>assert.equal(classifySafety('Where is the office?','high'),'high'));
test('discount gets at least medium risk',()=>assert.equal(classifySafety('May we offer 7% discount?','low'),'medium'));
test('category heuristics are stable',()=>{assert.equal(guessCategory('How do I reimburse travel?'),'Finance');assert.equal(guessCategory('How do I request leave?'),'People');});
test('citation verification drops invented document identifiers',()=>assert.deepEqual(assessEvidence(['real','fake','real'],['real'],'low').citations,['real']));
test('no citations caps confidence at 20',()=>assert.equal(assessEvidence(['fake'],['real'],'low').maxConfidence,20));
test('verified high risk caps confidence at 75',()=>assert.equal(assessEvidence(['real'],['real'],'high').maxConfidence,75));
test('approval needs human review checkbox',()=>assert.match(validateDecision({action:'approve',reviewedSources:false,finalReply:'ok',risk:'low',hasEvidence:true}),/Confirm/));
test('unsupported approval requires an explicit justification',()=>assert.match(validateDecision({action:'approve',reviewedSources:true,finalReply:'ok',rationale:'ok',risk:'low',hasEvidence:false}),/rationale/));
test('approved justified high risk action is allowed',()=>assert.equal(validateDecision({action:'approve',reviewedSources:true,finalReply:'I will review this.',rationale:'Checked the contract and requested escalation.',risk:'high',hasEvidence:true}),null));
test('reject must include a reason',()=>assert.match(validateDecision({action:'reject',rationale:''}),/Explain/));
test('time-saved estimate honestly reports negative results',()=>assert.equal(estimateSavings({reviewed:1,reviewSeconds:500}).estimatedSavedSeconds,-260));
test('time saved calculation is explicitly modeled',()=>assert.equal(estimateSavings({reviewed:3,reviewSeconds:120}).estimatedSavedSeconds,600));
test('null characters are removed',()=>assert.equal(sanitizeInput('one\u0000two'), 'onetwo'));
test('discount above 10 percent is high risk',()=>assert.equal(classifySafety('Can I offer a 22% discount?','low'),'high'));
test('routine policy questions can receive a direct informational answer',()=>assert.equal(requiresHumanReview('What is the remote work policy?'),false));
test('specific consequential actions are directed to human review',()=>assert.equal(requiresHumanReview('Can I offer a 7% discount?'),true));
test('production outage requires high risk oversight',()=>assert.equal(classifySafety('Our production outage affects customers','low'),'high'));
test('detects common pasted Gemini API key shapes',()=>assert.equal(containsCredential('AIza'+'abc123ABC_abc123ABC_abc123'),true));
test('ordinary question mentioning API keys without a real secret is allowed',()=>assert.equal(containsCredential('Where should I store an API key?'),false));

test('only low-risk source-grounded cases may be assigned to a department lead',()=>{
 assert.equal(eligibleForTeamLead('low','grounded'),true);
 assert.equal(eligibleForTeamLead('medium','grounded'),false);
 assert.equal(eligibleForTeamLead('low','no_evidence'),false);
});
test('assigned team lead may approve only their own low-risk grounded case',()=>{
 const lead={id:'lead1',role:'lead'};const req={assigned_reviewer_id:'lead1',requester_id:'employee1'};
 assert.equal(canHumanReview(lead,req,{risk:'low',evidence_status:'grounded'}),true);
 assert.equal(canHumanReview({...lead,id:'lead2'},req,{risk:'low',evidence_status:'grounded'}),false);
 assert.equal(canHumanReview(lead,req,{risk:'high',evidence_status:'grounded'}),false);
 assert.equal(canHumanReview(lead,{...req,requester_id:'lead1'},{risk:'low',evidence_status:'grounded'}),false);
 assert.equal(canHumanReview({id:'employee1',role:'employee'},req,{risk:'low',evidence_status:'grounded'}),false);
});
test('founder retains authority to review escalated and low-risk cases',()=>{
 assert.equal(canHumanReview({id:'founder1',role:'founder'},{assigned_reviewer_id:'lead1',requester_id:'employee1'},{risk:'high',evidence_status:'no_evidence'}),true);
});
