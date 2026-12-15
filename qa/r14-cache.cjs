'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const digest = value => createHash('sha256').update(value).digest('hex');
const rebuild = process.argv.includes('--write');
const file = 'sw.js';
const source = fs.readFileSync(file, 'utf8');
const manifestLine = /const ENTRIES = (\[[^\n]+\]);/;
const cacheLine = /const CACHE = PREFIX\+VERSION\+'-([0-9a-f]{16})';/;
const version = source.match(/const VERSION = "([^"]+)";/)[1];
const old = JSON.parse(source.match(manifestLine)[1]);
const assetDirs = ['assets/pulse/', 'assets/echoes/', 'assets/boss-cards/', 'assets/ui12/', 'assets/hero-levels/', 'assets/world-map/', 'assets/legend/', 'assets/fate/hero/', 'assets/fate/companions/', 'assets/equipment/loot32/', 'assets/auras/'];
const files = old.map(a => a.path).filter(p => !assetDirs.some(d => p.startsWith(d)));
for (const assets of assetDirs) if (fs.existsSync(assets)) {
  for (const p of fs.readdirSync(assets, { recursive: true, withFileTypes: true })) {
    if(p.isFile() && (assets==='assets/auras/'?p.name.endsWith('.png')||p.name==='manifest.json':p.name.endsWith(assets==='assets/pulse/'?'.wav':'.webp'))) files.push(path.join(p.parentPath || p.path, p.name));
  }
}
const approvedMap='assets/world-map/world-continent.webp';
assert(files.includes(approvedMap),'MAP.5: upload approved world-continent.webp to assets/world-map/');
assert.equal(digest(fs.readFileSync(approvedMap)),'d4549cb474f9af842dbc637798199c75975ab5754a3587a9add3bffad8d73895','MAP.5: approved map bytes must match');
// LEGEND.5: approved user artwork must be present in every release package.
const legendApproved = [{"path":"assets/legend/atlas-1.webp","sha256":"27ee55db0fb1ca6d8812142b2c0fc80fe5988dc4d542dcfe428cad4e4ffff035","bytes":232918},{"path":"assets/legend/atlas-2.webp","sha256":"1b13a703567659bf0824cbf4e7a9b0945c24ab0bf4a3b4a885acf982ae5f9ea5","bytes":228092},{"path":"assets/legend/atlas-3.webp","sha256":"4958f848c11919c45b4a3383485ccaa53cb39dc091316dd4e4dfed0889fc7f03","bytes":254614}];
for(const entry of legendApproved){assert(files.includes(entry.path),'Missing approved atlas '+entry.path);const data=fs.readFileSync(entry.path);assert.equal(data.length,entry.bytes,entry.path);assert.equal(digest(data),entry.sha256,entry.path);}
assert.equal(new Set(files).size, files.length);
const rows = files.sort().map(p => {
  const data = fs.readFileSync(p);
  return { path:p, sha256:digest(data), bytes:data.length };
});
const serialized = JSON.stringify(rows), suffix = digest(serialized).slice(0, 16);
assert(fs.readFileSync('index.html', 'utf8').includes(version));
assert(fs.readFileSync('pwa.js', 'utf8').includes(`BUILD = '${version}'`));
if (rebuild) {
  fs.writeFileSync(file, source.replace(manifestLine, `const ENTRIES = ${serialized};`).replace(cacheLine, `const CACHE = PREFIX+VERSION+'-${suffix}';`));
} else {
  assert.deepEqual(rows, old);
  assert.equal(source.match(cacheLine)[1], suffix);
}
console.log(JSON.stringify({version,files:rows.length,bytes:rows.reduce((n,x)=>n+x.bytes,0),suffix}));
