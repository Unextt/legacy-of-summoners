
/* THEME.2 — presentation-only preferences; never touches the character journal. */
const gameThemeKey='summoners-ui-theme-v035';
const gameThemePalettes=Object.freeze([["legacy","Наследие","#10100f","#302b24","#66543a","#e6c58b","#ede4d3","#cfc2af"],["abyss","Бездна","#0e0b17","#271e3b","#645082","#bf9bf5","#eee6fa","#c8badb"],["crimson","Багровый закат","#140c0e","#351b22","#82454d","#f18c91","#f6e1de","#d6b7b9"],["emerald","Изумрудный лес","#0b1410","#20372b","#4d7964","#a0d4b5","#e2f0e5","#b4cebe"],["frost","Ледяная вечность","#0b111c","#1e3249","#426a8e","#92cef3","#e4f0fc","#b7ccdf"],["obsidian","Обсидиан","#090909","#292929","#646464","#d0d0d0","#f1f1f1","#bfbfbf"],["phoenix","Пепел феникса","#180f0a","#39251a","#895d3b","#f1ae72","#f5e4d5","#d8bda6"]].map(row=>Object.freeze(row)));
function gameThemeNormalize(id){return gameThemePalettes.some(row=>row[0]===id)?id:'legacy';}
let gameThemeId='legacy';
try{gameThemeId=gameThemeNormalize(localStorage.getItem(gameThemeKey));}catch{}
function gameThemeApply(id,persist=false){
 gameThemeId=gameThemeNormalize(id);
 const root=document.documentElement;
 if(gameThemeId==='legacy')root.removeAttribute('data-game-theme');
 else root.setAttribute('data-game-theme',gameThemeId);
 const meta=document.querySelector('meta[name="theme-color"]');
 if(meta)meta.content=gameThemeId==='legacy'?'#171a21':gameThemePalettes.find(row=>row[0]===gameThemeId)[2];
 if(persist)try{localStorage.setItem(gameThemeKey,gameThemeId);}catch{}
 return gameThemeId;
}
function gameThemeView(){
 return '<div class="game-theme-pref"><label class="world-setting" for="game-theme-select">'+esc(LosI18n.t('settings.theme'))+'<select id="game-theme-select">'+gameThemePalettes.map(row=>'<option value="'+row[0]+'"'+(row[0]===gameThemeId?' selected':'')+'>'+esc(LosI18n.t('theme.'+row[0]))+'</option>').join('')+'</select></label><div class="game-theme-preview" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div><small>'+esc(LosI18n.t('settings.themeHint'))+'</small></div>';
}
gameThemeApply(gameThemeId);
document.addEventListener('change',event=>{
 if(event.target.id==='game-theme-select')event.target.value=gameThemeApply(event.target.value,true);
});
