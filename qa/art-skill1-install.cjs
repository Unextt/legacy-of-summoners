'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const map=require('./art-skill1-map.json');
function assets(){const rows=[1,2,3].flatMap(n=>require('./art-skill1-data-'+n+'.json'));assert.equal(rows.length,54);const out={};for(const row of rows){assert(/^SA0[23]-\d{2}$/.test(row.id));assert(!out[row.id]);const bytes=Buffer.from(row.base64,'base64');assert.equal(bytes.toString('base64'),row.base64);assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),row.sha256);assert.equal(bytes.toString('ascii',0,4),'RIFF');assert.equal(bytes.toString('ascii',8,12),'WEBP');out[row.id]=bytes;}assert.deepEqual(Object.keys(out).sort(),[...new Set(Object.values(map))].sort());return out;}
function install(root){const files=assets(),dir=path.join(root,'assets','skill1');fs.mkdirSync(dir,{recursive:true});for(const [id,bytes] of Object.entries(files)){const f=path.join(dir,id+'.webp');if(fs.existsSync(f))assert(fs.readFileSync(f).equals(bytes),'refuse to overwrite nonmatching '+f);else fs.writeFileSync(f,bytes);}return Object.keys(files).length;}
if(require.main===module){const dir=process.argv[2];if(!dir)throw Error('isolated output directory required');console.log(JSON.stringify({verified:install(dir),directory:dir}));}
module.exports={assets,install};
