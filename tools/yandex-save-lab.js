/* Yandex Games lab only: profiles remain local until an explicit sync. */
(() => {
  'use strict';
  const field = 'losCatalogSaveV1', guest = 'los-catalog-save-v1/guest';
  const wireCap = 180000, legacyWireCap = 200000, decodedCap = 1024*1024;
  const controls = document.createElement('aside');
  controls.id = 'catalog-save';
  document.querySelector('#app').before(controls);
  const storage = () => window.localStorage;
  const accountKey = id => 'los-catalog-save-v1/account/' + encodeURIComponent(id);
  const get = key => storage().getItem(key);
  const saveKey = (key, value) => {
    storage().setItem(key, value);
    if (get(key) !== value) throw Error('local-readback');
  };
  const clean = new Map(), now = () => Date.now();
  function limit(name, n) {
    const t = now(), recent = (clean.get(name) || []).filter(x => t - x < 300000);
    if (recent.length >= n) throw Error('rate');
    clean.set(name, [...recent, t]);
  }
  const timed = (work, wait = 8000) => new Promise((resolve, reject) => {
    const id = setTimeout(() => reject(Error('timeout')), wait);
    Promise.resolve().then(work).then(value => {
      clearTimeout(id); resolve(value);
    }, e => { clearTimeout(id); reject(e); });
  });
  const app = document.querySelector('#app'), nav = document.querySelector('#nav');
  let session = null, ticket = 0, paused = true, busy = false, focusLost = false, pending = null;
  let sdkPromise;
  function sdk() {
    if (!sdkPromise) sdkPromise = timed(async () => {
      if (!window.YaGames) {
        const tag = document.querySelector('#catalog-yandex-sdk');
        await new Promise((resolve, reject) => {
          tag.addEventListener('load', resolve, {once:true});
          tag.addEventListener('error', reject, {once:true});
        });
      }
      return window.YaGames.init();
    }).catch(e => { sdkPromise = null; throw e; });
    return sdkPromise;
  }
  function keep(check) { if (!check()) throw Error('stale-operation'); }
  async function who(y) {
    limit('player', 18);
    const player = await timed(() => y.getPlayer());
    if (!player || typeof player.isAuthorized !== 'function') throw Error('bad-account');
    if (!player.isAuthorized()) return {player, id: null};
    const id = player.getUniqueID();
    if (typeof id !== 'string' || !id || id.length > 200) throw Error('bad-account');
    return {player, id};
  }
  async function same(ctx, check) {
    if (document.hidden) throw Error('identity');
    const active = await who(ctx.y);
    keep(check);
    if (active.id !== ctx.id || document.hidden) throw Error('identity');
    return active.player;
  }
  const validator = createJournal(Game, '', storage);
  function inspect(raw) {
    if (typeof raw !== 'string') return null;
    try {
      if (JSON.parse(raw)?.version !== 9) return null;
      return validator.read(raw);
    } catch { return null; }
  }
  const plainBox = raw => ({[field]:{version:1,profile:raw}});
  const utf8 = new TextEncoder();
  const wireSize = body => utf8.encode(JSON.stringify(body)).byteLength;
  const obj = x => x !== null && typeof x === 'object' && [Object.prototype, null].includes(Object.getPrototypeOf(x));
  async function boundedStream(stream, limit) {
    const reader=stream.getReader(), chunks=[];
    let total=0;
    try {
      for (;;) {
        const {value,done}=await reader.read();
        if (done) break;
        total+=value.byteLength;
        if(total>limit) {
          await reader.cancel();
          throw Error('oversize');
        }
        chunks.push(value);
      }
    } finally { reader.releaseLock(); }
    const result=new Uint8Array(total);
    let at=0;
    for(const chunk of chunks){result.set(chunk,at);at+=chunk.byteLength;}
    return result;
  }
  async function encodeProfile(raw) {
    const small=plainBox(raw);
    if(wireSize(small)<=wireCap) return small;
    const bytes=utf8.encode(raw);
    if(bytes.byteLength>decodedCap || typeof CompressionStream!=='function'
      || typeof DecompressionStream!=='function') throw Error('oversize');
    const zipped=await boundedStream(new Blob([bytes]).stream().pipeThrough(new CompressionStream('gzip')), Math.floor(wireCap*3/4));
    let binary='';
    for(let i=0;i<zipped.byteLength;i+=8192) binary+=String.fromCharCode(...zipped.subarray(i,i+8192));
    const packet={[field]:{version:2,codec:'gzip+base64',profile:btoa(binary)}};
    if(wireSize(packet)>wireCap) throw Error('oversize');
    return packet;
  }
  async function decodeProfile(value) {
    if(!obj(value) || typeof value.profile!=='string') throw Error('bad-cloud');
    if(value.version===1) {
      if(Object.keys(value).length!==2 || wireSize(plainBox(value.profile))>legacyWireCap) throw Error('bad-cloud');
      return value.profile;
    }
    const base64=value.profile;
    if(Object.keys(value).length!==3 || value.version!==2 || value.codec!=='gzip+base64' || typeof DecompressionStream!=='function'
      || base64.length>wireCap || base64.length%4!==0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(base64)
      || wireSize({[field]:{version:2,codec:value.codec,profile:base64}})>wireCap) throw Error('bad-cloud');
    const binary=atob(base64);
    if(btoa(binary)!==base64) throw Error('bad-cloud');
    const zipped=Uint8Array.from(binary,c=>c.charCodeAt(0));
    const out=await boundedStream(new Blob([zipped]).stream().pipeThrough(new DecompressionStream('gzip')),decodedCap);
    return new TextDecoder('utf-8',{fatal:true}).decode(out);
  }
  async function cloud(ctx, check) {
    const player = await same(ctx, check);
    limit('read', 90);
    const result = await timed(() => player.getData([field]));
    keep(check);
    // Missing field in a verified SDK object is empty; failure, null or any nonempty shape is not.
    if (!obj(result)) throw Error('bad-cloud');
    if (!Object.hasOwn(result, field)) {
      if (Object.keys(result).length !== 0) throw Error('bad-cloud');
      return null;
    }
    if(Object.keys(result).length!==1) throw Error('bad-cloud');
    const raw = await decodeProfile(result[field]);
    keep(check);
    if(!inspect(raw)) throw Error('bad-cloud');
    return raw;
  }
  async function hash(raw) {
    if (raw === null) return null;
    if (!window.crypto?.subtle) return null;
    const bytes = await window.crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw));
    return Array.from(new Uint8Array(bytes), x => x.toString(16).padStart(2,'0')).join('');
  }
  const seen = ctx => ctx.key + '-last-cloud-sha256';
  async function noteCloud(ctx, raw) {
    const value = await hash(raw);
    if (value) try { saveKey(seen(ctx), value); } catch { /* Optional, never skip local journal. */ }
  }
  function rollback(ctx, raw) {
    if (raw === null) return;
    if (!inspect(raw)) throw Error('bad-backup');
    const key = ctx.key + '-cloud-conflict-backup';
    const old = get(key);
    // Retain every different previous rollback rather than silently tossing it.
    if (old !== null && old !== raw) {
      if (!inspect(old)) throw Error('bad-backup');
      saveKey(key + '-' + now() + '-' + Math.random().toString(36).slice(2,10), old);
    }
    saveKey(key, raw);
  }
  async function lock(ctx, check, work) {
    if (!navigator.locks?.request) throw Error('no-lock');
    return navigator.locks.request(ctx.key+'-cloud-save',{ifAvailable:true},async held => {
      keep(check);
      if (!held) throw Error('locked');
      return work();
    });
  }
  const button = (action, label, fn) => {
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.catalog = action; b.textContent = label;
    b.addEventListener('click', fn);
    return b;
  };
  function panel(mode, title, copy, actions) {
    paused = mode !== 'playing';
    app.inert = nav.inert = paused;
    controls.dataset.mode = mode;
    controls.setAttribute('role', mode === 'dialog' ? 'dialog' : 'region');
    if (mode === 'dialog') controls.setAttribute('aria-modal','true');
    else controls.removeAttribute('aria-modal');
    controls.setAttribute('aria-label',title);
    const heading = document.createElement('strong');
    heading.textContent = title;
    const p = document.createElement('p');
    p.setAttribute('role','status'); p.textContent = copy || '';
    const choices = document.createElement('div');
    choices.className = 'catalog-save-choices'; choices.append(...actions);
    controls.replaceChildren(heading, p, choices);
    if (mode === 'dialog') actions[0]?.focus({preventScroll:true});
  }
  function errorText(error) {
    switch (error?.message) {
    case 'identity': return 'Аккаунт изменился или больше не подтверждён. Открой игру заново и выбери профиль.';
    case 'locked': return 'В другом окне уже идёт сохранение. Попробуй позже.';
    case 'no-lock': return 'Этот браузер не может безопасно записать в облако. Локальная копия остаётся доступной.';
    case 'rate': return 'Слишком много попыток. Попробуй через несколько минут.';
    case 'oversize': return 'Сохранение не помещается в облако. Локальный прогресс сохранён.';
    case 'changed': return 'Копия изменилась во время выбора. Сравни копии заново.';
    default: return 'Сохранение не подтверждено. Ни одна копия не заменена автоматически.';
    }
  }
  // The generated UI is inert until its own V9 key and legacy namespace are set.
  window.LosCatalog = {
    get key() { if (!session) throw Error('no-profile'); return session.key; },
    isPaused: () => paused,
  };
  function boot(ctx, message) {
    if (session) return;
    session = ctx; ticket++;
    const inertScript = document.querySelector('#catalog-game-ui');
    const executable = document.createElement('script');
    executable.textContent = inertScript.textContent;
    inertScript.replaceWith(executable);
    playing(message);
  }
  function enterGuest() {
    ticket++;boot({key:guest,id:null},'Гостевой прогресс остаётся на этом устройстве. Аккаунт Яндекса хранится отдельно.');
  }
  function refresh() { window.location.reload(); }
  async function exportRollback() {
    const ctx=session, token=ticket, check=()=>ticket===token && session===ctx && !focusLost;
    if (!ctx?.id || !check()) return;
    try {
      await same(ctx,check);
      const raw=get(ctx.key+'-cloud-conflict-backup');
      if(!inspect(raw)) throw Error('bad-backup');
      const link=document.createElement('a');
      link.download='summoners-cloud-rollback.json';
      link.href=URL.createObjectURL(new Blob([JSON.stringify({format:'summoners-v014-save',payload:JSON.parse(raw)})],{type:'application/json'}));
      link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);
    } catch(e) { if(check()) finishSync(e); }
  }
  function playing(message) {
    const ctx = session;
    if (!ctx) return;
    if (focusLost && ctx.id) { confirmAccount(); return; }
    let hasRollback = false;
    try { hasRollback = Boolean(ctx.id && get(ctx.key+'-cloud-conflict-backup')); } catch {}
    panel('playing',ctx.id ? 'Профиль Яндекса' : 'Гостевой профиль',message || (ctx.id
      ? 'Локальная копия сохранится здесь. Для другой техники запиши её в облако вручную.'
      : 'Прогресс остаётся на этом устройстве. Аккаунт Яндекса хранится отдельно.'),[
        ...(ctx.id && !pending ? [button('sync','Сверить и сохранить в облако', sync)] : []),
        ...(hasRollback ? [button('backup','Скачать резервную копию',exportRollback)] : []),
        ...(!pending ? [button('switch','Выбрать другой профиль', refresh)] : []),
    ]);
  }
  function lobby(message = 'Гостевой прогресс остаётся на этом устройстве. Профиль Яндекса отдельно.', working = false) {
    panel('lobby','Наследие призывателей',message,[
      button('guest','Играть гостем',enterGuest),
      ...(working ? [] : [button('account','Войти через Яндекс', openAccount)]),
    ]);
  }
  const back = () => { ticket++;busy=false;if(session)playing();else lobby(); };
  function summary(label, raw) {
    const p = inspect(raw);
    // Do not display player names from saves, only progress in the verified account.
    return p ? label+': уровень '+p.lv+', побед '+p.kills+'.' : label+': нет героя.';
  }
  function offer(ctx, local, remote, check) {
    let list = [
      button('use-cloud','Взять облачную копию', () => adopt(ctx, local, remote, check)),
      button('use-local','Оставить локальную без отправки', () => {
        if (!check()) return;
        if (session) back();
        else offlineAccount(ctx, check);
      }),
    ];
    if (session && inspect(local)) list.push(button('replace-cloud','Заменить облачную локальной', () => upload(ctx, local, remote, check)));
    list.push(button('back','Отмена',back));
    panel('dialog','Копии различаются',summary('На устройстве',local)+' '+summary('В облаке',remote)+' Автоматически ничего не заменяем.',list);
  }
  async function offlineAccount(ctx, check) {
    try {
      await same(ctx,check);
      if (!inspect(get(ctx.key))) throw Error('no-local');
      boot(ctx,'Открыта только локальная копия. Облако не изменено.');
    } catch(e) { if(check()) lobby(errorText(e)); }
  }
  async function openAccount() {
    if (session) return;
    const token = ++ticket, check = () => ticket === token && !session;
    let ctx;
    lobby('Проверяем профиль. Можно начать гостем в любой момент.',true);
    try {
      const y = await sdk();
      keep(check);
      let active = await who(y);
      keep(check);
      if (!active.id) {
        if (typeof y.auth?.openAuthDialog !== 'function') throw Error('auth');
        await y.auth.openAuthDialog();
        keep(check);
        active = await who(y);
        keep(check);
      }
      if (!active.id) throw Error('auth');
      ctx = {y,id:active.id,key:accountKey(active.id)};
      const remote = await cloud(ctx,check);
      await same(ctx,check);
      const local = get(ctx.key);
      const currentHash = remote !== null && local !== null ? await hash(remote) : null;
      keep(check);
      if (local !== null && !inspect(local)) {
        // The real game journal owns verified-backup recovery. Leave both bytes intact.
        boot(ctx,'Локальная копия повреждена. Используй «Восстановить проверенную копию» в игре; облако не изменено.');
      } else if (remote === null || remote === local || (currentHash && get(seen(ctx)) === currentHash)) {
        keep(check);boot(ctx,remote === null
          ? 'Облачной копии пока нет. Создай героя или продолжи локально, затем сохрани вручную.'
          : 'Профиль открыт. Автоматической записи в облако нет.');
      } else if (local === null) {
        await adopt(ctx,null,remote,check);
      } else {
        offer(ctx,local,remote,check);
      }
    } catch(e) {
      if (!check()) return;
      let local;try { if (ctx && e?.message !== 'identity') local=inspect(get(ctx.key)); } catch {}
      if (local) {
        panel('dialog','Облачная копия не подтверждена','Доступна проверенная копия этого аккаунта на устройстве.',[
          button('offline','Играть с локальной копией', () => offlineAccount(ctx,check)),
          button('guest','Играть гостем',enterGuest),button('back','Назад',back),
        ]);
      } else lobby(errorText(e));
    }
  }
  async function adopt(ctx, local, remote, check) {
    if (busy) return;
    busy = true;
    try {
      const replaceLocal = async () => {
        // Re-read and re-check identity even after an explicit choice.
        const current = await cloud(ctx,check);
        if (current !== remote || get(ctx.key) !== local) throw Error('changed');
        await same(ctx,check);
        if (get(ctx.key) !== local) throw Error('changed');
        rollback(ctx,local);
        if (get(ctx.key) !== local) throw Error('changed');
        // Cross-device transfer never awards the source device's offline interval again.
        const body = JSON.parse(remote);
        body.offlineStamp = Math.max(now(), body.offlineStamp || 0);
        const candidate = JSON.stringify(body);
        if (!inspect(candidate)) throw Error('bad-cloud');
        try { saveKey(ctx.key,candidate); } catch (e) {
          if (local !== null && get(ctx.key) === candidate) saveKey(ctx.key,local);
          throw e;
        }
        try { saveKey(ctx.key+'-verified',candidate); } catch { /* primary already verified */ }
        await noteCloud(ctx,remote);
      };
      if (navigator.locks?.request || local!==null) await lock(ctx,check,replaceLocal);
      else await replaceLocal();
      keep(check);
      if (session) refresh(); else boot(ctx,'Открыта облачная копия. Предыдущий локальный прогресс сохранён отдельно, если он был.');
    } catch(e) {
      if (check()) {
        if(session) finishSync(e); else lobby(errorText(e));
      }
    } finally { busy = false; }
  }
  function finishSync(e) {
    busy = false;
    if (e?.message === 'identity') {
      focusLost = true;
      panel('dialog','Аккаунт не подтверждён',errorText(e),[button('switch','Выбрать профиль заново',refresh)]);
    } else playing(errorText(e));
  }
  async function upload(ctx, local, remote, check) {
    if (busy) return;
    if (!inspect(local)) { finishSync(Error('no-local')); return; }
    busy = true;
    pending = ctx;
    panel('dialog','Запись в облако','Ждём подтверждения от Яндекса.',[
      button('continue-local','Продолжить локально', () => {
        if (check()) playing('Запись ещё не подтверждена. Можно играть, но повторной отправки пока не будет.');
      }),
    ]);
    let result=null, sent=false;
    try {
      const packet=await encodeProfile(local);
      keep(check);
      await lock(ctx,check,async () => {
        const current = await cloud(ctx,check);
        if (current !== remote || get(ctx.key) !== local) throw Error('changed');
        const player = await same(ctx,check);
        if (get(ctx.key) !== local) throw Error('changed');
        if (remote !== null && remote !== local) rollback(ctx,remote);
        limit('write',90);
        // Keep the lock until the RPC actually settles. Timeout/retry can cause duplicate writes.
        sent=true;
        await player.setData(packet,true);
        keep(check);
        const saved = await cloud(ctx,check);
        if (saved !== local) throw Error('changed');
        await noteCloud(ctx,saved);
        keep(check);
      });
    } catch (e) { result=e; }
    finally {
      pending=null;busy=false;
      if(check()) {
        if (!result) playing('Подтверждена запись прогресса в облако.');
        else if (result.message==='identity' || !sent) finishSync(result);
        else playing('Запись в облако не подтверждена. Локальная копия сохранена. Проверь облако перед новой попыткой.');
      }
    }
  }
  async function sync() {
    const ctx=session;
    if (!ctx?.id || busy || pending || focusLost) return;
    const token=++ticket, check=()=>ticket===token && session===ctx && !focusLost;
    busy=true;
    let local;
    try {
      if (!save()) throw Error('no-local');
      local=get(ctx.key);
      if (!inspect(local)) throw Error('no-local');
      panel('dialog','Проверяем облако','Сравниваем с сохранением на устройстве.',[]);
      const remote = await cloud(ctx,check);
      await same(ctx,check);
      busy=false;
      if(remote===local) { await noteCloud(ctx,remote);keep(check);playing('Копии совпадают.'); }
      else if(remote===null) await upload(ctx,local,remote,check);
      else offer(ctx,local,remote,check);
    } catch(e) { if(check()) finishSync(e); }
    finally { if(ticket===token)busy=false; }
  }
  function confirmAccount() {
    panel('dialog','Продолжить игру','Перед возвратом проверим, что аккаунт Яндекса не сменился.',[
      button('resume','Продолжить', async () => {
        const ctx=session, token=++ticket, check=()=>ticket===token && session===ctx;
        try {
          await same(ctx,check);
          focusLost=false;playing();
        } catch(e){if(check()) finishSync(e);}
      }),button('switch','Выбрать профиль заново',refresh),
    ]);
  }
  document.addEventListener('visibilitychange',() => {
    if(!session?.id) return;
    if(document.hidden){focusLost=true;ticket++;busy=false;confirmAccount();}
  });
  lobby();
  sdk().then(y => {
    if(typeof y.features?.LoadingAPI?.ready==='function') y.features.LoadingAPI.ready();
  }).catch(() => { /* An SDK outage must not block a guest session. */ });
})();
