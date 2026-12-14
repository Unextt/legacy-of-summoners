const assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto');
const {get,GAME}=require('./merge-pwa-fixture.cjs');
const base='872a7e23c5dfb5ff17d52434a9c53e6470a16a52';
const kernel=html=>html.toString().match(/<script>([\s\S]*?)<\/script>/)[1];
const current=kernel(fs.readFileSync(GAME));
assert(kernel(get(base))===current,'Game has changed');
console.log('PASS identical kernel',Buffer.byteLength(current),crypto.createHash('sha256').update(current).digest('hex'));
