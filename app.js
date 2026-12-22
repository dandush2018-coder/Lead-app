'use strict';
/* הלידים הפלצנים – אפליקציית לידים לדניאל ושלו */
const SUPA_URL = 'https://wkomnfjhznzsnldynuzd.supabase.co';
const SUPA_KEY = 'sb_publishable_58D5ltNJwxqJXBv5_e7IyA_QvSwe6z6';
const sb = supabase.createClient(SUPA_URL, SUPA_KEY, { auth: { persistSession: true, autoRefreshToken: true } });

const GOALS = { msg: 80, call: 30 };
const NICHE = { org: 'מארגנות בתים', dog: 'מאלפי כלבים', clean: 'ניקיון אחרי שיפוץ' };
const STAGES = [
  ['new', 'חדש'], ['contacted', 'פניתי'], ['called', 'התקשרתי'], ['talk', 'שיחה מלאה'],
  ['sales', 'שיחת מכירה'], ['won', 'סגרתי'], ['lost', 'לא רלוונטי']
];
const STAGE_NAME = Object.fromEntries(STAGES);
const TPL = {
  org: 'היי {שם}, מה קורה?\nאני {אני}, אני עושה פרסום באינסטגרם ובפייסבוק לעסקים, ועכשיו התחלתי לעבוד גם עם עסקים של סידור וארגון בתים.\nיש לי רעיון איך להביא לך יותר פניות למעברי דירה וסידור בתים. בא לך שנקבע שיחה קצרה השבוע, מתי שנוח לך, ואסביר לך?',
  dog: 'היי {שם}, מה קורה?\nאני {אני}, אני עושה פרסום באינסטגרם ובפייסבוק לעסקים, ועכשיו התחלתי לעבוד גם עם מאלפי כלבים.\nיש לי רעיון איך להביא לך יותר פניות מבעלי גורים וכלבים עם בעיות התנהגות. בא לך שנקבע שיחה קצרה השבוע, מתי שנוח לך, ואסביר לך?',
  clean: 'היי {שם}, מה קורה?\nאני {אני}, אני עושה פרסום באינסטגרם ובפייסבוק לעסקים, ועכשיו התחלתי לעבוד גם עם חברות ניקיון.\nיש לי רעיון איך להביא לך יותר עבודות של ניקיון אחרי שיפוץ וניקיון יסודי. בא לך שנקבע שיחה קצרה השבוע, מתי שנוח לך, ואסביר לך?'
};

const S = { me: null, leads: [], events: [], tab: 'home', stage: 'new', mineOnly: true, range: 'week', loaded: false, niche: 'all', reqs: [] };
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const digits = p => String(p || '').replace(/\D/g, '');
const intl = p => { let d = digits(p); if (d.startsWith('0')) d = '972' + d.slice(1); return d; };
const ICON = {
  phone: '<svg class="ico" viewBox="0 0 24 24"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/></svg>',
  ig: '<svg class="ico" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/></svg>',
  web: '<svg class="ico" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg>',
  wa: '<svg class="ico" viewBox="0 0 24 24"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>'
};

/* ---------- dates (Israel) ---------- */
const ilDay = d => new Date(d).toLocaleDateString('en-CA', { timeZone: 'Asia/Jerusalem' });
const subOf = (l, noNiche) => [l.first_name ? l.biz : null, noNiche ? null : NICHE[l.niche], l.city].filter(Boolean).map(esc).join(' · ');
const today = () => ilDay(Date.now());
const daysAgo = n => ilDay(Date.now() - n * 864e5);
function weekStart() { const d = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Jerusalem' })); d.setDate(d.getDate() - d.getDay()); return ilDay(d.getTime() + 0); }
const hebDate = () => new Date().toLocaleDateString('he-IL', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Asia/Jerusalem' });
function greet() { const h = +new Date().toLocaleString('en-US', { hour: 'numeric', hour12: false, timeZone: 'Asia/Jerusalem' }); return h < 12 ? 'בוקר טוב' : h < 17 ? 'צהריים טובים' : h < 21 ? 'ערב טוב' : 'לילה טוב'; }
function ago(ts) { if (!ts) return ''; const d = ilDay(ts); if (d === today()) return 'היום'; if (d === daysAgo(1)) return 'אתמול'; const n = Math.round((new Date(today()) - new Date(d)) / 864e5); return `לפני ${n} ימים`; }

/* ---------- data ---------- */
async function fetchAll(make) {
  const out = []; for (let from = 0; ; from += 1000) {
    const { data, error } = await make().range(from, from + 999);
    if (error) return { error }; out.push(...data); if (data.length < 1000) return { data: out };
  }
}
async function loadAll() {
  const [l, e] = await Promise.all([
    fetchAll(() => sb.from('leads').select('*').order('created_at', { ascending: true }).order('id')),
    fetchAll(() => sb.from('events').select('*').gte('day', daysAgo(40)).order('at').order('id')),
    sb.from('lead_requests').select('*').gte('created_at', new Date(Date.now() - 7 * 864e5).toISOString()).order('created_at')
  ]).then(([a, b, r]) => { if (!r.error) S.reqs = r.data || []; return [a, b]; });
  if (l.error) { $('#view').innerHTML = `<p class="empty">שגיאה בטעינה: ${esc(l.error.message)}<br><br><button class="btn" onclick="location.reload()">נסה שוב</button></p>`; return; }
  S.leads = l.data; S.events = e.data || []; S.loaded = true; render();
}
let reloadT;
function liveReload() { clearTimeout(reloadT); reloadT = setTimeout(loadAll, 400); }
function applyChange(list, p) {
  const id = (p.new && p.new.id) || (p.old && p.old.id); if (!id) return liveReload();
  const i = S[list].findIndex(x => x.id === id);
  if (p.eventType === 'DELETE') { if (i >= 0) S[list].splice(i, 1); }
  else if (i >= 0) Object.assign(S[list][i], p.new); else S[list].push(p.new);
  clearTimeout(reloadT); reloadT = setTimeout(render, 150);
}
function subscribe() {
  sb.channel('all').on('postgres_changes', { event: '*', schema: 'public', table: 'leads' }, p => applyChange('leads', p))
    .on('postgres_changes', { event: '*', schema: 'public', table: 'events' }, p => applyChange('events', p))
    .on('postgres_changes', { event: '*', schema: 'public', table: 'lead_requests' }, p => {
      const r = p.new; if (r && r.status === 'done' && r.owner === S.me.name) toast(`✓ נוספו ${r.added || 0} לידים חדשים`);
      if (r && r.status === 'failed' && r.owner === S.me.name) toast('החיפוש לא הצליח, נסה שוב מאוחר יותר');
      applyChange('reqs', p);
    })
    .subscribe(st => { if (st === 'SUBSCRIBED' && S.loaded) liveReload(); });
  // after the phone was asleep or the app was in the background a while, refresh everything once
  let hiddenAt = 0;
  document.addEventListener('visibilitychange', () => { if (document.hidden) hiddenAt = Date.now(); else if (hiddenAt && Date.now() - hiddenAt > 60e3) liveReload(); });
}
const byId = id => S.leads.find(l => l.id === id);
const myName = () => S.me.role === 'sender' ? 'דניאל' : S.me.name;

async function logEvent(lead, kind, result) {
  const { data, error } = await sb.from('events').insert({ lead_id: lead.id, kind, result, by_user: S.me.name, for_owner: lead.owner }).select('id').single();
  if (error) throw error;
  return data.id;
}
async function updateLead(id, patch) { const { error } = await sb.from('leads').update(patch).eq('id', id); if (error) throw error; }
/* change a lead + log an event, with undo */
async function act(lead, patch, kind, result, label) {
  const prev = {}; for (const k in patch) prev[k] = lead[k] ?? null;
  Object.assign(lead, patch); render();
  try {
    await updateLead(lead.id, patch);
    const evId = kind ? await logEvent(lead, kind, result) : null;
    if (kind && !S.events.some(x => x.id === evId)) S.events.push({ id: evId, lead_id: lead.id, kind, result, by_user: S.me.name, for_owner: lead.owner, day: today(), at: new Date().toISOString() });
    render();
    toast(`✓ ${label}`, async () => {
      Object.assign(lead, prev); S.events = S.events.filter(x => x.id !== evId); render();
      await updateLead(lead.id, prev); if (evId) await sb.from('events').delete().eq('id', evId);
    });
  } catch (err) { Object.assign(lead, prev); render(); toast('לא נשמר: ' + err.message); }
}

/* ---------- counts ---------- */
function counts(name, from, to = today()) {
  const ev = S.events.filter(e => e.day >= from && e.day <= to);
  return {
    msg: ev.filter(e => e.kind === 'msg' && e.result === 'sent' && e.for_owner === name).length,
    call: ev.filter(e => e.kind === 'call' && e.by_user === name).length,
    talk: ev.filter(e => e.kind === 'call' && e.result === 'talk' && e.by_user === name).length,
    sales: ev.filter(e => (e.result === 'booked' || e.result === 'sales') && e.for_owner === name).length,
    won: ev.filter(e => e.result === 'won' && e.for_owner === name).length
  };
}
const points = c => c.msg + c.call + c.talk * 3 + c.sales * 5 + c.won * 10;
function streak(name) {
  let n = 0; for (let i = 0; i < 60; i++) { const d = daysAgo(i); const has = S.events.some(e => e.day === d && (e.by_user === name || e.for_owner === name)); if (has) n++; else if (i > 0) break; } return n;
}
function callQueue(name) {
  const t = today();
  const q = S.leads.filter(l => l.owner === name && ['new', 'contacted', 'called'].includes(l.stage));
  const rank = l => (l.stage === 'contacted' && l.last_msg_at && ilDay(l.last_msg_at) < t ? 0 : l.stage === 'new' ? 1 : 2) + (l.last_call_at && ilDay(l.last_call_at) === t ? 5 : 0);
  return q.sort((a, b) => rank(a) - rank(b) || (a.attempts || 0) - (b.attempts || 0));
}
function msgQueue(name) { return S.leads.filter(l => l.owner === name && l.stage === 'new' && !l.no_whatsapp); }

/* the name stored in the database stays 'שליו'; on screen and in messages it is 'שלו' */
const nm = n => n === 'שליו' ? 'שלו' : n;
const MY_NICHES = { 'דניאל': ['org', 'clean'], 'שליו': ['dog', 'clean'] };
function openRequest() {
  const ns = MY_NICHES[S.me.name] || Object.keys(NICHE);
  S.rq = S.rq || { niche: ns.includes(S.niche) ? S.niche : ns[0], amount: 40 };
  sheet(`<h2 style="font-size:22px">לידים חדשים</h2>
    <p class="sub">אחפש עסקים אמיתיים עם נייד, בלי כפולים, ואכניס לרשימה שלך. מגיעים תוך שעה בערך.</p>
    <div class="field mt2"><label>נישה</label><div class="chips" style="flex-wrap:wrap;margin:0;padding:0">${ns.map(k => `<button class="chip ${S.rq.niche === k ? 'on' : ''}" data-rqn="${k}">${NICHE[k]}</button>`).join('')}</div></div>
    <div class="field mt2"><label>כמה</label><div class="seg wide">${[20, 40, 60].map(n => `<button class="${S.rq.amount === n ? 'on' : ''}" data-rqa="${n}">${n}</button>`).join('')}</div></div>
    <button class="btn primary lg full mt2" data-rqsend="1">שלח בקשה</button>`);
}
/* niche filter – only shows when there is more than one niche in the list */
function nicheBar(pool) {
  const have = Object.keys(NICHE).filter(k => pool.some(l => l.niche === k));
  if (have.length < 2) { S.niche = 'all'; return ''; }
  if (S.niche !== 'all' && !have.includes(S.niche)) S.niche = 'all';
  const short = { org: 'מארגנות', dog: 'כלבים', clean: 'ניקיון' };
  return `<div class="seg wide mt">${[['all', 'הכל'], ...have.map(k => [k, short[k]])].map(([k, v]) => `<button class="${S.niche === k ? 'on' : ''}" data-niche="${k}">${v}</button>`).join('')}</div>`;
}
const byNiche = list => S.niche === 'all' ? list : list.filter(l => l.niche === S.niche);
/* ---------- views ---------- */
function render() {
  if (!S.me) return;
  const vw = $('#view'); vw.classList.remove('swap'); void vw.offsetWidth; if (S.lastTab !== S.tab) { vw.classList.add('swap'); S.lastTab = S.tab; }
  const tabs = $('#tabs'); tabs.hidden = false;
  const allowed = S.me.role === 'sender' ? ['msgs'] : ['home', 'board', 'msgs', 'reports'];
  if (!allowed.includes(S.tab)) S.tab = allowed[0];
  tabs.querySelectorAll('button').forEach(b => { b.hidden = !allowed.includes(b.dataset.tab); b.classList.toggle('on', b.dataset.tab === S.tab); });
  if (!S.loaded) { $('#view').innerHTML = '<p class="empty">טוען…</p>'; return; }
  const a = document.activeElement;
  if (a && $('#view').contains(a) && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) { S.dirty = true; return; }
  S.dirty = false;
  const v = { home: viewHome, board: viewBoard, msgs: viewMsgs, reports: viewReports }[S.tab]();
  $('#view').innerHTML = v;
  const det = $('#addBox'); if (det) { det.open = !!S.addOpen; det.ontoggle = () => S.addOpen = det.open; }
}

function leadCard(l, big) {
  return `<div class="card mt">
    <button class="between" data-open="${l.id}" style="all:unset;display:flex;justify-content:space-between;width:100%;gap:8px;cursor:pointer">
      <div style="display:flex;flex-direction:column;gap:2px;min-width:0"><b style="font-size:18px;font-weight:500">${esc(l.first_name || l.biz)}</b><span class="sub" style="font-size:14px">${subOf(l)}</span></div>
      <span class="pill line" style="align-self:flex-start">${esc(STAGE_NAME[l.stage])}</span>
    </button>
    <div class="row mt">
      <a class="btn primary" style="flex:1" href="tel:${digits(l.phone)}" data-call="${l.id}">${ICON.phone}התקשר</a>
      <a class="btn" style="flex:1" href="https://wa.me/${intl(l.phone)}" target="_blank" rel="noopener">וואטסאפ</a>
      ${l.ig ? `<a class="btn icon" href="${esc(igUrl(l.ig))}" target="_blank" rel="noopener" aria-label="אינסטגרם">${ICON.ig}</a>` : ''}
    </div></div>`;
}
function igUrl(v) { v = String(v || '').trim(); const h = v.replace(/^@/, '').replace(/^(https?:\/\/)?(www\.)?instagram\.com\//i, '').split(/[/?\s]/)[0]; return /^[\w.]{1,30}$/.test(h) ? 'https://www.instagram.com/' + h + '/' : ''; }
function webUrl(v) { v = String(v || '').trim(); if (!v) return ''; if (!/^https?:\/\//i.test(v)) v = 'https://' + v; return /^https:\/\//i.test(v) || /^http:\/\//i.test(v) ? v : ''; }

function viewHome() {
  const n = S.me.name, c = counts(n, today()), y = counts(n, daysAgo(1), daysAgo(1));
  const ws = weekStart(), me = points(counts(n, ws));
  const other = n === 'דניאל' ? 'שליו' : 'דניאל', them = points(counts(other, ws));
  const max = Math.max(me, them, 1), lead = me === them ? 'שוויון' : nm(me > them ? n : other) + ' +' + Math.abs(me - them);
  const next = callQueue(n)[0]; const st = streak(n);
  return `<div class="between"><span class="date">${hebDate()}</span>${st > 1 ? `<span class="pill acc">רצף: ${st} ימים</span>` : ''}</div>
  <h1>${greet()}, ${esc(nm(n))}</h1>
  <p class="sub">אתמול: ${y.msg} פניות, ${y.call} שיחות${y.sales ? `, ${y.sales} שיחות מכירה` : ''}.</p>
  <div class="card mt2">
    <div class="between" style="align-items:flex-end"><div><div class="sub" style="font-size:13px;margin:0">פניות היום</div><div class="big">${c.msg}</div></div><span class="sub" style="font-size:14px">מתוך ${GOALS.msg}</span></div>
    <div class="bar mt"><i style="width:${Math.min(100, c.msg / GOALS.msg * 100)}%"></i></div>
    <div class="grid3 mt">
      <div class="mini"><div class="l">שיחות</div><div class="v">${c.call}<small>/${GOALS.call}</small></div></div>
      <div class="mini"><div class="l">שיחות מלאות</div><div class="v">${c.talk}</div></div>
      <div class="mini"><div class="l">שיחות מכירה</div><div class="v" style="color:var(--acc)">${c.sales}</div></div>
    </div></div>
  <div class="card mt stack">
    <div class="between" style="font-size:14px;font-weight:600"><span>מי מוביל השבוע</span><span style="color:var(--acc)">${esc(lead)}</span></div>
    <div class="race"><span>${esc(nm(n))}</span><div class="bar"><i style="width:${me / max * 100}%"></i></div><b>${me}</b></div>
    <div class="race"><span>${esc(nm(other))}</span><div class="bar"><i style="width:${them / max * 100}%;background:#6a6a70"></i></div><b>${them}</b></div>
  </div>
  <div class="between mt2"><h2>הליד הבא</h2><a href="#" data-tab-go="board" style="font-size:14px;font-weight:600">כל הלידים</a></div>
  ${next ? leadCard(next) : '<p class="empty">אין לידים בתור לשיחה ✨</p>'}`;
}

function viewBoard() {
  const base = S.mineOnly ? S.leads.filter(l => l.owner === S.me.name) : S.leads;
  const bar = nicheBar(base), pool = byNiche(base);
  const chips = STAGES.map(([k, v]) => `<button class="chip ${S.stage === k ? 'on' : ''}" data-stage="${k}">${v} <small>${pool.filter(l => l.stage === k).length}</small></button>`).join('');
  const list = pool.filter(l => l.stage === S.stage).sort((a, b) => (b.updated_at || '').localeCompare(a.updated_at || '')).slice(0, 150);
  return `<div class="between"><h1>לוח</h1><div class="seg"><button class="${S.mineOnly ? 'on' : ''}" data-mine="1">שלי</button><button class="${S.mineOnly ? '' : 'on'}" data-mine="0">כולם</button></div></div>
  ${bar}<div class="chips mt2">${chips}</div>
  <div class="list mt">${list.map(l => `<button class="leadrow" data-open="${l.id}"><span class="av">${esc((l.first_name || l.biz || '?').trim()[0])}</span><span class="lr-main"><b>${esc(l.first_name || l.biz)}</b><span>${esc(l.first_name ? l.biz : NICHE[l.niche] || '')}${l.city ? ' · ' + esc(l.city) : ''}</span></span><span class="lr-side">${S.mineOnly ? ago(l.updated_at) : esc(nm(l.owner))}</span></button>`).join('') || '<p class="empty">אין כאן לידים</p>'}</div>`;
}

function fillTpl(l) { return (TPL[l.niche] || TPL.org).replace('{אני}', nm(l.owner)).replace('{שם}', (l.first_name || '').trim()).replace(/היי\s*,/, 'היי,'); }
function viewMsgs() {
  const owner = myName(), all = msgQueue(owner), bar = nicheBar(all), q = byNiche(all), c = counts(owner, today());
  const top = q.slice(0, 30);
  const open = (S.reqs || []).filter(r => r.owner === owner && (r.status === 'pending' || r.status === 'working'));
  const reqCard = S.me.role === 'sender' ? '' : open.length
    ? open.map(r => `<div class="card mt between"><div><b style="font-weight:500">🔍 מחפש ${r.amount} לידים · ${({ org: "מארגנות", dog: "כלבים", clean: "ניקיון" })[r.niche]}</b><div class="sub" style="font-size:13px">${r.status === 'working' ? 'החיפוש רץ עכשיו' : 'יגיעו תוך שעה בערך'}</div></div>${r.status === 'pending' ? `<button class="btn" style="height:38px" data-rqcancel="${r.id}">ביטול</button>` : ''}</div>`).join('')
    : `<button class="btn full mt" data-rqopen="1">🔍 בקש לידים חדשים</button>`;
  return `<div class="between"><h1>פניות</h1><span class="pill acc">${c.msg} היום</span></div>
  <p class="sub">${q.length} מחכים להודעה${S.me.role === 'sender' ? ' · בשביל דניאל' : ''}</p>
  ${reqCard}${bar}<div class="list mt2">${top.map(l => `<div class="card"><div class="between"><div style="min-width:0"><b style="font-size:17px;font-weight:500">${esc(l.first_name || l.biz)}</b><div class="sub" style="font-size:13px">${subOf(l, S.niche !== 'all' || !bar)}</div>${l.note ? `<div class="sub" style="font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(l.note)}</div>` : ''}</div></div>
    <div class="row mt"><a class="btn primary" style="flex:1" href="https://wa.me/${intl(l.phone)}?text=${encodeURIComponent(fillTpl(l))}" target="_blank" rel="noopener" data-sent="${l.id}">${ICON.wa}שלח</a><button class="btn" data-nowa="${l.id}">אין וואטסאפ</button></div></div>`).join('') || '<p class="empty">אין לידים לשליחה. הוסיפו לידים למטה 👇</p>'}</div>
  ${S.me.role !== 'sender' ? `<details class="card mt2" id="addBox"><summary style="font-weight:500;cursor:pointer;color:var(--soft)">＋ הוספת לידים ידנית</summary>
    <p class="sub" style="font-size:13px">כל ליד בשורה: שם העסק, עיר, טלפון, אינסטגרם (אם יש). כפולים מדלגים לבד.</p>
    <select id="addNiche" class="mt">${Object.entries(NICHE).map(([k, v]) => `<option value="${k}" ${S.niche === k ? 'selected' : ''}>${v}</option>`).join('')}</select>
    <textarea id="addText" class="mt" rows="5" placeholder="אילוף בכיף, חולון, 050-1234567, @ilufbekef"></textarea>
    <button class="btn primary full mt" data-add="1">הוסף לרשימה שלי</button></details>` : ''}`;
}

function viewReports() {
  const from = S.range === 'week' ? weekStart() : daysAgo(29);
  const ev = S.events.filter(e => e.day >= from);
  const sum = { msg: 0, call: 0, talk: 0, sales: 0, won: 0 };
  for (const n of ['דניאל', 'שליו']) { const c = counts(n, from); for (const k in sum) sum[k] += c[k]; }
  const max = Math.max(sum.msg, sum.call, 1);
  const row = (lab, v) => `<div class="race"><span>${lab}</span><div class="bar"><i style="width:${Math.max(v ? 2 : 0, v / max * 100)}%"></i></div><b>${v}</b></div>`;
  const reply = sum.msg ? (sum.sales / sum.msg * 100).toFixed(1) : '0';
  const income = S.leads.filter(l => l.stage === 'won' && l.deal_amount && ilDay(l.updated_at) >= from).reduce((a, l) => a + +l.deal_amount, 0);
  const niche = Object.entries(NICHE).map(([k, v]) => { const n = ev.filter(e => (e.result === 'booked' || e.result === 'sales') && byId(e.lead_id)?.niche === k).length; return `<div class="kv"><span>${v}</span><b>${n}</b></div>`; }).join('');
  const ppl = ['דניאל', 'שליו'].map(n => { const c = counts(n, from); return `<div class="card"><b>${nm(n)}</b><div class="kv"><span>פניות</span><b>${c.msg}</b></div><div class="kv"><span>שיחות</span><b>${c.call}</b></div><div class="kv"><span>שיחות מלאות</span><b>${c.talk}</b></div><div class="kv"><span>שיחות מכירה</span><b>${c.sales}</b></div><div class="kv"><span>סגירות</span><b>${c.won}</b></div></div>`; }).join('');
  return `<div class="between"><h1>דוחות</h1><div class="seg"><button class="${S.range === 'week' ? 'on' : ''}" data-range="week">שבוע</button><button class="${S.range === 'month' ? 'on' : ''}" data-range="month">חודש</button></div></div>
  <div class="card mt2"><div style="font-weight:600;font-size:14px;margin-bottom:14px">הדרך ללקוח – ${S.range === 'week' ? 'השבוע' : '30 יום'}</div>
  <div class="funnel">${row('פניות', sum.msg)}${row('שיחות', sum.call)}${row('שיחות מלאות', sum.talk)}${row('שיחות מכירה', sum.sales)}${row('סגרנו', sum.won)}</div></div>
  <div class="grid2 mt"><div class="card"><div class="sub" style="font-size:12px;margin:0">פנייה ← שיחת מכירה</div><div style="font-size:26px;font-weight:600">${reply}%</div></div><div class="card"><div class="sub" style="font-size:12px;margin:0">הכנסות</div><div style="font-size:26px;font-weight:600;color:var(--acc)">${income.toLocaleString('he-IL')} ₪</div></div></div>
  <div class="card mt"><div style="font-weight:600;font-size:14px">שיחות מכירה לפי נישה</div>${niche}</div>
  <div class="grid2 mt">${ppl}</div>
  <p class="empty" style="margin-top:28px;font-size:13px">מחובר כ${esc(nm(S.me.name))} · גרסה ${VERSION} · <a href="#" id="logout">יציאה</a></p>`;
}

/* ---------- lead sheet ---------- */
function openLead(id) {
  const l = byId(id); if (!l) return;
  const links = [l.ig && igUrl(l.ig) ? `<a class="btn" href="${esc(igUrl(l.ig))}" target="_blank" rel="noopener">${ICON.ig}אינסטגרם</a>` : '', l.site && webUrl(l.site) ? `<a class="btn" href="${esc(webUrl(l.site))}" target="_blank" rel="noopener">${ICON.web}אתר</a>` : '',
    `<a class="btn" href="https://www.google.com/search?q=${encodeURIComponent(l.biz + ' ' + (l.city || ''))}" target="_blank" rel="noopener">${ICON.web}גוגל</a>`].join('');
  sheet(`<span class="date">${esc(NICHE[l.niche] || '')}${l.city ? ' · ' + esc(l.city) : ''}</span>
  <h1>${esc(l.first_name || l.biz)}</h1><div style="color:var(--soft)">${esc(l.first_name ? l.biz : '')}</div>
  ${l.first_name ? '' : `<div class="row mt"><input type="text" id="fname" placeholder="שם פרטי של בעל העסק"><button class="btn" data-fname="${l.id}">שמור</button></div>`}
  <div class="row mt" style="flex-wrap:wrap">${links}</div>
  <a class="btn primary lg full mt" href="tel:${digits(l.phone)}" data-call="${l.id}">${ICON.phone}התקשר · <span dir="ltr">${esc(l.phone)}</span></a>
  <div class="row mt">${l.stage === 'new' && !l.no_whatsapp ? `<a class="btn" style="flex:1" href="https://wa.me/${intl(l.phone)}?text=${encodeURIComponent(fillTpl(l))}" target="_blank" rel="noopener" data-sent="${l.id}">שלח פנייה</a>` : ''}<a class="btn" style="flex:1" href="https://wa.me/${intl(l.phone)}" target="_blank" rel="noopener">צ'אט בוואטסאפ</a></div>
  ${l.stage === 'contacted' ? `<button class="btn full mt" style="border-color:var(--acc);color:var(--acc)" data-booked="${l.id}">ענה להודעה – נקבעה שיחת מכירה</button>` : ''}
  <div class="field mt2"><label>שלב</label><div class="chips" style="flex-wrap:wrap;margin:0;padding:0">${STAGES.map(([k, v]) => `<button class="chip ${l.stage === k ? 'on' : ''}" data-setstage="${k}" data-id="${l.id}">${v}</button>`).join('')}</div></div>
  ${l.stage === 'won' ? `<div class="field mt"><label for="deal">סכום העסקה (₪)</label><input type="number" id="deal" inputmode="numeric" value="${esc(l.deal_amount ?? '')}" data-deal="${l.id}"></div>` : ''}
  <div class="field mt"><label for="note">הערה</label><textarea id="note" data-note="${l.id}" placeholder="למשל: עובד לבד, רוב הלקוחות מהמלצות">${esc(l.note || '')}</textarea></div>
  <div class="card mt" style="padding:4px 14px"><div class="kv"><span>אחראי</span><b>${esc(nm(l.owner))}</b></div><div class="kv"><span>ניסיונות חיוג</span><b>${l.attempts || 0}</b></div><div class="kv"><span>טלפון</span><b dir="ltr">${esc(l.phone)}</b></div></div>`);
}

function afterCall(id) {
  const l = byId(id); if (!l) return;
  sheet(`<h2 style="font-size:22px;font-weight:600">איך הייתה השיחה עם ${esc(l.first_name || l.biz)}?</h2>
  <p class="sub" style="font-size:14px;margin-bottom:10px">לחיצה אחת – וממשיכים לליד הבא.</p>
  <div class="stack">
    <button class="btn primary lg" data-res="talk" data-id="${id}">שיחה מלאה – התקדמנו</button>
    <button class="btn lg" data-res="noans" data-id="${id}">לא ענה</button>
    <button class="btn lg" data-res="callback" data-id="${id}">ביקש שאחזור אליו</button>
    <button class="btn lg danger" data-res="no" data-id="${id}">לא רלוונטי</button>
    <button class="btn" style="border:0;color:var(--mute)" data-close="1">עוד לא התקשרתי – סגור</button>
  </div>`);
}

/* iPhone ignores overflow:hidden on the page, so pin the page in place while a panel is open */
let lockY = null;
function lockPage() {
  if (lockY !== null) return; lockY = scrollY;
  Object.assign(document.body.style, { position: 'fixed', top: -lockY + 'px', left: '0', right: '0', width: '100%' });
}
function unlockPage() {
  if (lockY === null) return; const y = lockY; lockY = null;
  Object.assign(document.body.style, { position: '', top: '', left: '', right: '', width: '' }); scrollTo(0, y);
}
let sheetT;
function sheet(html) {
  const w = $('#sheet'), fresh = w.hidden;
  w.innerHTML = `<div class="sheet${fresh ? ' in' : ''}" role="dialog" aria-modal="true"><div class="grab-zone"><div class="grab"></div></div>${html}</div>`;
  clearTimeout(sheetT); w.hidden = false; w.classList.remove('out'); w.style.background = '';
  lockPage(); dragSheet(w.firstElementChild);
}
function closeSheet(fast) {
  const w = $('#sheet'); if (w.hidden) return;
  const done = () => { w.hidden = true; w.innerHTML = ''; w.classList.remove('out'); unlockPage(); };
  if (fast) return done();
  w.classList.add('out'); clearTimeout(sheetT); sheetT = setTimeout(done, 220);
}
$('#sheet').addEventListener('touchmove', e => { if (e.target.id === 'sheet' && e.cancelable) e.preventDefault(); }, { passive: false });
/* swipe the panel down to close, like a real app */
function dragSheet(el) {
  let y0 = null, dy = 0, t0 = 0, fromTop = false;
  el.addEventListener('touchstart', e => {
    fromTop = el.scrollTop <= 0 || !!e.target.closest('.grab-zone');
    if (!fromTop || e.target.closest('input,textarea,select')) { y0 = null; return; }
    y0 = e.touches[0].clientY; dy = 0; t0 = Date.now(); el.style.transition = 'none';
  }, { passive: true });
  el.addEventListener('touchmove', e => {
    if (y0 === null) return;
    dy = e.touches[0].clientY - y0;
    if (dy <= 0) { el.style.transform = ''; return; }
    if (e.cancelable) e.preventDefault();
    el.style.transform = `translateY(${dy}px)`;
    el.parentElement.style.background = `rgba(0,0,0,${Math.max(0, .6 - dy / 800)})`;
  }, { passive: false });
  el.addEventListener('touchend', () => {
    if (y0 === null) return; y0 = null;
    const fast = dy > 40 && dy / (Date.now() - t0) > .5;
    el.style.transition = 'transform .22s ease-out';
    if (dy > el.offsetHeight * .25 || fast) { el.style.transform = 'translateY(100%)'; el.parentElement.style.background = 'rgba(0,0,0,0)'; setTimeout(() => closeSheet(true), 200); }
    else { el.style.transform = ''; el.parentElement.style.background = ''; }
  });
}
let toastT;
function toast(msg, undo) {
  const t = $('#toast'); t.innerHTML = `<span>${esc(msg)}</span>${undo ? '<button>בטל</button>' : ''}`; t.hidden = false;
  if (undo) t.querySelector('button').onclick = () => { t.hidden = true; undo(); };
  clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, undo ? 6000 : 3500);
}
function celebrate() { const d = document.createElement('div'); d.className = 'confetti'; d.innerHTML = '<div>🎉</div>'; document.body.appendChild(d); setTimeout(() => d.remove(), 1000); }

/* ---------- actions ---------- */
const RES = {
  talk: { stage: 'talk', label: 'שיחה מלאה' }, noans: { stage: 'called', label: 'לא ענה' },
  callback: { stage: 'called', label: 'יחזור אליו' }, no: { stage: 'lost', label: 'לא רלוונטי' }
};
let pendingCall = null;
document.addEventListener('click', async e => {
  const t = e.target.closest('[data-tab],[data-tab-go],[data-niche],[data-rqopen],[data-rqn],[data-rqa],[data-rqsend],[data-rqcancel],[data-stage],[data-mine],[data-range],[data-open],[data-call],[data-sent],[data-nowa],[data-res],[data-close],[data-setstage],[data-booked],[data-fname],[data-add]');
  if (e.target.id === 'logout') { e.preventDefault(); await sb.auth.signOut(); location.reload(); return; }
  if (!t) { if (e.target.id === 'sheet') closeSheet(); return; }
  const d = t.dataset;
  if (d.tab || d.tabGo) { e.preventDefault(); S.tab = d.tab || d.tabGo; scrollTo(0, 0); render(); return; }
  if (d.niche) { S.niche = d.niche; render(); return; }
  if (d.rqopen) { openRequest(); return; }
  if (d.rqn) { S.rq.niche = d.rqn; openRequest(); return; }
  if (d.rqa) { S.rq.amount = +d.rqa; openRequest(); return; }
  if (d.rqsend) {
    const { data, error } = await sb.from('lead_requests').insert({ owner: S.me.name, niche: S.rq.niche, amount: S.rq.amount, created_by: S.me.name }).select().single();
    if (error) return toast('לא נשלח: ' + error.message);
    if (!S.reqs.some(r => r.id === data.id)) S.reqs.push(data); closeSheet(); toast('✓ הבקשה נשלחה'); render(); return;
  }
  if (d.rqcancel) { await sb.from('lead_requests').delete().eq('id', d.rqcancel); S.reqs = S.reqs.filter(r => r.id !== d.rqcancel); render(); return; }
  if (d.stage) { S.stage = d.stage; render(); return; }
  if (d.mine) { S.mineOnly = d.mine === '1'; render(); return; }
  if (d.range) { S.range = d.range; render(); return; }
  if (d.open) { openLead(d.open); return; }
  if (d.call) { pendingCall = { id: d.call, at: Date.now() }; try { localStorage.setItem('pendingCall', JSON.stringify(pendingCall)); } catch (_) {} closeSheet(); return; }
  if (d.sent) { const l = byId(d.sent); if (l && l.stage === 'new') { pendingMsg = { id: l.id, at: Date.now() }; try { localStorage.setItem('pendingMsg', JSON.stringify(pendingMsg)); } catch (_) {} } closeSheet(); return; }
  if (d.nowa) { const l = byId(d.nowa); act(l, { no_whatsapp: true }, null, null, 'סומן: אין וואטסאפ'); return; }
  if (d.close) { closeSheet(); return; }
  if (d.res) {
    const l = byId(d.id), r = RES[d.res]; closeSheet();
    await act(l, { stage: r.stage, attempts: (l.attempts || 0) + 1, last_call_at: new Date().toISOString() }, 'call', d.res, r.label);
    if (d.res === 'talk') celebrate(); return;
  }
  if (d.booked) { const l = byId(d.booked); closeSheet(); await act(l, { stage: 'sales' }, 'msg', 'booked', 'נקבעה שיחת מכירה'); celebrate(); return; }
  if (d.setstage) {
    const l = byId(d.id), s = d.setstage; if (l.stage === s) return;
    if (s === 'new') { const gone = S.events.filter(e => e.lead_id === l.id && e.kind === 'msg' && e.result === 'sent'); S.events = S.events.filter(e => !gone.includes(e)); await sb.from('events').delete().eq('lead_id', l.id).eq('kind', 'msg').eq('result', 'sent'); }
    const res = s === 'won' ? 'won' : s === 'sales' ? 'sales' : s === 'lost' ? 'lost' : null;
    await act(l, { stage: s }, res ? 'stage' : null, res, 'עבר ל' + STAGE_NAME[s]);
    if (s === 'won' || s === 'sales') celebrate();
    openLead(l.id); return;
  }
  if (d.fname) { const v = $('#fname').value.trim(); if (!v) return; const l = byId(d.fname); await act(l, { first_name: v }, null, null, 'השם נשמר'); openLead(l.id); return; }
  if (d.add) { addLeads(); return; }
});
document.addEventListener('focusout', () => setTimeout(() => { if (S.dirty) render(); }, 50));
document.addEventListener('change', async e => {
  const el = e.target;
  if (el.dataset.note) { const l = byId(el.dataset.note); if ((l.note || '') !== el.value) { l.note = el.value; await updateLead(l.id, { note: el.value }).catch(err => toast('לא נשמר: ' + err.message)); toast('✓ ההערה נשמרה'); } }
  if (el.dataset.deal) { const l = byId(el.dataset.deal); const v = el.value === '' ? null : +el.value; l.deal_amount = v; await updateLead(l.id, { deal_amount: v }).catch(err => toast('לא נשמר: ' + err.message)); toast('✓ הסכום נשמר'); }
});
/* after returning from the phone app: ask what happened */
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible') return;
  let p = pendingCall; if (!p) { try { p = JSON.parse(localStorage.getItem('pendingCall') || 'null'); } catch (_) {} }
  if (p && Date.now() - p.at > 2500 && Date.now() - p.at < 3 * 3600e3) { pendingCall = null; try { localStorage.removeItem('pendingCall'); } catch (_) {} afterCall(p.id); }
  let m = pendingMsg; if (!m) { try { m = JSON.parse(localStorage.getItem('pendingMsg') || 'null'); } catch (_) {} }
  if (m && Date.now() - m.at > 1500 && Date.now() - m.at < 3 * 3600e3) { pendingMsg = null; try { localStorage.removeItem('pendingMsg'); } catch (_) {} askSent(m.id); }
});
let pendingMsg = null;
function askSent(id) {
  const l = byId(id); if (!l || l.stage !== 'new') return;
  const t = $('#toast'); clearTimeout(toastT);
  t.innerHTML = `<span>נשלח ל${esc(l.first_name || l.biz)}?</span><div class="row" style="gap:6px"><button data-q="no">לא</button><button data-q="nowa">אין וואטסאפ</button><button data-q="yes" class="acc">נשלח ✓</button></div>`;
  t.classList.add('ask'); t.hidden = false;
  t.querySelectorAll('[data-q]').forEach(b => b.onclick = () => {
    t.hidden = true; t.classList.remove('ask'); const q = b.dataset.q;
    if (q === 'yes') act(l, { stage: 'contacted', last_msg_at: new Date().toISOString() }, 'msg', 'sent', 'נספרה פנייה');
    if (q === 'nowa') act(l, { no_whatsapp: true }, null, null, 'סומן: אין וואטסאפ');
  });
}

async function addLeads() {
  const niche = $('#addNiche').value, rows = $('#addText').value.split(/\n+/).map(x => x.trim()).filter(Boolean).slice(0, 300);
  const have = new Set(S.leads.map(l => digits(l.phone).slice(-9)));
  const out = []; let dup = 0, bad = 0;
  for (const r of rows) {
    const parts = r.split(/\s*[,|\t;]\s*/).map(x => x.trim()).filter(Boolean);
    const pi = parts.findIndex(p => { const n = digits(p).length; return n >= 9 && n <= 12 && !/instagram|@/i.test(p); });
    if (pi < 0) { bad++; continue; }
    let d = digits(parts[pi]); if (d.startsWith('972')) d = '0' + d.slice(3); if (!d.startsWith('0')) d = '0' + d;
    if (have.has(d.slice(-9))) { dup++; continue; }
    const ii = parts.findIndex((p, i) => i !== pi && /instagram\.com|^@/i.test(p));
    const rest = parts.filter((_, i) => i !== pi && i !== ii);
    const biz = (rest[0] || '').replace(/^(\d{1,3}[.)]\s*|[-•*]\s*)/, '').trim(); if (!biz) { bad++; continue; }
    have.add(d.slice(-9));
    out.push({ biz, city: rest[1] || null, phone: d.length === 10 ? d.slice(0, 3) + '-' + d.slice(3) : d.slice(0, 2) + '-' + d.slice(2), niche, owner: S.me.name, ig: ii >= 0 ? parts[ii] : null });
  }
  if (out.length) { const { error } = await sb.from('leads').insert(out); if (error) return toast('שגיאה: ' + error.message); $('#addText').value = ''; await loadAll(); }
  toast(`נוספו ${out.length}${dup ? ` · ${dup} כבר היו` : ''}${bad ? ` · ${bad} שורות לא תקינות` : ''}`);
}

/* ---------- login ---------- */
function viewLogin(msg = '') {
  $('#tabs').hidden = true;
  $('#view').innerHTML = `<div class="login"><div class="logo">ל</div><h1>הלידים הפלצנים</h1><p class="sub">של דניאל ושלו</p>
  <div class="field"><label for="em">אימייל</label><input type="email" id="em" autocomplete="email" inputmode="email"></div>
  <div class="field"><label for="pw">סיסמה</label><input type="password" id="pw" autocomplete="current-password"></div>
  <button class="btn primary lg full" id="loginBtn">כניסה</button>
  <button class="btn full" id="signupBtn">פעם ראשונה? הרשמה</button>
  <p class="sub" id="lmsg" style="font-size:14px">${esc(msg)}</p></div>`;
  $('#loginBtn').onclick = async () => { const { error } = await sb.auth.signInWithPassword({ email: $('#em').value.trim(), password: $('#pw').value }); if (error) $('#lmsg').textContent = error.message.includes('confirm') ? 'צריך קודם לאשר את המייל שקיבלת.' : 'אימייל או סיסמה לא נכונים.'; };
  $('#signupBtn').onclick = async () => { const em = $('#em').value.trim(), pw = $('#pw').value; if (pw.length < 6) return $('#lmsg').textContent = 'סיסמה של לפחות 6 תווים.'; const { error } = await sb.auth.signUp({ email: em, password: pw, options: { emailRedirectTo: location.href.split('#')[0] } }); $('#lmsg').textContent = error ? error.message : 'נשלח אליך מייל אישור. לוחצים עליו, חוזרים לכאן ונכנסים.'; };
}
async function boot(session) {
  if (!session) return viewLogin();
  const { data, error } = await sb.from('members').select('*').ilike('email', session.user.email).maybeSingle();
  if (error || !data) { viewLogin(`המייל ${session.user.email} עוד לא מורשה. תבקש מדניאל להוסיף אותו.`); await sb.auth.signOut(); return; }
  S.me = data; S.tab = data.role === 'sender' ? 'msgs' : 'home'; render(); await loadAll(); subscribe();
}
let booted = false;
// never call supabase inside the auth callback directly (it locks) – defer with setTimeout
sb.auth.onAuthStateChange((ev, session) => { if (ev === 'SIGNED_IN' && !booted) { booted = true; setTimeout(() => boot(session), 0); } if (ev === 'SIGNED_OUT') { booted = false; S.me = null; } });
sb.auth.getSession().then(({ data }) => { if (!booted) { booted = !!data.session; setTimeout(() => boot(data.session), 0); } });
const VERSION = 13;
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => { r.update(); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') r.update(); }); }).catch(() => {});
  let reloaded = false; navigator.serviceWorker.addEventListener('controllerchange', () => { if (!reloaded && navigator.serviceWorker.controller) { reloaded = true; location.reload(); } });
}
