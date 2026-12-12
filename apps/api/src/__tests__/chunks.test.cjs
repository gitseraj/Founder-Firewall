const test=require('node:test');const assert=require('node:assert/strict');
const {tokenize,chunkText,scoreChunk,findEvidence}=require('../chunks.js');
test('splits long content into overlapping bounded chunks',()=>{const p='An employee refund request is handled according to the finance policy. '.repeat(40);const c=chunkText(p);assert.ok(c.length>1);assert.ok(c.every(x=>x.length<=905));});
test('does not invent chunks for empty docs',()=>assert.deepEqual(chunkText('  '),[]));
test('retrieval favors relevant policy',()=>{const c=findEvidence('How do I handle a discount?', [{id:'a',title:'Discount policy',content:'Sales may approve discount below ten percent.'},{id:'b',title:'Leave policy',content:'Remote working time off PTO.'}]);assert.equal(c[0].id,'a');});
test('empty query returns no matches',()=>assert.deepEqual(findEvidence('the and in', [{id:'x',content:'a'}]),[]));
test('deduplicates meaningful query tokens',()=>assert.deepEqual(tokenize('refund refund the policy'),['refund','policy']));
test('unrelated evidence has score zero',()=>assert.equal(scoreChunk('salary payroll','Roadmap and marketing plan','Remote work'),0));
