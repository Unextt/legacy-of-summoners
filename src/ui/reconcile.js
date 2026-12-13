function detailIdentity(el){const scope=el.closest('[data-ui-window]')?.getAttribute('data-ui-window')||'page';for(const attr of ['data-ui-detail','data-mastery-item','data-echo-details','data-city-detail']){if(el.hasAttribute(attr))return scope+'|'+attr+':'+el.getAttribute(attr);}return scope+'|summary:'+el.className+':'+(el.querySelector('summary')?.textContent||'');}
function detailSnapshot(el){const states=new Map();for(const d of el.querySelectorAll('details')){const k=detailIdentity(d);states.set(k,states.has(k)?null:d.open);}return states;}
function syncNode(old,n){if(old.nodeType!==n.nodeType||old.nodeName!==n.nodeName||(old.nodeType===1&&(old.getAttribute('data-act')!==n.getAttribute('data-act')||old.getAttribute('data-ui-window')!==n.getAttribute('data-ui-window')||old.getAttribute('data-mastery-item')!==n.getAttribute('data-mastery-item')||old.getAttribute('data-echo-details')!==n.getAttribute('data-echo-details')||old.getAttribute('data-city-detail')!==n.getAttribute('data-city-detail')||old.getAttribute('data-ui-detail')!==n.getAttribute('data-ui-detail')||(old.tagName==='DETAILS'&&detailIdentity(old)!==detailIdentity(n))))){old.replaceWith(n.cloneNode(true));return;}if(old.nodeType===3){if(old.nodeValue!==n.nodeValue)old.nodeValue=n.nodeValue;return;}if(old.nodeType!==1)return;if(old.isEqualNode(n))return;for(const a of [...old.attributes])if(!n.hasAttribute(a.name)&&!['data-vfx-shield','data-vfx-warn'].includes(a.name)&&!(a.name==='inert'&&old.parentElement===app&&s&&infoStack.length&&old.id!=='info-overlay')&&!(a.name==='open'&&old.tagName==='DETAILS'))old.removeAttribute(a.name);for(const a of [...n.attributes])if(old.getAttribute(a.name)!==a.value&&!(a.name==='open'&&old.tagName==='DETAILS'))old.setAttribute(a.name,a.value);if(old.tagName==='INPUT'||old.classList.contains('world-layer'))return;for(let i=0;i<n.childNodes.length;i++){if(old.childNodes[i])syncNode(old.childNodes[i],n.childNodes[i]);else old.append(n.childNodes[i].cloneNode(true));}while(old.childNodes.length>n.childNodes.length)old.lastChild.remove();}
// Only keep detached templates for a few recently visited screens. Never cache
// a combat tick, transient dialog or failed image fallback as a new screen.
const screens=new Map();
function screenTemplate(el,html){
  const keep=el===app&&!s?.fight&&!infoStack.length&&!message&&html.length<=100000;
  const cached=keep&&screens.get(html);
  if(cached&&cached.failures===failedArt.size){
    screens.delete(html);screens.set(html,cached);
    return cached.template;
  }
  const template=document.createElement('template');
  template.innerHTML=html;decorate(template);
  if(keep){
    if(screens.size>=6)screens.delete(screens.keys().next().value);
    screens.set(html,{template,failures:failedArt.size});
  }
  return template;
}
function updateMarkup(el,html){const detailStates=detailSnapshot(el),windows=new Map([...el.querySelectorAll('[data-ui-window]')].map(w=>[w.getAttribute('data-ui-window'),{node:w,scroll:w.querySelector('.inv-sheet-body')?.scrollTop||0}])),focused=document.activeElement,focusWindow=focused?.closest('[data-ui-window]');const t=screenTemplate(el,html);for(let i=0;i<t.content.childNodes.length;i++){const n=t.content.childNodes[i],old=el.childNodes[i],key=n.nodeType===1?n.getAttribute('data-ui-window'):null;if(key){const prior=windows.get(key)?.node;if(prior?.parentNode===el&&prior!==old)el.insertBefore(prior,old||null);else if(!prior&&old?.nodeType===1&&old.hasAttribute('data-ui-window'))el.insertBefore(n.cloneNode(true),old);}else if(old?.nodeType===1&&old.hasAttribute('data-ui-window'))el.insertBefore(n.cloneNode(true),old);if(el.childNodes[i])syncNode(el.childNodes[i],n);else el.append(n.cloneNode(true));}while(el.childNodes.length>t.content.childNodes.length)el.lastChild.remove();for(const w of el.querySelectorAll('[data-ui-window]')){const prior=windows.get(w.getAttribute('data-ui-window')),body=w.querySelector('.inv-sheet-body');if(prior&&body&&body.scrollTop!==prior.scroll)body.scrollTop=prior.scroll;}if(focusWindow&&focused.isConnected&&document.activeElement!==focused)focused.focus({preventScroll:true});const nextStates=detailSnapshot(el);for(const d of el.querySelectorAll('details')){const k=detailIdentity(d),v=detailStates.get(k);if(typeof v==='boolean'&&nextStates.get(k)!==null&&d.open!==v)d.open=v;}}
