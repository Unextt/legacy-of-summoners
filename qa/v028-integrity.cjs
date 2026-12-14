const assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto');
const {get,GAME}=require('./merge-pwa-fixture.cjs');
const base='872a7e23c5dfb5ff17d52434a9c53e6470a16a52';
const kernel=html=>html.toString().match(/<script>([\s\S]*?)<\/script>/)[1];
const snapshot='904c1110d9e531301195b8d48338506151e81a2a';
const livePage=fs.readFileSync(GAME,'utf8');
const page=get(snapshot).toString();
const current=kernel(page);
const version='V0.28 RC1';
const manifest=JSON.parse(get(snapshot,'manifest.webmanifest').toString());
assert.equal(manifest.name,'Наследие призывателей — Новая эра');
assert.equal(manifest.short_name,'Призыватели '+version);
assert.equal(JSON.parse(get(snapshot,'package.json').toString()).version,'0.28.0-rc.1');
assert(page.includes('<title>Наследие призывателей — '+version+'</title>'));
assert.equal(JSON.parse(get(snapshot,'sw.js').toString().match(/const ENTRIES = (.*);/)[1]).length,895);
assert.equal(get(snapshot,'sw.js').toString().match(/const VERSION = "([^"]+)";/)[1],version);
assert.deepEqual(JSON.parse(get(snapshot,'src/order.json').toString()).rules,JSON.parse(get(base,'src/order.json').toString()).rules);
assert(kernel(get(base))===current,'Game has changed');
console.log('PASS identical kernel',Buffer.byteLength(current),crypto.createHash('sha256').update(current).digest('hex'));
// Mirror the legacy chat suite's timing guard early, before starting long jobs.
function clock(source){
 const a=source.indexOf('/* Read-only visual clock');
 const b=source.indexOf('function render(){',a);
 assert(a>=0&&b>a);return source.slice(a,b);
}
assert(clock(page)===clock(get(base).toString()),'Read-only visual clock boundary changed in V0.28');
assert(clock(livePage)===clock(page),'Read-only visual clock boundary changed in V0.29');
