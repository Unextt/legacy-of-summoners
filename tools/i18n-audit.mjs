// Reports remaining Cyrillic literals without translating comments, IDs or changing game rules.
import fs from 'node:fs';
import path from 'node:path';
import {parse} from 'acorn';
const root='src', rows=[];
function walk(dir){
 for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
  const file=path.join(dir,entry.name);
  if(entry.isDirectory()){walk(file);continue;}
  if(!/\.[cm]?js$/.test(file))continue;
  const input=fs.readFileSync(file,'utf8');
  const ast=parse(input,{ecmaVersion:2024,sourceType:entry.name.endsWith('.mjs')?'module':'script',locations:true});
  const found=[];
  function visit(node){
   if(!node||typeof node!=='object')return;
   const val=node.type==='Literal'?node.value:node.type==='TemplateElement'?node.value.cooked:null;
   if(typeof val==='string'&&/[\u0400-\u04ff]/u.test(val))found.push({line:node.loc.start.line,text:val.slice(0,120)});
   for(const [key,value] of Object.entries(node))if(!['loc','start','end'].includes(key)){
    if(Array.isArray(value))value.forEach(visit);else if(value?.type)visit(value);
   }
  }
  visit(ast);if(found.length)rows.push({file:file.replaceAll('\\','/'),count:found.length,examples:found.slice(0,3)});
 }
}
walk(root);
rows.sort((a,b)=>b.count-a.count||a.file.localeCompare(b.file));
const total=rows.reduce((sum,row)=>sum+row.count,0);
console.log(JSON.stringify({remainingCyrillicLiterals:total,files:rows.length,rows},null,2));
if(process.argv.includes('--strict')&&total)process.exitCode=1;
