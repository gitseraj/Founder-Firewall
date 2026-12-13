import assert from 'node:assert/strict';
import {test} from 'node:test';
import type {Evidence} from '../types';
import {AiUnavailableError,answerKnowledgeQuestion,type KnowledgeAnswerGenerator} from '../knowledge-answer';

const sources:Evidence[]=[{id:'source-1',document_id:'document-1',title:'Remote work policy',category:'People',content:'Teams may work remotely on Fridays when customer coverage is maintained.',score:8}];

test('returns a direct answer only with verified database citations',async()=>{
 const generator:KnowledgeAnswerGenerator=async()=>({answer:'Remote work is permitted on Fridays when coverage is maintained.',citations:['source-1','invented-source'],confidence:98,inputTokens:210,outputTokens:24});
 const result=await answerKnowledgeQuestion('What is the Friday remote work policy?',sources,generator);
 assert.equal(result.mode,'gemini_free');
 assert.deepEqual(result.citations,['source-1']);
 assert.equal(result.confidence,90);
 assert.match(result.answer,/coverage is maintained/);
});

test('does not present an uncited model response as a company answer',async()=>{
 const generator:KnowledgeAnswerGenerator=async()=>({answer:'Everyone can work remotely whenever they want.',citations:['invented-source'],confidence:100,inputTokens:210,outputTokens:24});
 const result=await answerKnowledgeQuestion('What is the Friday remote work policy?',sources,generator);
 assert.equal(result.mode,'no_evidence');
 assert.deepEqual(result.citations,[]);
 assert.equal(result.confidence,0);
 assert.match(result.answer,/could not verify/);
});

test('does not call Gemini when retrieval finds no supporting sources',async()=>{
 let called=false;
 const generator:KnowledgeAnswerGenerator=async()=>{called=true;throw new Error('Unexpected model call');};
 const result=await answerKnowledgeQuestion('What is the policy?',[],generator);
 assert.equal(called,false);
 assert.equal(result.mode,'no_evidence');
 assert.deepEqual(result.citations,[]);
});

test('surfaces provider failures instead of returning an offline pseudo-answer',async()=>{
 const generator:KnowledgeAnswerGenerator=async()=>{throw new Error('Gemini HTTP 429');};
 await assert.rejects(answerKnowledgeQuestion('What is the policy?',sources,generator),(error:unknown)=>{
  assert.ok(error instanceof AiUnavailableError);
  assert.equal(error.status,503);
  return true;
 });
});
