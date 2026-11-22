const CFG = window.CFG || {};
const BOLT = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f0f0f" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1.5" x2="12" y2="22.5"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6.5"/></svg>';
const ICON_USER = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/></svg>';
const ICON_CASE = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>';
const ICON_CAM = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>';
const ICON_SHOT = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>';
const RANK_SHORT = {'High Urgency - Tier 1':'Tier 1 Hot','Active Opp - Tier 2':'Tier 2 Active','Early/Nurture - Tier 3':'Tier 3 Early','Cold/Stalled - Tier 4':'Tier 4 Cold'};
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const $ = (s, el=document) => el.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store = { get(k){ try { return JSON.parse(localStorage.getItem(k)); } catch(e){ return null; } }, set(k,v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} } };

async function api(action, body={}) {
  const r = await fetch('/deal', {method:'POST', headers:{'Content-Type':'application/json'}, credentials:'same-origin', body: JSON.stringify({action, ...body})});
  let j = {}; try { j = await r.json(); } catch(e) {}
  if (r.status === 401 && action !== 'login') { renderPin(); throw new Error('auth'); }
  if (!r.ok) throw new Error(j.error || 'Something went wrong');
  return j;
}

let users = [], me = store.get('qad_me');
let S;
function fresh() {
  const now = new Date();
  return { mode:'deal', contact:null, newContact:false, nc:{name:'',title:'',company:'',phone:'',email:'',type:null},
    company:'', property:'', desc:'', descManual:false, name:'', nameManual:false,
    brand:'Surroundings Group', vertical:'', coType:'', source:'', services:[], stage:'Discovery Set', rank:'Early/Nurture - Tier 3', type:null,
    value:'', probability:null, closeDate:'', owners: me ? [me] : [], identifiers:[], note:'', month: MONTHS[now.getMonth()] + ' ' + now.getFullYear(),
    p:{ company:'', name:'', title:'', email:'', phone:'', vertical:'', type:'', source:'', status:'New Prospect', dealName:'' }, cardImgs:[] };
}

/* ---------- PIN ---------- */
function renderPin(msg='') {
  $('#app').innerHTML = `<div class="center"><div class="card">
    <div class="logo" style="margin:0 auto 16px;width:56px;height:56px;border-radius:16px">${BOLT}</div>
    <h2 style="justify-content:center;margin-bottom:6px">Quick Add Deal</h2>
    <p class="hint" style="margin:0 0 20px">Enter the team PIN</p>
    <form id="pf"><input id="pin" class="pin" type="password" inputmode="numeric" autocomplete="current-password" autofocus>
    <div class="err" style="display:${msg?'block':'none'}">${esc(msg)}</div>
    <button class="btn pri" style="margin-top:16px">Unlock</button></form></div></div>`;
  $('#pf').onsubmit = async e => {
    e.preventDefault();
    try { await api('login', {pin: $('#pin').value}); boot(); } catch(err) { renderPin('Wrong PIN, try again.'); }
  };
}

/* ---------- Who are you ---------- */
function renderWho() {
  $('#app').innerHTML = `<div class="center"><div class="card" style="text-align:left">
    <h2>Who's adding deals?</h2><p class="hint" style="margin:6px 0 16px">One time only. You'll be set as BD/AM by default.</p>
    <select id="who"><option value="">Select your name</option>${users.map(u=>`<option value="${esc(u.id)}">${esc(u.name)}</option>`).join('')}</select>
    <button class="btn pri" id="go" style="margin-top:16px">Continue</button></div></div>`;
  $('#go').onclick = () => {
    const u = users.find(x => x.id === $('#who').value); if (!u) return;
    me = u; store.set('qad_me', u); S = fresh(); renderForm();
  };
}

async function boot() {
  $('#app').innerHTML = `<div class="center"><p style="color:#94A3B8">Loading…</p></div>`;
  try { users = (await api('users')).users; }
  catch(e) { if (e.message !== 'auth') $('#app').innerHTML = `<div class="center"><div class="card"><p>${esc(e.message)}</p></div></div>`; return; }
  if (!me || !users.find(u => u.id === me.id)) return renderWho();
  S = fresh(); renderForm();
}

/* ---------- Form ---------- */
const chips = (key, list, label=x=>x) => `<div class="chips" data-chips="${key}">${list.map(v=>`<button type="button" class="chip${S[key]===v?' on':''}" data-v="${esc(v)}">${esc(label(v))}</button>`).join('')}</div>`;
const select = (key, list, ph) => `<select data-sel="${key}" class="${S[key]?'':'ph'}">${ph?`<option value="">${ph}</option>`:''}${list.map(v=>`<option${S[key]===v?' selected':''}>${esc(v)}</option>`).join('')}</select>`;
// Cascading Type options for a chosen vertical.
const typeOpts = (vert, cur) => ((CFG.verticalTypes||{})[vert]||[]).map(t=>`<option${cur===t?' selected':''}>${esc(t)}</option>`).join('');

function renderForm() {
  const isP = S.mode === 'prospect';
  $('#app').innerHTML = `
  <header><div class="logo">${BOLT}</div><h1>${isP ? 'Quick Add Prospect' : 'Quick Add Deal'}</h1><button class="who" id="sw">${esc(me.name)} ▾</button></header>
  <div class="seg" id="seg">
    <button type="button" class="seg-btn${isP?'':' on'}" data-m="deal">Deal</button>
    <button type="button" class="seg-btn${isP?' on':''}" data-m="prospect">Prospect</button>
  </div>
  <p class="seg-hint">${isP ? 'Someone to go after — lands in <b>New Prospects</b>.' : 'An interested lead, starting the sales cycle — lands in <b>Deal Intake</b> for review.'}</p>
  <div class="scan">
    <input type="file" id="cardFile" accept="image/*" capture="environment" hidden>
    <input type="file" id="shotFile" accept="image/*" multiple hidden>
    <button type="button" class="btn ghost scan-btn" id="scanBtn">${ICON_CAM}<span>${S.cardImgs && S.cardImgs.length && S.scanKind !== 'shot' ? 'Rescan card' : 'Scan a business card'}</span></button>
    <button type="button" class="btn ghost scan-btn" id="shotBtn">${ICON_SHOT}<span>Upload a screenshot</span></button>
    ${S.cardImgs && S.cardImgs.length === 1 && S.scanKind !== 'shot' ? `<button type="button" class="btn ghost" id="addSide">＋ Add the other side</button>` : ''}
    <span class="scan-status" id="scanStatus"></span>
  </div>
  <div class="grid"><div>
    <div class="alert" id="alert"></div>
    ${isP ? prospectCard() : dealCards()}
  </div>
  <div class="side"><div class="card"><small>${isP?'New prospect':'New deal'}</small><h3 id="sName"></h3><div id="sKv"></div>
    <button class="btn pri" id="submit2" style="margin-top:16px">${isP?'Add Prospect':'Add Deal'}</button></div></div>
  </div>
  <div class="bar"><button class="btn pri" id="submit">${isP?'Add Prospect':'Add Deal'}</button></div>`;

  $('#sw').onclick = () => { if (confirm('Switch user?')) { store.set('qad_me', null); me = null; renderWho(); } };
  $('#seg').onclick = e => { const b = e.target.closest('.seg-btn'); if (!b || b.dataset.m === S.mode) return; carryContact(S.mode); S.mode = b.dataset.m; renderForm(); window.scrollTo(0,0); };
  $('#submit').onclick = submit; $('#submit2').onclick = submit;
  if (isP) bindProspect(); else bindDeal();
  bindScan();
  refresh();
}

/* ---------- Business-card scan ---------- */
function setScan(msg, busy, isErr) {
  const b = $('#scanBtn'), s = $('#scanStatus'), a = $('#addSide'), sh = $('#shotBtn');
  if (b) { b.disabled = !!busy; const sp = b.querySelector('span'); if (sp) sp.textContent = busy ? 'Reading…' : ((S.cardImgs && S.cardImgs.length && S.scanKind !== 'shot') ? 'Rescan card' : 'Scan a business card'); }
  if (a) a.disabled = !!busy;
  if (sh) sh.disabled = !!busy;
  if (s) { s.textContent = msg || ''; s.classList.toggle('err', !!isErr); }
}

// Downscale + re-encode to keep the upload small (cards don't need full resolution).
function resizeImage(file, maxPx, quality) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      let w = img.naturalWidth, h = img.naturalHeight;
      const scale = Math.min(1, maxPx / Math.max(w, h));
      w = Math.max(1, Math.round(w * scale)); h = Math.max(1, Math.round(h * scale));
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      c.getContext('2d').drawImage(img, 0, 0, w, h);
      try { resolve(c.toDataURL('image/jpeg', quality)); } catch(e) { reject(new Error('Could not process that image.')); }
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Could not open that image.')); };
    img.src = url;
  });
}

// Drop the extracted fields into whichever form is active. Returns false if nothing usable.
function applyCard(card) {
  card = card || {};
  const get = k => String(card[k] || '').trim();
  if (!['name','company','email','phone'].some(get)) return false;
  if (S.mode === 'prospect') {
    if (get('company')) S.p.company = get('company');
    if (get('name')) S.p.name = get('name');
    if (get('title')) S.p.title = get('title');
    if (get('email')) S.p.email = get('email');
    if (get('phone')) S.p.phone = get('phone');
  } else {
    if (get('company')) S.company = get('company');
    S.newContact = true;
    S.nc = { name: get('name'), title: get('title'), company: get('company'), phone: get('phone'), email: get('email'), type: null };
  }
  return true;
}

// Carry the shared contact fields across a Deal <-> Prospect toggle, so a card
// scan (or anything typed) isn't lost when you realize you picked the wrong mode.
function carryContact(from) {
  if (from === 'deal') {
    const src = S.contact || S.nc;
    const company = (S.company || src.company || '').trim();
    if (company) S.p.company = company;
    if ((src.name || '').trim()) S.p.name = src.name.trim();
    if ((src.title || '').trim()) S.p.title = src.title.trim();
    if ((src.email || '').trim()) S.p.email = src.email.trim();
    if ((src.phone || '').trim()) S.p.phone = src.phone.trim();
  } else {
    const p = S.p;
    if ((p.company || '').trim()) { S.company = p.company.trim(); S.nc.company = p.company.trim(); }
    if ((p.name || '').trim() || (p.email || '').trim() || (p.phone || '').trim() || (p.title || '').trim()) {
      S.newContact = true;
      if ((p.name || '').trim()) S.nc.name = p.name.trim();
      if ((p.title || '').trim()) S.nc.title = p.title.trim();
      if ((p.email || '').trim()) S.nc.email = p.email.trim();
      if ((p.phone || '').trim()) S.nc.phone = p.phone.trim();
    }
  }
}

// Send 1–2 images (a card's front+back, or screenshots) to the reader and prefill.
async function scanWith(imgs, kind) {
  const isShot = kind === 'shot';
  const src = isShot ? 'screenshot' : 'card';
  setScan('', true);
  try {
    const r = await api('extract-card', { images: imgs });
    const got = applyCard(r.card);
    S.cardImgs = imgs.slice(0, 2);
    S.scanKind = kind || 'card';
    renderForm();
    const c = r.card || {};
    const noContact = !String(c.email || '').trim() && !String(c.phone || '').trim();
    if (!got) setScan(`Couldn't find contact details in that ${src}. Try a clearer, tighter shot.`, false, true);
    else if (noContact && !isShot && imgs.length < 2) setScan('Got the company — looks like the logo side. Add the other side for the contact details.', false);
    else setScan(`Filled from the ${src} — double-check it before saving.`, false);
  } catch(err) {
    if (err.message === 'auth') return;
    setScan(err.message || `Couldn't read that ${src}.`, false, true);
  }
}

function bindScan() {
  const inp = $('#cardFile'); if (!inp) return;
  let addMore = false;
  $('#scanBtn').onclick = () => { addMore = false; inp.click(); };
  const addBtn = $('#addSide'); if (addBtn) addBtn.onclick = () => { addMore = true; inp.click(); };
  inp.onchange = async e => {
    const file = e.target.files && e.target.files[0]; e.target.value = '';
    if (!file) return;
    setScan('', true);
    let img;
    try { img = await resizeImage(file, 1600, 0.82); }
    catch(err) { setScan(err.message || 'Could not open that image.', false, true); return; }
    const imgs = (addMore && S.cardImgs && S.cardImgs.length) ? [...S.cardImgs, img] : [img];
    await scanWith(imgs);
  };

  // Screenshot upload — opens the photo library (no camera), reads texts/DMs/email
  // signatures, and feeds the same extract-and-fill pipeline. Accepts up to 2 images.
  const shot = $('#shotFile'), shotBtn = $('#shotBtn');
  if (shot && shotBtn) {
    shotBtn.onclick = () => shot.click();
    shot.onchange = async e => {
      const files = Array.from(e.target.files || []).slice(0, 2); e.target.value = '';
      if (!files.length) return;
      setScan('', true);
      let imgs;
      try { imgs = await Promise.all(files.map(f => resizeImage(f, 1600, 0.82))); }
      catch(err) { setScan(err.message || 'Could not open that image.', false, true); return; }
      await scanWith(imgs, 'shot');
    };
  }
}

function dealCards() {
  return `
    <div class="card" id="contactCard"><h2><span class="ic">${ICON_USER}</span>Contact</h2><div id="contactBody"></div></div>
    <div class="card"><h2><span class="ic">${ICON_CASE}</span>Deal</h2>
      <div class="row">
        <div><label class="l">Company</label><input id="company" placeholder="Windstar" autocomplete="off"></div>
        <div><label class="l">Deal Description</label><input id="desc" placeholder="Content & Social Media" autocomplete="off"></div>
      </div>
      <label class="l">Property <span class="opt">Optional</span></label><input id="property" placeholder="e.g. Echelon City Center (specific property, if any)" autocomplete="off">

      <div id="f-name"><label class="l">Deal name <span class="req">*</span></label>
        <div class="preview"><input id="name" placeholder="Company | Deal Description - Month Year"><button type="button" class="link hidden" id="auto">Auto</button></div>
        <div class="err">Add a deal name</div></div>
      <div id="f-vertical"><label class="l">Vertical <span class="req">*</span></label>
        <select id="d-vertical" class="${S.vertical?'':'ph'}"><option value="">Select a vertical…</option>${(CFG.prospectVerticals||[]).map(v=>`<option${S.vertical===v?' selected':''}>${esc(v)}</option>`).join('')}</select>
        <div class="err">Pick a vertical</div></div>
      <div id="f-ctype"><label class="l">Type <span class="opt">Optional</span></label>
        <select id="d-ctype" class="${S.coType?'':'ph'}"${S.vertical?'':' disabled'}><option value="">${S.vertical?'Select a type…':'Pick a vertical first'}</option>${typeOpts(S.vertical, S.coType)}</select></div>
      <div id="f-source"><label class="l">Lead source <span class="req">*</span></label>${select('source', CFG.sources, 'Select lead source')}<div class="err">Pick a lead source</div></div>
      <label class="l">Service type <span class="opt">Optional</span></label>
      <div class="ms" id="ms"><button type="button" class="ms-btn" id="msBtn"></button><div class="ms-pop">${CFG.services.map(s=>`<div class="ms-opt" data-v="${esc(s)}"><span class="box"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#0f0f0f" stroke-width="3"><path d="M5 12l5 5 9-10"/></svg></span>${esc(s)}</div>`).join('')}</div></div>
      <label class="l">Stage</label>${select('stage', CFG.stages)}
      <label class="l">Deal rank</label>${chips('rank', CFG.ranks, v=>RANK_SHORT[v])}
      <label class="l">Deal type <span class="opt">Optional</span></label>${chips('type', CFG.types)}
      <div class="row">
        <div><label class="l">Deal value <span class="opt">Optional</span></label><div class="money"><span>$</span><input id="value" inputmode="decimal" placeholder="0"></div></div>
        <div><label class="l">Close probability <span class="opt">Optional</span></label>${chips('probability', [25,50,75,90], v=>v+'%')}</div>
      </div>
      <label class="l">Close date <span class="opt">Optional</span></label>
      <div class="chips" id="dq"><button type="button" class="chip" data-d="7">+1 wk</button><button type="button" class="chip" data-d="14">+2 wks</button><button type="button" class="chip" data-d="30">+30 days</button></div>
      <input type="date" id="closeDate" style="margin-top:10px">
      <label class="l">BD/AM</label><div class="chips" id="owners"></div>
      <label class="l">Deal Identifier <span class="opt">Optional</span></label><div class="chips" id="identifiers"></div>
      <label class="l">Notes <span class="opt">Optional</span></label>
      <textarea id="note" placeholder="Tap the mic on your keyboard and talk"></textarea>
    </div>`;
}

function bindDeal() {
  renderContact();
  const bindText = (id, key, after) => { const el = $('#'+id); el.value = S[key]; el.oninput = () => { S[key] = el.value; after && after(); refresh(); }; };
  bindText('company', 'company');
  bindText('property', 'property');
  bindText('desc', 'desc', () => S.descManual = S.desc.trim() !== '');
  bindText('name', 'name', () => S.nameManual = true);
  bindText('value', 'value');
  bindText('note', 'note');
  $('#closeDate').oninput = e => { S.closeDate = e.target.value; refresh(); };
  $('#auto').onclick = () => { S.nameManual = false; refresh(); };
  document.querySelectorAll('[data-chips]').forEach(g => g.onclick = e => {
    const b = e.target.closest('.chip'); if (!b) return;
    const key = g.dataset.chips; let v = b.dataset.v; if (key === 'probability') v = +v;
    if (key === 'brand') S[key] = v; else S[key] = S[key] === v ? null : v;
    g.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', String(S[key]) === c.dataset.v)); refresh();
  });
  document.querySelectorAll('[data-sel]').forEach(s => s.onchange = () => { S[s.dataset.sel] = s.value; s.classList.toggle('ph', !s.value); refresh(); });
  const dv = $('#d-vertical'); if (dv) dv.onchange = () => { S.vertical = dv.value; S.coType = ''; dv.classList.toggle('ph', !dv.value); renderDealType(); refresh(); };
  const dc = $('#d-ctype'); if (dc) dc.onchange = () => { S.coType = dc.value; dc.classList.toggle('ph', !dc.value); refresh(); };
  $('#dq').onclick = e => {
    const b = e.target.closest('.chip'); if (!b) return;
    const d = new Date(); d.setDate(d.getDate() + +b.dataset.d);
    S.closeDate = d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
    $('#closeDate').value = S.closeDate;
    $('#dq').querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c === b)); refresh();
  };
  // multi-select
  const ms = $('#ms');
  $('#msBtn').onclick = e => { if (e.target.closest('.tag i')) { const v = e.target.closest('.tag').dataset.v; S.services = S.services.filter(x => x !== v); refresh(); return; } ms.classList.toggle('open'); };
  ms.querySelector('.ms-pop').onclick = e => { const o = e.target.closest('.ms-opt'); if (!o) return; const v = o.dataset.v;
    S.services = S.services.includes(v) ? S.services.filter(x => x !== v) : CFG.services.filter(x => x === v || S.services.includes(x)); refresh(); };
  document.addEventListener('click', e => { if (!e.target.closest('#ms')) ms.classList.remove('open'); });
}

// Rebuild the deal-mode Type dropdown for the current vertical (cascading).
function renderDealType() {
  const sel = $('#d-ctype'); if (!sel) return;
  sel.disabled = !S.vertical;
  sel.innerHTML = `<option value="">${S.vertical?'Select a type…':'Pick a vertical first'}</option>` + typeOpts(S.vertical, S.coType);
  sel.classList.toggle('ph', !S.coType);
}

function prospectCard() {
  const P = S.p;
  return `
    <div class="card"><h2><span class="ic">${ICON_USER}</span>Prospect</h2>
      <div id="f-pcompany"><label class="l">Company <span class="req">*</span></label><input id="p-company" placeholder="Windstar" autocomplete="off" value="${esc(P.company)}"><div class="err">Add a company</div></div>
      <div id="f-pvertical"><label class="l">Vertical <span class="req">*</span></label>
        <select id="p-vertical" class="${P.vertical?'':'ph'}"><option value="">Select a vertical…</option>${(CFG.prospectVerticals||[]).map(v=>`<option${P.vertical===v?' selected':''}>${esc(v)}</option>`).join('')}</select>
        <div class="err">Pick a vertical</div></div>
      <div id="f-ptype"><label class="l">Type <span class="opt">Optional</span></label>
        <select id="p-type" class="${P.type?'':'ph'}"${P.vertical?'':' disabled'}><option value="">${P.vertical?'Select a type…':'Pick a vertical first'}</option>${typeOpts(P.vertical, P.type)}</select></div>
      <div class="row">
        <div><label class="l">Contact name <span class="opt">Optional</span></label><input id="p-name" placeholder="Jane Doe" autocomplete="off" value="${esc(P.name)}"></div>
        <div><label class="l">Title <span class="opt">Optional</span></label><input id="p-title" placeholder="VP Marketing" autocomplete="off" value="${esc(P.title||'')}"></div>
      </div>
      <div class="row">
        <div id="f-pemail"><label class="l">Email <span class="opt">Optional</span></label><input id="p-email" type="email" inputmode="email" placeholder="jane@windstar.com" autocomplete="off" value="${esc(P.email)}"><div class="err">That email doesn't look right</div></div>
        <div><label class="l">Phone <span class="opt">Optional</span></label><input id="p-phone" type="tel" inputmode="tel" placeholder="(555) 555-5555" autocomplete="off" value="${esc(P.phone)}"></div>
      </div>
      <label class="l">Lead source <span class="opt">Optional</span></label>
      <select id="p-source" class="${P.source?'':'ph'}"><option value="">How we found / reach them</option>${CFG.prospectSources.map(v=>`<option${P.source===v?' selected':''}>${esc(v)}</option>`).join('')}</select>
      <label class="l">Status</label>
      <select id="p-status">${CFG.prospectStatuses.map(v=>`<option${P.status===v?' selected':''}>${esc(v)}</option>`).join('')}</select>
      <label class="l">Deal name <span class="opt">Optional</span></label><input id="p-dealName" placeholder="Used when this becomes a deal" autocomplete="off" value="${esc(P.dealName)}">
      <label class="l">BD/AM</label><div class="chips" id="owners"></div>
      <label class="l">Notes <span class="opt">Optional</span></label>
      <textarea id="p-note" placeholder="Why go after them? Tap the mic and talk">${esc(S.note)}</textarea>
    </div>`;
}

function bindProspect() {
  const bindP = (id, key) => { const el = $('#'+id); if (!el) return; el.oninput = () => { S.p[key] = el.value; refresh(); }; };
  ['company','name','title','email','phone','dealName'].forEach(k => bindP('p-'+k, k));
  $('#p-note').oninput = e => { S.note = e.target.value; };
  const vt = $('#p-vertical'); vt.onchange = () => { S.p.vertical = vt.value; S.p.type = ''; vt.classList.toggle('ph', !vt.value); renderProspectType(); refresh(); };
  const pt = $('#p-type'); if (pt) pt.onchange = () => { S.p.type = pt.value; pt.classList.toggle('ph', !pt.value); refresh(); };
  const ss = $('#p-source'); ss.onchange = () => { S.p.source = ss.value; ss.classList.toggle('ph', !ss.value); refresh(); };
  const st = $('#p-status'); st.onchange = () => { S.p.status = st.value; refresh(); };
}

// Rebuild the prospect-mode Type dropdown for the current vertical (cascading).
function renderProspectType() {
  const sel = $('#p-type'); if (!sel) return;
  sel.disabled = !S.p.vertical;
  sel.innerHTML = `<option value="">${S.p.vertical?'Select a type…':'Pick a vertical first'}</option>` + typeOpts(S.p.vertical, S.p.type);
  sel.classList.toggle('ph', !S.p.type);
}

function renderOwners() {
  const el = $('#owners');
  el.innerHTML = S.owners.map(o => `<span class="tag" data-id="${esc(o.id)}">${esc(o.name)}<i>×</i></span>`).join('') +
    `<select id="addOwner" style="width:auto;min-height:40px;padding:8px 36px 8px 14px;border-radius:999px;font-size:14px" class="ph"><option value="">+ Add person</option>${users.filter(u=>!S.owners.find(o=>o.id===u.id)).map(u=>`<option value="${esc(u.id)}">${esc(u.name)}</option>`).join('')}</select>`;
  el.querySelectorAll('.tag i').forEach(i => i.onclick = () => { S.owners = S.owners.filter(o => o.id !== i.parentNode.dataset.id); renderOwners(); });
  $('#addOwner').onchange = e => { const u = users.find(x => x.id === e.target.value); if (u) S.owners.push(u); renderOwners(); };
}

function renderIdentifiers() {
  const el = $('#identifiers');
  el.innerHTML = S.identifiers.map(o => `<span class="tag" data-id="${esc(o.id)}">${esc(o.name)}<i>×</i></span>`).join('') +
    `<select id="addIdentifier" style="width:auto;min-height:40px;padding:8px 36px 8px 14px;border-radius:999px;font-size:14px" class="ph"><option value="">+ Add person</option>${users.filter(u=>!S.identifiers.find(o=>o.id===u.id)).map(u=>`<option value="${esc(u.id)}">${esc(u.name)}</option>`).join('')}</select>`;
  el.querySelectorAll('.tag i').forEach(i => i.onclick = () => { S.identifiers = S.identifiers.filter(o => o.id !== i.parentNode.dataset.id); renderIdentifiers(); });
  $('#addIdentifier').onchange = e => { const u = users.find(x => x.id === e.target.value); if (u) S.identifiers.push(u); renderIdentifiers(); };
}

function renderContact() {
  const b = $('#contactBody');
  if (S.contact) {
    b.innerHTML = `<div class="picked"><div><b>${esc(S.contact.name)}</b><br><span>${esc([S.contact.company, S.contact.email].filter(Boolean).join(' · '))}</span></div><button type="button" class="link" id="chg">Change</button></div>`;
    $('#chg').onclick = () => { S.contact = null; renderContact(); refresh(); };
    return;
  }
  if (S.newContact) {
    const n = S.nc;
    b.innerHTML = `
      <div id="f-cname"><label class="l">Full name <span class="req">*</span></label><input id="nc-name" autocomplete="off" value="${esc(n.name)}"><div class="err">Add the contact's name</div></div>
      <label class="l">Title <span class="opt">Optional</span></label><input id="nc-title" autocomplete="off" placeholder="e.g. Marketing Director" value="${esc(n.title)}">
      <div class="row"><div><label class="l">Company</label><input id="nc-company" autocomplete="off" value="${esc(n.company)}"></div>
      <div id="f-phone"><label class="l">Phone <span class="req">*</span></label><input id="nc-phone" type="tel" inputmode="tel" autocomplete="off" value="${esc(n.phone)}"><div class="err">Add a phone number</div></div></div>
      <div id="f-email"><label class="l">Email <span class="req">*</span></label><input id="nc-email" type="email" inputmode="email" autocomplete="off" value="${esc(n.email)}"><div class="err">Add a valid email</div></div>
      <p class="hint" style="margin:10px 0 0">Vertical & Type are taken from the deal above.</p>
      <button type="button" class="link" id="back" style="margin-top:14px">← Search existing contacts instead</button>`;
    ['name','title','company','phone','email'].forEach(k => $('#nc-'+k).oninput = e => { const prev = S.nc[k]; S.nc[k] = e.target.value; if (k==='company' && (!S.company || S.company === prev)) { S.company = e.target.value; $('#company').value = S.company; } refresh(); });
    $('#back').onclick = () => { S.newContact = false; renderContact(); refresh(); };
    return;
  }
  b.innerHTML = `<div id="f-contact"><label class="l">Search existing contact <span class="req">*</span></label>
    <input id="q" placeholder="Name, company, or email" autocomplete="off" enterkeyhint="search">
    <div class="err">Pick a contact or add a new one</div><div class="results" id="res"></div></div>
    <button type="button" class="btn ghost" id="nc" style="margin-top:14px">+ New contact</button>`;
  let t, seq = 0;
  $('#q').oninput = e => {
    clearTimeout(t); const q = e.target.value.trim();
    if (q.length < 2) { $('#res').innerHTML = ''; return; }
    t = setTimeout(async () => {
      const my = ++seq; $('#res').innerHTML = `<p class="hint">Searching…</p>`;
      try {
        const r = (await api('search', {q})).results; if (my !== seq) return;
        $('#res').innerHTML = r.length ? r.map((c,i)=>`<button type="button" class="res" data-i="${i}"><b>${esc(c.name)}</b><span>${esc([c.company,c.email].filter(Boolean).join(' · ') || 'No company or email')}</span></button>`).join('')
          : `<p class="hint">No match. Add them as a new contact.</p>`;
        $('#res').querySelectorAll('.res').forEach(x => x.onclick = () => {
          S.contact = r[+x.dataset.i];
          if (!S.company && S.contact.company) { S.company = S.contact.company; $('#company').value = S.company; }
          renderContact(); refresh();
        });
      } catch(err) { if (err.message !== 'auth') $('#res').innerHTML = `<p class="hint">${esc(err.message)}</p>`; }
    }, 300);
  };
  $('#nc').onclick = () => { S.newContact = true; const q = $('#q').value.trim(); if (q && !q.includes('@')) S.nc.name = q; else if (q.includes('@')) S.nc.email = q; renderContact(); refresh(); };
}

function refreshProspect() {
  const P = S.p;
  if ($('#owners') && (!$('#owners').children.length || $('#owners').dataset.n != S.owners.length)) { renderOwners(); $('#owners').dataset.n = S.owners.length; }
  if ($('#sName')) $('#sName').textContent = P.company.trim() || 'New prospect';
  const kv = [['Contact', P.name.trim() || 'Not set'], ['Vertical', P.vertical || 'Not set'], ['Type', P.type || 'Not set'], ['Lead source', P.source || 'Not set'],
    ['Status', P.status || 'New Prospect'], ['BD', S.owners.length ? S.owners.map(o=>o.name).join(', ') : 'Not set']];
  if ($('#sKv')) $('#sKv').innerHTML = kv.map(([k,v]) => `<div class="kv"><span>${k}</span><span>${esc(v)}</span></div>`).join('');
  const ok = {'f-pcompany': () => !!P.company.trim(), 'f-pvertical': () => !!P.vertical,
    'f-pemail': () => !P.email.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(P.email.trim())};
  document.querySelectorAll('.bad').forEach(el => { if (ok[el.id] && ok[el.id]()) el.classList.remove('bad'); });
}

function refresh() {
  if (S.mode === 'prospect') return refreshProspect();
  if (!S.descManual) { S.desc = S.services.join(' & '); const d = $('#desc'); if (d && document.activeElement !== d) d.value = S.desc; }
  if (!S.nameManual) {
    const parts = [S.company.trim(), S.desc.trim()].filter(Boolean);
    S.name = parts.length ? parts.join(' | ') + ' - ' + S.month : '';
    const n = $('#name'); if (n && document.activeElement !== n) n.value = S.name;
  }
  $('#auto').classList.toggle('hidden', !S.nameManual);
  // services button
  $('#msBtn').innerHTML = S.services.length ? S.services.map(s=>`<span class="tag" data-v="${esc(s)}">${esc(s)}<i>×</i></span>`).join('') : `<span class="ph">Select services</span>`;
  document.querySelectorAll('.ms-opt').forEach(o => o.classList.toggle('on', S.services.includes(o.dataset.v)));
  if (!$('#owners').children.length || $('#owners').dataset.n != S.owners.length) { renderOwners(); $('#owners').dataset.n = S.owners.length; }
  if (!$('#identifiers').children.length || $('#identifiers').dataset.n != S.identifiers.length) { renderIdentifiers(); $('#identifiers').dataset.n = S.identifiers.length; }
  // summary
  const contactName = S.contact ? S.contact.name : (S.newContact && S.nc.name ? S.nc.name + ' (new)' : 'Not set');
  $('#sName').textContent = S.name || 'Company | Deal Description - Month Year';
  const kv = [['Contact', contactName], ['Vertical', S.vertical || 'Not set'], ['Type', S.coType || 'Not set'], ['Lead source', S.source || 'Not set'], ['Stage', S.stage],
    ['Rank', RANK_SHORT[S.rank] || 'Not set'], ['Value', S.value ? '$' + Number(String(S.value).replace(/[^\d.]/g,'')).toLocaleString() : 'Not set']];
  $('#sKv').innerHTML = kv.map(([k,v]) => `<div class="kv"><span>${k}</span><span>${esc(v)}</span></div>`).join('');
  // clear errors once fixed
  const ok = {'f-cname': () => !!S.nc.name.trim(), 'f-contact': () => !!S.contact, 'f-name': () => !!S.name.trim(), 'f-source': () => !!S.source, 'f-vertical': () => !!S.vertical,
    'f-email': () => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(S.nc.email.trim()), 'f-phone': () => !!S.nc.phone.trim()};
  document.querySelectorAll('.bad').forEach(el => { if (ok[el.id] && ok[el.id]()) el.classList.remove('bad'); });
}

function validate() {
  const bad = [];
  const set = (id, ok) => { const el = $('#'+id); if (el) el.classList.toggle('bad', !ok); if (!ok) bad.push(id); };
  if (S.newContact) {
    set('f-cname', !!S.nc.name.trim());
    set('f-email', /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(S.nc.email.trim()));
    set('f-phone', !!S.nc.phone.trim());
  } else set('f-contact', !!S.contact);
  set('f-name', !!S.name.trim());
  set('f-vertical', !!S.vertical);
  set('f-source', !!S.source);
  if (bad.length) $('#'+bad[0]).scrollIntoView({behavior:'smooth', block:'center'});
  return !bad.length;
}

function validateProspect() {
  const bad = [];
  const set = (id, ok) => { const el = $('#'+id); if (el) el.classList.toggle('bad', !ok); if (!ok) bad.push(id); };
  set('f-pcompany', !!S.p.company.trim());
  set('f-pvertical', !!S.p.vertical);
  if (S.p.email.trim()) set('f-pemail', /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(S.p.email.trim()));
  if (bad.length) $('#'+bad[0]).scrollIntoView({behavior:'smooth', block:'center'});
  return !bad.length;
}

async function submitProspect() {
  if (!validateProspect()) return;
  const btns = [$('#submit'), $('#submit2')];
  btns.forEach(b => { b.disabled = true; b.textContent = 'Saving…'; });
  $('#alert').style.display = 'none';
  try {
    const r = await api('submit', {
      mode: 'prospect',
      prospect: { company: S.p.company.trim(), name: S.p.name.trim(), title: S.p.title.trim(), email: S.p.email.trim(), phone: S.p.phone.trim(),
        vertical: S.p.vertical, type: S.p.type, source: S.p.source, status: S.p.status, dealName: S.p.dealName.trim() },
      owners: S.owners.map(o => o.id), note: S.note, creator: me ? me.id : null
    });
    renderDone(r);
  } catch(e) {
    if (e.message === 'auth') return;
    $('#alert').textContent = 'Not saved: ' + e.message; $('#alert').style.display = 'block';
    $('#alert').scrollIntoView({behavior:'smooth', block:'center'});
    btns.forEach(b => { b.disabled = false; b.textContent = 'Add Prospect'; });
  }
}

async function submit() {
  if (S.mode === 'prospect') return submitProspect();
  if (!validate()) return;
  const btns = [$('#submit'), $('#submit2')];
  btns.forEach(b => { b.disabled = true; b.textContent = 'Saving…'; });
  $('#alert').style.display = 'none';
  const value = String(S.value).replace(/[^\d.]/g, '');
  try {
    const r = await api('submit', {
      contact: S.contact ? {id: S.contact.id} : {new: S.nc},
      deal: {name: S.name.trim(), company: S.company.trim(), property: S.property.trim(), vertical: S.vertical, coType: S.coType, source: S.source, services: S.services, stage: S.stage, rank: S.rank,
        type: S.type, value: value === '' ? null : value, probability: S.probability, closeDate: S.closeDate || null},
      owners: S.owners.map(o => o.id), identifiers: S.identifiers.map(o => o.id), note: S.note,
      creator: me ? me.id : null
    });
    renderDone(r);
  } catch(e) {
    if (e.message === 'auth') return;
    $('#alert').textContent = 'Not saved: ' + e.message; $('#alert').style.display = 'block';
    $('#alert').scrollIntoView({behavior:'smooth', block:'center'});
    btns.forEach(b => { b.disabled = false; b.textContent = 'Add Deal'; });
  }
}

function renderDone(r) {
  const isP = r.mode === 'prospect';
  $('#app').innerHTML = `<div class="center"><div class="card">
    <div class="check"><svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M5 12l5 5 9-10"/></svg></div>
    <h2 style="justify-content:center">${isP ? 'Prospect added' : 'Deal added'}</h2>
    <p class="hint" style="margin:-6px 0 4px">${esc(isP ? (S.p.company || 'New prospect') : S.name)}</p>
    ${(!isP && r.deduped) ? `<div class="note">That email already existed, so the deal was linked to the existing contact.</div>` : ''}
    <a class="btn ghost" href="${esc(r.url)}" target="_blank" rel="noopener" style="display:flex;align-items:center;justify-content:center;text-decoration:none;margin:20px 0 10px;border-radius:12px">Open in monday</a>
    <button class="btn pri" id="again">Add another</button></div></div>`;
  $('#again').onclick = () => { const m = S.mode; S = fresh(); S.mode = m; renderForm(); window.scrollTo(0,0); };
}

CFG.authed ? boot() : renderPin();
