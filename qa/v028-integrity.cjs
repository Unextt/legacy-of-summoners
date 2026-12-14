const assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto');
const {get,GAME}=require('./merge-pwa-fixture.cjs');
const base='872a7e23c5dfb5ff17d52434a9c53e6470a16a52';
const kernel=html=>html.toString().match(/<script>([\s\S]*?)<\/script>/)[1];
const page=fs.readFileSync(GAME,'utf8');
const current=kernel(page);
const version='V0.28 RC1';
const manifest=JSON.parse(fs.readFileSync('manifest.webmanifest','utf8'));
assert.equal(manifest.name,'Наследие призывателей — Новая эра');
assert.equal(manifest.short_name,'Призыватели '+version);
assert.equal(JSON.parse(fs.readFileSync('package.json','utf8')).version,'0.28.0-rc.1');
assert(page.includes('<title>Наследие призывателей — '+version+'</title>'));
assert.equal(JSON.parse(fs.readFileSync('sw.js','utf8').match(/const ENTRIES = (.*);/)[1]).length,895);
assert.equal(fs.readFileSync('sw.js','utf8').match(/const VERSION = "([^"]+)";/)[1],version);
assert.deepEqual(JSON.parse(fs.readFileSync('src/order.json','utf8')).rules,JSON.parse(get(base,'src/order.json').toString()).rules);
assert(kernel(get(base))===current,'Game has changed');
console.log('PASS identical kernel',Buffer.byteLength(current),crypto.createHash('sha256').update(current).digest('hex'));
// Mirror the legacy chat suite's timing guard early, before starting long jobs.
function clock(source){
 const a=source.indexOf('/* Read-only visual clock');
 const b=source.indexOf('function render(){',a);
 assert(a>=0&&b>a);return source.slice(a,b);
}
assert(clock(page)===clock(get(base).toString()),'Read-only visual clock boundary changed');
