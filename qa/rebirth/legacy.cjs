// Historical expectations for intentional additive save migrations. Never normalize actual output.
const ids='barkheart geode cinderwing mirehex glyph rimefang starweaver dawnblade mirage nightclaw lunaria skyward reaver foresight oathkeeper dusk'.split(' ');
const specs='chaos oracle pyro frostseer bloodsage guardian ravager assassin templar ranger beast spirit dragonmaster wardenpet soulbinder'.split(' ');
const keys=specs.flatMap(spec=>[1,2,3].map(n=>'legend_'+spec+'_'+n));
function legend(s){
 return {...s,aura:s.aura??{version:1,owned:[],worn:null,arenaWorn:null,chests:0,pity:0,dust:0},legendTalents:s.legendTalents??{},
  skill:{...Object.fromEntries(keys.map(k=>[k,0])),...s.skill},
  skillCards:{...Object.fromEntries(keys.map(k=>[k,[0,0,0,0,0]])),...s.skillCards}};
}
module.exports=s=>legend({...s,cards:{...Object.fromEntries(ids.map(id=>[id,0])),...s.cards}});
module.exports.legend=legend;
