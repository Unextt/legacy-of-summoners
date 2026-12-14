// Pure selection logic, shared by local and hosted QA.
function plan(level,files){
 if(!['FAST','TARGETED','FULL'].includes(level))throw Error('Unknown QA level');
 const changed=re=>files.some(p=>re.test(p));
 const full=level==='FULL',target=level==='TARGETED';
 const infra=changed(/^(tools\/|package(-lock)?\.json|\.github\/|qa\/(merge-pwa-fixture|rebirth\/lab)|src\/order)/);
 const rules=changed(/^src\/(?!order\.json$|styles\/|ui\/|shell\.html|render\/|platform\/)/);
 const ui=changed(/^src\/(ui|styles|render|platform)\/|^src\/shell\.html|^world-fx|^assets\/|^r10e-assets/);
 const generatedOnly=changed(/^summoners-v010c-demo\.html$/)&&!ui&&!rules;
 const broad=infra||rules||generatedOnly;
 const unknown=files.some(p=>! /^(docs\/|ROADMAP_|AGENTS\.md|qa\/|tools\/|src\/|package|\.github\/|assets\/|world-fx|r10e-assets|sw\.js|manifest\.webmanifest|pwa\.js|index\.html|summoners-v010c-demo\.html)/.test(p));
 const runtime=broad||unknown;
 const battle=runtime||changed(/^(src\/(render|platform|styles)|src\/ui\/(battle|combat|echo|meter|session|render|reconcile|actions|skills|inventory|pets|map|era|header)|qa\/v027-browser|assets\/(battle|pulse)|world-fx)/);
 const upgrade=runtime||changed(/^(index\.html|pwa\.js|manifest\.webmanifest|qa\/v026-upgrade|src\/(platform|shell|save))/)||(!ui&&changed(/^sw\.js/));
 const mobile=runtime||ui||changed(/^qa\/v028-(mobile|touch|preview|compare)/);
 const matrix=full?['chromium','webkit']:target&&(mobile||battle||upgrade)?['chromium']:[];
 // UI-only bundles have already passed the byte gate. A changed test still runs.
 const heavy=full||target&&(rules||unknown||changed(/^qa\/(?!v028-|v027-browser|v026-upgrade|v018-rifts\.cjs|plan\.cjs|run\.cjs|rebirth\/catalog\.cjs)/));
 const rifts=target&&!heavy&&changed(/^(manifest\.webmanifest|qa\/v018-rifts\.cjs)$/);
 const gear=target&&!heavy&&changed(/^src\/ui\/(inventory|skills|echo|pets|actions)/);
 return {level,files,heavy,rifts,gear,matrix,visual:full||target&&mobile,touch:full||target&&mobile,battle:full||target&&battle,upgrade:full||target&&upgrade};
}
module.exports=plan;
