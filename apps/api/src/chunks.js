/** Deterministic chunking / lexical retrieval; avoids paid embedding APIs. */
const STOP = new Set('the a an and or of to in is are was were for on at from with how what why can should i we you our this that do does could would did they their it be by as my about have has had will into'.split(' '));
function tokenize(input) { return [...new Set(String(input||'').toLowerCase().match(/[a-z0-9]{3,}/g) || [])].filter(t=>!STOP.has(t)); }
function chunkText(input, limit = 900, overlap = 120) {
  const text = String(input || '').replace(/\r/g,'').replace(/[\t ]+/g,' ').replace(/\n{3,}/g,'\n\n').trim();
  if (!text) return [];
  const chunks=[]; let start=0;
  while(start < text.length && chunks.length < 200) {
    let end=Math.min(text.length,start+limit);
    if (end<text.length) {
      const boundary=Math.max(text.lastIndexOf('\n',end),text.lastIndexOf('. ',end));
      if(boundary>start+limit*0.6) end=boundary+1;
    }
    chunks.push(text.slice(start,end).trim());
    if(end>=text.length) break;
    start=Math.max(start+1,end-overlap);
  }
  return chunks.filter(Boolean);
}
function scoreChunk(query, content, title='') {
  const terms=tokenize(query); if(!terms.length)return 0;
  const body=String(content||'').toLowerCase(), head=String(title||'').toLowerCase();
  const found=terms.filter(t=>body.includes(t)||head.includes(t));
  const coverage=found.length/terms.length;
  if(coverage<0.14) return 0;
  const heading=terms.filter(t=>head.includes(t)).length;
  const repeated=found.filter(t=>body.includes(t)).length;
  return Math.round((coverage*70 + heading*12 + repeated*2)*100)/100;
}
function findEvidence(question, chunks, limit=6) {
  return (chunks||[]).map(c=>({...c,score:scoreChunk(question,c.content,c.title)})).filter(c=>c.score>10).sort((a,b)=>b.score-a.score).slice(0,limit);
}
module.exports={tokenize,chunkText,scoreChunk,findEvidence};
