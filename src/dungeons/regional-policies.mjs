// rules
// Standard regional expeditions only. Each row describes two ordinary rooms
// and the bound of its normal selected-slot pool. The third, boss room stays
// unchanged. Key-consuming expeditions use their own economy and opt out.
const regionalDungeonPolicies = [
 ['ash',             ['rage','recover',null],   6, 14],
 ['mistDungeon',     ['bark','heavy',null],    15, 22],
 ['ironDungeon',     ['heavy','bark',null],    20, 30],
 ['starDungeon',     ['recover','heavy',null], 40, 50],
 ['sunlandDungeon',  ['bark','rage',null],     55, 65],
 ['glassDungeon',    ['bark','heavy',null],    67, 80],
 ['moonlandDungeon', ['recover','rage',null],  77, 90],
 ['celestialDungeon',['heavy','bark',null],    87,100],
 ['abysslandDungeon',['bark','recover',null], 107,120],
 ['voidlandDungeon', ['heavy','rage',null],   122,135],
 ['eternalDungeon',  ['recover','heavy',null],137,150]
];
export { regionalDungeonPolicies };
