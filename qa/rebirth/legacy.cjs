// V0.24 introduced exactly these zeroed card counters on older profiles.
const ids='barkheart geode cinderwing mirehex glyph rimefang starweaver dawnblade mirage nightclaw lunaria skyward reaver foresight oathkeeper dusk'.split(' ');
module.exports=s=>({...s,cards:{...Object.fromEntries(ids.map(id=>[id,0])),...s.cards}});
