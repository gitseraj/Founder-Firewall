/** Dependency-free-by-repository syntax check; requires global TypeScript and PostCSS if available. */
const fs=require('fs'),path=require('path'),cp=require('child_process');
const root=path.resolve(__dirname,'..');
const globalRoot=cp.execFileSync('npm',['root','-g'],{encoding:'utf8'}).trim();
let ts,postcss;
try{ts=require(path.join(globalRoot,'typescript'));}catch{console.error('Install TypeScript globally or with npm install to run static verification.');process.exit(2);}
try{postcss=require(path.join(globalRoot,'postcss'));}catch{postcss=null;}
const files=[];
function walk(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){if(['node_modules','dist','.git'].includes(e.name))continue;const p=path.join(dir,e.name);if(e.isDirectory())walk(p);else files.push(p);}}
walk(root);
let checked=0,failed=0;
for(const p of files){const relative=path.relative(root,p),extension=path.extname(p).toLowerCase();try{
 if(['.ts','.tsx'].includes(extension)){const kind=extension==='.tsx'?ts.ScriptKind.TSX:ts.ScriptKind.TS;const sf=ts.createSourceFile(relative,fs.readFileSync(p,'utf8'),ts.ScriptTarget.Latest,true,kind);checked++;if(sf.parseDiagnostics.length){for(const diag of sf.parseDiagnostics){const pos=sf.getLineAndCharacterOfPosition(diag.start||0);console.error(`${relative}:${pos.line+1}:${pos.character+1} ${ts.flattenDiagnosticMessageText(diag.messageText,' ')}`);failed++;}}}
 else if(['.js','.cjs'].includes(extension)){new Function(fs.readFileSync(p,'utf8'));checked++;}
 else if(extension==='.json'){JSON.parse(fs.readFileSync(p,'utf8'));checked++;}
 else if(extension==='.css'&&postcss){postcss.parse(fs.readFileSync(p,'utf8'),{from:p});checked++;}
}catch(e){console.error(relative+': '+e.message);failed++;}}
for(const secret of ['GEMINI_API_KEY=AIza','GEMINI_API_KEY=sk-']){
 for(const p of files.filter(f=>f.endsWith('.env.example'))){if(fs.readFileSync(p,'utf8').includes(secret)){console.error('Possible embedded real secret: '+p);failed++;}}
}
console.log(`Checked ${checked} source/config files; ${failed} parse errors. ${postcss?'CSS parsed.':'CSS parser not available; skipped CSS.'}`);
process.exit(failed?1:0);
