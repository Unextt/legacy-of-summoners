// Flatten the named ESM imports into the original lexical scope for the portal and VM tools.
// Source and bundle are both executed by the differential suite.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {parse} from 'acorn';
import {Game} from '../src/core/game.mjs';
const read=p=>fs.readFileSync('src/'+p,'utf8');
const order=JSON.parse(read('order.json'));
const rules=order.rules.map(name=>{
 const source=read(name+'.mjs');
 const body=source.split('// rules\n')[1]?.split('\nexport {')[0];
 assert(body,name);return body.replace('// @legacy-space',' ');
}).join('\n').replace('\nconst Game = {LivingWorld','\nreturn {LivingWorld');
const kernel=`/* Legacy of Summoners — deterministic, UI-independent game rules. */
const Game = (() => {
${rules}})();
if(typeof module!=='undefined')module.exports=Game;
`;
const adapters=['save/journal','events/runtime'].map(f=>read(f+'.mjs').replace(/^export function /m,'function '));
// Inline the same notices shipped in the package, including for direct and offline launch.
const credits='const GAME_ASSET_CREDITS='+JSON.stringify(fs.readFileSync('ASSET-CREDITS.md','utf8').trim()).replace(/[<>&]/g,c=>'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'))+';';
const ui=[fs.readFileSync('i18n.js','utf8'),credits,...adapters,read('platform/diagnostics.js'),order.ui.map(f=>read(f+'.js')).join('')].join('\n');
const parts={kernel,art:read('render/art.js'),ui};
const html=read('shell.html').replace(/@@([\w./]+)@@/g,(_,p)=>parts[p]??read(p));
for(const code of Object.values(parts))parse(code,{ecmaVersion:2024});
assert.equal(Game.MAX_LEVEL,150);
const output='summoners-v010c-demo.html';
if(process.argv.includes('--check'))assert(fs.readFileSync(output,'utf8')===html,'Stale generated HTML');
else fs.writeFileSync(output,html);
