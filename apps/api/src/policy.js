/** Pure, deterministic safety policy. AI is never authorized to bypass this. */
const VALID_CATEGORIES = ['Operations', 'Sales', 'Customer Success', 'Finance', 'People', 'Security', 'Product', 'General'];
const HIGH_RISK = /\b(refund|chargeback|payment|bank|salary|payroll|fire|terminate|layoff|contract|legal|lawsuit|security incident|data breach|personal data|customer data|gdpr|credentials|api key|password|delete|revoke access|pricing override|invoice|wire transfer|p1 incident|widespread outage|production outage)\b/i;
const MEDIUM_RISK = /\b(discount|credit|reimburse|expense|vendor|renewal|deadline|escalat|roadmap|production|incident|onboard|delay|leave request)\b/i;
const SENSITIVE = /\b(password|api key|secret|token|credential|private key|bank account|card number|ssn|aadhaar)\b/i;
const DIRECT_ACTION_INTENT = /\b(?:can|may|should)\s+(?:i|we)\s+(?:approve|authorize|authorise|send|share|offer|refund|delete|grant|revoke|purchase|commit|waive|promise|sign|terminate|transfer|give|provide|access)\b|\b(?:need approval|requires approval|request approval)\b/i;
const CATEGORY_KEYWORDS = [
  ['Security', /security|breach|password|access|token|credential|data|incident|privacy/i],
  ['Finance', /payment|invoice|refund|reimburs|expense|salary|vendor|billing|renewal/i],
  ['Sales', /discount|pricing|proposal|quote|deal|contract|pipeline/i],
  ['Customer Success', /customer|client|onboard|support|sla|refund|escalat/i],
  ['People', /leave|holiday|remote|hiring|payroll|employee|recruit/i],
  ['Product', /roadmap|feature|release|production|bug|sprint/i],
  ['Operations', /process|travel|approval|office|purchase|equipment/i],
];
function classifySafety(question, proposedRisk = 'low') {
  const input = String(question || '');
  const discountPct = /discount/i.test(input) && /(?:([0-9]{1,2}(?:\.[0-9]+)?)\s*%)/.test(input) ? Number(input.match(/([0-9]{1,2}(?:\.[0-9]+)?)\s*%/)?.[1]||0) : 0;
  const base = HIGH_RISK.test(input) || discountPct>10 ? 'high' : MEDIUM_RISK.test(input) ? 'medium' : 'low';
  const order = {low:0, medium:1, high:2};
  return order[proposedRisk] > order[base] ? proposedRisk : base;
}
function requiresHumanReview(question) {
  const input = String(question || '');
  return classifySafety(input) === 'high' || DIRECT_ACTION_INTENT.test(input);
}
function containsCredential(input) {
  return /(?:AIza[0-9A-Za-z_-]{20,}|sk-[A-Za-z0-9_-]{20,}|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|ghp_[A-Za-z0-9]{30,}|xox[baprs]-[A-Za-z0-9-]{15,})/.test(String(input||''));
}
function guessCategory(question) {
  const text = String(question || '');
  return (CATEGORY_KEYWORDS.find(([,re]) => re.test(text)) || ['General'])[0];
}
function sanitizeInput(text, max = 12000) {
  return String(text || '').replace(/\u0000/g, '').replace(/\r\n/g, '\n').trim().slice(0, max);
}
function assessEvidence(citations, sourceIds, risk) {
  const allowed = new Set(sourceIds || []);
  const clean = [...new Set((Array.isArray(citations) ? citations : []).filter(x => typeof x === 'string' && allowed.has(x)))];
  const covered = clean.length > 0;
  return { citations: clean, evidenceStatus: covered ? 'grounded' : 'no_evidence',
    maxConfidence: covered ? (risk === 'high' ? 75 : 90) : 20 };
}
function validateDecision({action, reviewedSources, rationale, finalReply, risk, hasEvidence}) {
  const allowed = ['approve', 'edit', 'reject', 'escalate', 'needs_info'];
  if (!allowed.includes(action)) return 'Unknown decision action';
  if (['approve','edit'].includes(action)) {
    if (!reviewedSources) return 'Confirm that you reviewed the cited evidence and counterargument';
    if (!String(finalReply || '').trim()) return 'A nonempty final reply is required';
    if ((risk === 'high' || !hasEvidence) && String(rationale || '').trim().length < 12) {
      return 'High-risk or unsupported decisions require a rationale of at least 12 characters';
    }
  }
  if (['reject','escalate','needs_info'].includes(action) && !String(rationale || '').trim()) {
    return 'Explain your reason to maintain an auditable decision trail';
  }
  return null;
}
/** Human routing is a role-scoped decision, never a permission invented by an LLM. */
function eligibleForTeamLead(risk, evidenceStatus) {
  return risk === 'low' && evidenceStatus === 'grounded';
}
function canHumanReview(user, req, run) {
  if (user?.role === 'founder') return true;
  return user?.role === 'lead' &&
    req?.assigned_reviewer_id === user?.id &&
    req?.requester_id !== user?.id &&
    eligibleForTeamLead(run?.risk, run?.evidence_status);
}
function estimateSavings({baselineMinutes = 4, reviewed = 0, reviewSeconds = 0}) {
  const baselineSeconds = Math.max(0, Number(baselineMinutes)) * 60 * Math.max(0, reviewed);
  const actualSeconds = Math.max(0, reviewSeconds);
  return { baselineSeconds, actualSeconds, estimatedSavedSeconds: baselineSeconds - actualSeconds };
}
module.exports = {VALID_CATEGORIES, HIGH_RISK, SENSITIVE, classifySafety, requiresHumanReview, guessCategory, sanitizeInput, containsCredential, assessEvidence, validateDecision, eligibleForTeamLead, canHumanReview, estimateSavings};
