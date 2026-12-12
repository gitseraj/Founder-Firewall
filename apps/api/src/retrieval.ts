import {query} from './db';
import {Evidence} from './types';
const {chunkText,findEvidence} = require('./chunks.js');
export {chunkText};
export async function retrieveEvidence(orgId:string, question:string, limit=6):Promise<Evidence[]>{
  // Deterministic lexical RAG + PostgreSQL FTS: no external vector DB or paid embeddings.
  const result=await query<{id:string;document_id:string;title:string;category:string;content:string;rank:number}>(
    `SELECT c.id,c.document_id,d.title,d.category,c.content,
       ts_rank_cd(c.search_vector,plainto_tsquery('english',$2)) AS rank
     FROM knowledge_chunks c JOIN documents d ON d.id=c.document_id
     WHERE c.organization_id=$1 AND d.organization_id=$1
     ORDER BY rank DESC LIMIT 160`,[orgId,question.slice(0,350)]);
  const rescored=findEvidence(question,result.rows,limit) as Evidence[];
  return rescored;
}
export async function storeDocument(orgId:string, authorId:string, title:string, category:string, rawText:string, sourceType:string){
  const content=rawText.replace(/\u0000/g,'').trim().slice(0,160000);
  const segments=chunkText(content,900,120);
  if(!segments.length) throw new Error('Document contains no extractable text.');
  if(segments.length>200) throw new Error('Document exceeds maximum indexed length.');
  const {transaction,uid,addAudit}=await import('./db');
  return transaction(async client=>{
    const documentId=uid();
    await client.query('INSERT INTO documents(id,organization_id,title,category,source_type,created_by) VALUES($1,$2,$3,$4,$5,$6)',[documentId,orgId,title,category,sourceType,authorId]);
    for(let i=0;i<segments.length;i++) await client.query('INSERT INTO knowledge_chunks(id,organization_id,document_id,chunk_number,content) VALUES($1,$2,$3,$4,$5)',[uid(),orgId,documentId,i,segments[i]]);
    await addAudit(orgId,authorId,'knowledge_added',{title,category,chunks:segments.length},null,client);
    return {id:documentId,title,category,chunk_count:segments.length};
  });
}
