'use strict';
const fs=require('node:fs'),{execFileSync}=require('node:child_process');
const html=execFileSync('git',['show','70a3a787d637d366fff8643c54c4b498dafc7301:summoners-v010c-demo.html'],{encoding:'utf8',maxBuffer:8*1024*1024});
const mod={exports:{}};new Function('module',html.match(/<script>([\s\S]*?)<\/script>/)[1])(mod);
const W=mod.exports.LivingWorld,t=1700000100000,w=W.advance(W.advance(W.blank('Тест','shadow'),t),t+W.SLOT*96);
fs.mkdirSync('qa-output',{recursive:true});fs.writeFileSync('qa-output/world-v1-fixture.json',JSON.stringify({world:w,players:W.players(w),next:W.advance(w,(w.cursor+1)*W.SLOT)}));
