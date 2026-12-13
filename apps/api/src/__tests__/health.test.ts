import assert from 'node:assert/strict';
import {after,before,test} from 'node:test';
import type {Express} from 'express';

let app:Express;
let server:ReturnType<Express['listen']>|undefined;
let base='';

before(async()=>{
 process.env.DEMO_MODE='true';
 app=(await import('../server')).app;
 server=app.listen(0,'127.0.0.1');
 await new Promise<void>(resolve=>server.once('listening',resolve));
 const address=server.address();
 if(!address||typeof address==='string')throw new Error('Test server did not bind to a TCP port.');
 base=`http://127.0.0.1:${address.port}`;
});

after(async()=>{
 if(server)await new Promise<void>((resolve,reject)=>server.close(error=>error?reject(error):resolve()));
});

test('GET /health is independent of database availability',async()=>{
 const response=await fetch(`${base}/health`);
 assert.equal(response.status,200);
 assert.deepEqual(await response.json(),{ok:true});
});

test('protected workflow routes require a validated demo actor header',async()=>{
 const response=await fetch(`${base}/api/overview`);
 assert.equal(response.status,400);
 assert.match((await response.json()).error,/Choose a demo actor/);
});

test('knowledge answering is also restricted to a validated demo actor',async()=>{
 const response=await fetch(`${base}/api/knowledge/answer`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question:'What is our policy?'})});
 assert.equal(response.status,400);
 assert.match((await response.json()).error,/Choose a demo actor/);
});
