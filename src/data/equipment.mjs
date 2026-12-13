// rules

const affixes={plain:{name:'Обычный'},fierce:{name:'Яростный',atk:3},sturdy:{name:'Прочный',def:2},vital:{name:'Живучий',hp:15}};
const blankItem=(affix='plain',plus=0)=>({plus,grade:1,broken:false,stones:[],affix});
const equipped=s=>[s.weapon,s.armor,...Object.values(s.extraGear||{})].filter(Boolean);
export { equipped, affixes, blankItem };
