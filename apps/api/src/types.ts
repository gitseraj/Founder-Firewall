import {Request} from 'express';
export interface DemoActor {id:string;organization_id:string;name:string;email:string;role:'founder'|'lead'|'employee';department:string;avatar_color?:string;}
export interface DemoActorRequest extends Request {user?:DemoActor;}
export interface Evidence {id:string;document_id:string;title:string;category?:string;content:string;score:number;}
export interface AgentOutput {
  summary:string;category:string;risk:'low'|'medium'|'high';confidence:number;
  suggestedOwner:string;proposedReply:string;counterargument:string;challengeQuestion:string;
  uncertainty:string;recommendation:'answer'|'escalate'|'ask';citations:string[];
  evidenceStatus:'grounded'|'no_evidence';mode:'gemini_free'|'offline_demo'|'seeded_example';
  model:string;inputTokens:number;outputTokens:number;processingMs:number;
  steps:{stage:string;status:string;detail:string;durationMs?:number}[];
}
