'use strict';
// Build expectations from the historic fixtures. Never transform actual V9 results.
const legacy=require('./rebirth/legacy.cjs');
function expected(s){
 const additions={completed:0,starterClaimed:false,queuePaused:false,refillPending:false,queueTiers:{},legendMarks:0,legendActs:[]};
 return {farmGoldCarry:0,...s,...(s.rifts?{rifts:{...additions,...s.rifts}}:{})};
}
module.exports=s=>expected(legacy(s));
module.exports.legend=s=>expected(legacy.legend(s));
