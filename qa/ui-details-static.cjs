'use strict';
const fs=require('node:fs'),cp=require('node:child_process'),a=require('node:assert/strict');
const path='summoners-v010c-demo.html',next=fs.readFileSync(path,'utf8'),old=cp.execFileSync('git',['show','1c6c8570cd7dd5029404d9d214b8b96ab4f0ea57:'+path],{encoding:'utf8',maxBuffer:8*1024*1024});
const scripts=s=>[...s.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);a.equal(scripts(old)[0],scripts(next)[0]);for(const x of scripts(next))new Function(x);
const tags=[...next.matchAll(/<details\b[^>]*>/g)].map(m=>m[0]);a.equal(tags.length,17);a(tags.every(x=>/(data-ui-detail|data-mastery-item|data-echo-details|data-city-detail)=/.test(x)));
console.log('PASS 17 disclosure templates keyed; game core unchanged');
