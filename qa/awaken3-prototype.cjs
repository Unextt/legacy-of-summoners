'use strict';
const {buildAwaken2}=require('./awaken2-prototype.cjs');
function buildAwaken3(html,opts={}){
 let h=buildAwaken2(html,opts);const patch=(a,b)=>{if(h.split(a).length!==2)throw Error('anchor: '+a);h=h.replace(a,()=>b);};
 // Pending roll must be resolved before changing enchantment or disposing of an item.
 patch("s.items[id]?.favorite!==true;}","s.items[id]?.favorite!==true&&!s.items[id]?.awaken?.pending;}");
 patch("||g.dropOnly||gearModel(to)==='twig'","||a.awaken?.pending||b.awaken?.pending||g.dropOnly||gearModel(to)==='twig'");
 patch("||a.broken||a.plus>=20","||a.broken||a.awaken?.pending||a.plus>=20");
 return h;
}
module.exports={buildAwaken3};
