export type Role='founder'|'lead'|'employee';
export type RequestStatus='triage'|'review'|'approved'|'rejected'|'escalated'|'needs_info';
export type Risk='low'|'medium'|'high';
export type Mode='gemini_free'|'offline_demo'|'seeded_example';
export interface DemoActor {id:string;organization_id:string;name:string;email:string;role:Role;department:string;avatar_color:string;}
export interface FirewallRequest {
 id:string;organization_id:string;requester_id:string;assigned_reviewer_id?:string|null;reviewer_name?:string;title:string;body:string;department:string;status:RequestStatus;priority:'low'|'normal'|'urgent';
 created_at:string;updated_at:string;requester_name:string;requester_email:string;run_id?:string;risk?:Risk;confidence?:number;mode?:Mode;
 evidence_status?:string;suggested_owner?:string;summary?:string;recommendation?:string;final_reply?:string;
}
export interface AgentRun {id:string;request_id:string;revision:number;mode:Mode;model:string;summary:string;category:string;risk:Risk;confidence:number;
 suggested_owner:string;proposed_reply:string;counterargument:string;challenge_question:string;uncertainty:string;evidence_status:string;
 recommendation:string;citations:string[];steps:{stage:string;status:string;detail:string}[];input_tokens:number;output_tokens:number;processing_ms:number;created_at:string;}
export interface Source {id:string;document_id:string;title:string;category:string;content:string;score?:number;}
export interface AnswerSource {id:string;title:string;category:string;excerpt:string;}
export interface KnowledgeAnswer {answer:string;citations:string[];confidence:number;mode:'gemini_free'|'no_evidence';model:string;inputTokens:number;outputTokens:number;processingMs:number;requiresReview:boolean;reviewNote:string|null;sources:AnswerSource[];}
export interface Decision {id:string;action:string;final_reply?:string;rationale:string;review_seconds:number;created_at:string;reviewer_name:string;}
export interface AuditEvent {id:string;kind:string;detail:Record<string,unknown>;created_at:string;actor_name?:string;request_title?:string;}
export interface DocumentRecord {id:string;title:string;category:string;source_type:string;created_at:string;author_name?:string;chunk_count:number;}
export interface Rule {id:string;topic:string;owner_role:string;scope_text:string;approved_by:string;approver_name:string;created_at:string;}
export interface OverviewData {counts:Record<string,number>;total:number;documentCount:number;recent:FirewallRequest[];metrics:{resolved:number;manualBaselineMinutes:number;baselineSeconds:number;actualSeconds:number;estimatedSavedSeconds:number};geminiConfigured:boolean;model:string;syntheticDemo:boolean;}
export interface AnalyticsData {categories:{name:string;count:number}[];statuses:{name:string;count:number}[];risks:{name:string;count:number}[];
 daily:{day:string;count:number}[];modelUse:{mode:Mode;runs:number;input_tokens:number;output_tokens:number;average_ms:number}[];totalRequests:number;totalDocs:number;resolved:number;routing:{delegated:number;founder_pending:number;lead_reviewed:number};
 metrics:{baselineSeconds:number;actualSeconds:number;estimatedSavedSeconds:number;baselineAssumptionMinutes:number;measurement:string};}
