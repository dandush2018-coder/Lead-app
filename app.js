'use strict';
/* הלידים הפלצנים – אפליקציית לידים לדניאל ושלו */
const SUPA_URL = 'https://wkomnfjhznzsnldynuzd.supabase.co';
const SUPA_KEY = 'sb_publishable_58D5ltNJwxqJXBv5_e7IyA_QvSwe6z6';
const sb = supabase.createClient(SUPA_URL, SUPA_KEY, { auth: { persistSession: true, autoRefreshToken: true } });

const GOALS = { msg: 80, call: 30 };
const NICHE = { org: 'מארגנות בתים', dog: 'מאלפי כלבים', clean: 'ניקיון אחרי שיפוץ', ther: 'מטפלים רגשיים וזוגיים', coach: 'מאמני כושר', diet: 'דיאטניות ותזונאיות', fin: 'יועצי משכנתאות' };
const STAGES = [
  ['new', 'חדש'], ['contacted', 'פניתי'], ['called', 'התקשרתי'], ['talk', 'שיחה מלאה'],
  ['sales', 'שיחת מכירה'], ['won', 'סגרתי'], ['lost', 'לא רלוונטי']
];
const STAGE_NAME = Object.fromEntries(STAGES);
const TPL = {
  org: 'היי {שם}, מה קורהה? קוראים לי {אני}, ואני עוזר לעסקים בפרסום ומתעסק עכשיו גם בעסקים של סידור בתים. יש לי רעיון איך להביא לך יותר פניות ולקוחות למעברי דירה, מתאים לך שנדבר בשיחה כמה דקות השבוע?',
  dog: 'היי {שם}, מה קורהה? קוראים לי {אני}, ואני עוזר לעסקים בפרסום ומתעסק עכשיו גם בעסקים של אילוף כלבים. יש לי רעיון איך להביא לך יותר פניות ולקוחות מבעלי גורים וכלבים עם בעיות התנהגות, מתאים לך שנדבר בשיחה כמה דקות השבוע?',
  clean: 'היי {שם}, מה קורהה? קוראים לי {אני}, ואני עוזר לעסקים בפרסום ומתעסק עכשיו גם בעסקים של ניקיון. יש לי רעיון איך להביא לך יותר פניות ולקוחות לניקיון אחרי שיפוץ וניקיון יסודי, מתאים לך שנדבר בשיחה כמה דקות השבוע?',
  /* אושר על ידי דניאל 27.12.2026 */
  ther: 'היי {שם}, מה קורה? אני {אני}.\nאני עובד עם יקיר מוכתר, הוא 7 שנים במכירות ומלווה היום עצמאים בשיווק ובמכירות.\n\nאנחנו פונים עכשיו למטפלים שכבר יש להם מטופלים ורוצים לגדול, שיגיעו יותר פניות ושיותר מהן יהפכו למטופלים.\n\nיקיר עושה שיחות אבחון בלי עלות, עוברים ביחד על איך מגיעים אליך מטופלים היום ורואים מה אפשר לשפר.\n\nאצלך רוב המטופלים מגיעים מהמלצות, או גם מהאינטרנט?',
  /* אושר על ידי דניאל 27.12.2026 */
  coach: 'היי {שם}, מה קורה? אני {אני}.\nאני עובד עם יקיר מוכתר, הוא 7 שנים במכירות ומלווה היום עצמאים בשיווק ובמכירות.\n\nאנחנו פונים עכשיו למאמני כושר שכבר יש להם מתאמנים ורוצים לגדול, שיגיעו יותר פניות ושיותר מהן יהפכו למתאמנים.\n\nיקיר עושה שיחות אבחון בלי עלות, עוברים ביחד על איך מגיעים אליך מתאמנים היום ורואים מה אפשר לשפר.\n\nאצלך רוב המתאמנים מגיעים מהמלצות, או גם מהאינסטגרם?',
  /* 28.12.2026, לבקשת דניאל */
  diet: 'היי {שם}, מה קורה? אני {אני}.\nאני עובד עם יקיר מוכתר, הוא 7 שנים במכירות ומלווה היום עצמאים בשיווק ובמכירות.\n\nאנחנו פונים עכשיו לדיאטניות ותזונאיות שכבר יש להן מטופלים ורוצות לגדול, שיגיעו יותר פניות מהתוכן שהן מעלות ושיותר מהן יהפכו למטופלים.\n\nיקיר עושה שיחות אבחון בלי עלות, עוברים ביחד על איך מגיעים אלייך מטופלים היום ורואים מה אפשר לשפר.\n\nאצלך רוב המטופלים מגיעים מהמלצות, או גם מהאינסטגרם?',
  /* 2.1.2027, אושר על ידי דניאל */
  fin: 'היי {שם}, מה קורה? אני {אני}.\nאני עובד עם יקיר מוכתר, הוא 7 שנים במכירות ומלווה היום עצמאים בשיווק ובמכירות.\n\nאנחנו פונים עכשיו ליועצי משכנתאות שכבר יש להם לקוחות ורוצים לגדול, שיגיעו יותר פניות ושיותר מהן יהפכו ללקוחות.\n\nיקיר עושה שיחות אבחון בלי עלות, עוברים ביחד על איך מגיעים אליך לקוחות היום ורואים מה אפשר לשפר.\n\nאצלך רוב הלקוחות מגיעים מהמלצות, או גם מהאינסטגרם?'
};

/* שלו only: 3 wordings of the dog message, used in turn, to learn which one works best. The one sent is kept in leads.hook (v1/v2/v3) */
const DOG_V = [
  TPL.dog,
  'היי {שם}, מה נשמע? אני {אני}, עוזר לעסקים בפרסום, ועכשיו גם למאלפי כלבים. חשבתי על דרך להביא לך יותר פניות מבעלי גורים ומבעלי כלבים עם בעיות התנהגות. בא לך שנדבר כמה דקות השבוע ואסביר?',
  'היי {שם}, קוראים לי {אני} ואני מתעסק בפרסום לעסקים של אילוף כלבים. יש לי רעיון איך יותר בעלי כלבים באזור שלך יגיעו אליך. אפשר להתקשר אליך השבוע לכמה דקות?'
];
/* שלו only: dog boarding and dog groomers. Saved as niche 'dog' with a note that starts with 'תחום: פנסיון' / 'תחום: מספרה'. Each has its own message (kept in leads.hook as v4 / v5) */
const PET_V = [
  ['פנסיון', 'פנסיונים', 'היי {שם}, מה קורהה? קוראים לי {אני}, ואני עוזר לעסקים בפרסום ומתעסק עכשיו גם בפנסיונים לכלבים. יש לי רעיון איך להביא לך יותר הזמנות מבעלי כלבים שנוסעים לחופשה, גם בתקופות השקטות, מתאים לך שנדבר בשיחה כמה דקות השבוע?'],
  ['מספרה', 'מספרות', 'היי {שם}, מה קורהה? קוראים לי {אני}, ואני עוזר לעסקים בפרסום ומתעסק עכשיו גם במספרות כלבים. יש לי רעיון איך להביא לך יותר לקוחות קבועים מהאזור שלך, שחוזרים לתספורת כל כמה שבועות, מתאים לך שנדבר בשיחה כמה דקות השבוע?']
];
const petOf = l => PET_V.findIndex(p => (l.note || '').startsWith('תחום: ' + p[0]));
const MY_V = [...DOG_V, ...PET_V.map(p => p[2])];

const S = { me: null, leads: [], events: [], tab: 'msgs', stage: 'new', mineOnly: true, range: 'week', loaded: false, niche: 'all', reqs: [] };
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
const subOf = (l, noNiche) => [l.first_name ? l.biz : null, noNiche ? null : NICHE[l.niche], l.city].filter(Boolean).map(esc).join(', ');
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
  ]).then(([a, b, r]) => { S.reqsOk = !r.error; if (!r.error) S.reqs = r.data || []; return [a, b]; });
  if (l.error) { $('#view').innerHTML = `<p class="empty">הלידים לא נטענו. לבדוק שיש אינטרנט.<br><br><button class="btn" onclick="location.reload()">נסה שוב</button></p>`; return; }
  S.leads = l.data; S.events = e.data || []; S.loaded = true; render(); autoRefill();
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
      const r = p.new; if (r && r.status === 'done' && r.owner === myName()) toast(`נוספו ${r.added || 0} לידים חדשים`);
      if (r && r.status === 'failed' && r.owner === myName()) toast('החיפוש לא הצליח, נסה שוב מאוחר יותר');
      applyChange('reqs', p);
    })
    .subscribe(st => { if (st === 'SUBSCRIBED' && S.loaded) liveReload(); });
  // after the phone was asleep or the app was in the background a while, refresh everything once
  let hiddenAt = 0;
  document.addEventListener('visibilitychange', () => { if (document.hidden) hiddenAt = Date.now(); else if (hiddenAt && Date.now() - hiddenAt > 60e3) liveReload(); });
}
const byId = id => S.leads.find(l => l.id === id);
const myName = () => S.me.role === 'sender' ? 'דניאל' : S.me.name;
const otherName = () => S.me.name === 'דניאל' ? 'שליו' : 'דניאל';
const viewName = () => S.me.role === 'sender' ? 'דניאל' : (S.who === 'other' ? otherName() : S.me.name);
const whoBar = () => S.me.role === 'sender' ? '' : `<div class="seg wide mt">${[['me', 'שלי'], ['other', 'של ' + nm(otherName())]].map(([k, v]) => `<button class="${(S.who || 'me') === k ? 'on' : ''}" data-who="${k}">${v}</button>`).join('')}</div>`;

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
    toast(`${label}`, async () => {
      Object.assign(lead, prev); S.events = S.events.filter(x => x.id !== evId); render();
      await updateLead(lead.id, prev); if (evId) await sb.from('events').delete().eq('id', evId);
    });
  } catch (err) { Object.assign(lead, prev); render(); toast('לא נשמר. לבדוק שיש אינטרנט ולנסות שוב'); }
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
/* personal settings of שלו only: his own message and call lists show just dog trainers. Daniel's screens never change */
const ONLY_NICHE = { 'שליו': 'dog' };
const myNiche = () => ONLY_NICHE[S.me.name];
/* דניאל (וגם החבר ששולח בשמו): בוחר בין מסדרות למטפלים. כל הרשימות שלו מראות רק את הנישה שנבחרה */
const DAN_NICHES = ['org', 'ther', 'coach', 'diet', 'fin'];
const danView = () => myName() === 'דניאל' && viewName() === 'דניאל';
S.dn = (() => { try { const v = localStorage.getItem('dn'); return DAN_NICHES.includes(v) ? v : 'org'; } catch (e) { return 'org'; } })();
const inMyNiche = l => l.owner === 'דניאל' && myName() === 'דניאל' ? l.niche === S.dn : (!myNiche() || l.owner !== S.me.name || l.niche === myNiche());
const nicheBar = () => danView() ? `<div class="seg wide mt">${DAN_NICHES.map(k => `<button class="${S.dn === k ? 'on' : ''}" data-dn="${k}">${{ org: 'מסדרות', ther: 'מטפלים', coach: 'מאמנים', diet: 'דיאטניות', fin: 'משכנתאות' }[k]}</button>`).join('')}</div>` : '';
const isTher = l => ['ther', 'coach', 'diet', 'fin'].includes(l.niche); /* לידים של יקיר: הזום והעמלה אצלו */
/* שלו only: keep his list full. Under 60 ready leads → ask for 40 more by itself, at most once in 3 hours; if the last search found almost nothing, wait a day */
const age = r => Date.now() - new Date(r.created_at);
const stuck = r => r.status === 'working' && age(r) > 3 * 36e5;
async function autoRefill() {
  const niche = myNiche(); if (!niche || !S.reqsOk || S.refilling || msgQueue(S.me.name).length >= 60) return;
  const mine = S.reqs.filter(r => r.owner === S.me.name && r.niche === niche);
  if (mine.some(r => r.status === 'pending' || age(r) < 3 * 36e5 || (r.status === 'done' && (r.added || 0) < 10 && age(r) < 24 * 36e5))) return;
  S.refilling = true;
  const { data, error } = await sb.from('lead_requests').insert({ owner: S.me.name, niche, amount: 40, created_by: S.me.name }).select().single();
  S.refilling = false;
  if (!error && data) { if (!S.reqs.some(r => r.id === data.id)) S.reqs.push(data); render(); }
}
function callQueue(name) {
  const t = today();
  const q = S.leads.filter(l => l.owner === name && inMyNiche(l) && !igOnly(l) && ['new', 'contacted', 'called'].includes(l.stage));
  /* דניאל: בשיחות רק מי שלא קיבל הודעה. קודם בלי וואטסאפ, אחר כך מי שלא ענה לשיחה, ואז חדשים */
  if (name === 'דניאל') {
    const r = l => (l.no_whatsapp ? 0 : l.stage === 'called' ? 1 : 2) + (l.last_call_at && ilDay(l.last_call_at) === t ? 10 : 0);
    return q.filter(l => !l.last_msg_at && l.stage !== 'contacted').sort((a, b) => r(a) - r(b) || (a.attempts || 0) - (b.attempts || 0));
  }
  // got a message (not today) → no answer before → message sent today → never contacted; anyone already called today goes last
  const rank = l => (l.stage === 'contacted' ? (l.last_msg_at && ilDay(l.last_msg_at) === t ? 2 : 0) : l.stage === 'called' ? 1 : 3) + (l.last_call_at && ilDay(l.last_call_at) === t ? 10 : 0);
  return q.sort((a, b) => rank(a) - rank(b) || (a.attempts || 0) - (b.attempts || 0));
}
/* שלו only: just the calls for today – up to the daily goal, less what he already called. New leads wait in the messages list, and whoever got a message today waits for tomorrow */
function todayCalls(name) {
  const t = today(), was = ts => ts && ilDay(ts) === t, ans = new Set(S.events.filter(e => e.kind === 'msg' && e.result === 'replied').map(e => e.lead_id));
  const rank = l => ans.has(l.id) ? 0 : l.no_whatsapp ? 1 : l.stage === 'called' ? 3 : 2;
  const q = callQueue(name).filter(l => !was(l.last_call_at) && (ans.has(l.id) || l.no_whatsapp || l.stage === 'called' || (l.last_msg_at && !was(l.last_msg_at)))).sort((a, b) => rank(a) - rank(b) || (a.attempts || 0) - (b.attempts || 0));
  return q.slice(0, Math.max(0, GOALS.call + (S.moreCalls || 0) - counts(name, t).call));
}
function msgQueue(name) {
  const q = S.leads.filter(l => l.owner === name && inMyNiche(l) && (l.stage === 'new' || l.stage === 'called') && !l.last_msg_at && !l.no_whatsapp);
  // שלו only: leads with no first name go last, he fills the name in before sending
  if (myNiche() && name === S.me.name) return [...q.filter(l => !noName(l)), ...q.filter(noName)];
  return [...q.filter(l => !igOnly(l)), ...q.filter(igOnly)];
}
/* ליד בלי טלפון, רק אינסטגרם: ההודעה מועתקת, הפרופיל נפתח, ומדביקים שם */
const igOnly = l => !digits(l.phone) && !!igUrl(l.ig);
const igSend = l => `<a class="btn primary lg" style="flex:1" href="${igUrl(l.ig)}" target="_blank" rel="noopener" data-sent="${l.id}" data-igcopy="1">${ICON.ig}העתק ופתח אינסטגרם</a>`;
const noName = l => isMine(l) && !(l.first_name || '').trim();
const nameBox = l => noName(l) ? `<div class="field mt"><label for="nm-${l.id}">חסר שם. איך קוראים לו או לה?</label><input type="text" id="nm-${l.id}" data-namefor="${l.id}" placeholder="שם פרטי" value="${esc((S.names || {})[l.id] || '')}" autocomplete="off"></div>` : '';

/* the name stored in the database stays 'שליו'; on screen and in messages it is 'שלו' */
const nm = n => n === 'שליו' ? 'שלו' : n;
const SHORT = { org: 'מארגנות', dog: 'כלבים', clean: 'ניקיון', ther: 'מטפלים', coach: 'מאמנים', diet: 'דיאטניות', fin: 'משכנתאות' };
function openRequest() {
  const mine = S.leads.filter(l => l.owner === myName()), most = Object.keys(NICHE).sort((x, y) => mine.filter(l => l.niche === y).length - mine.filter(l => l.niche === x).length)[0];
  S.rq = S.rq || { niche: myNiche() || (myName() === 'דניאל' ? (S.dn === 'fin' ? 'coach' : S.dn) : most) || 'org', amount: 40 };
  sheet(`<h2 class="sh-title">עוד לידים</h2>
    <p class="sub">אחפש עסקים אמיתיים עם נייד ואכניס לרשימה שלך. מגיעים תוך שעה בערך.</p>
    <div class="stack mt2">${Object.keys(NICHE).filter(k => myName() === 'דניאל' ? DAN_NICHES.includes(k) && k !== 'fin' : (!myNiche() || k === myNiche())).map(k => `<button class="btn lg ${S.rq.niche === k ? 'primary' : ''}" data-rqn="${k}">${NICHE[k]}</button>`).join('')}</div>
    <div class="seg wide mt2">${[20, 40, 60].map(n => `<button class="${S.rq.amount === n ? 'on' : ''}" data-rqa="${n}">${n} לידים</button>`).join('')}</div>
    <button class="btn primary lg full mt2" data-rqsend="1">חפש לי</button>`);
}

/* ---------- views ---------- */
function render() {
  if (!S.me) return;
  const vw = $('#view'); vw.classList.remove('swap'); void vw.offsetWidth; 
  const tabs = $('#tabs'), sender = S.me.role === 'sender';
  const allowed = sender ? ['msgs'] : isDan() ? ['msgs', 'calls', 'mine', 'sum'] : ['msgs', 'calls', 'sum'];
  const mt = tabs.querySelector('[data-tab=mine]'); mt.hidden = !isDan(); if (isDan() && S.loaded) { const n = toUpdate().length; mt.querySelector('i').textContent = n || ''; mt.querySelector('i').hidden = !n; }
  if (!allowed.includes(S.tab)) S.tab = allowed[0];
  tabs.hidden = sender; document.body.classList.toggle('notabs', sender);
  tabs.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.tab === S.tab));
  if (!S.loaded) { vw.innerHTML = '<div class="sk" style="width:45%;height:30px"></div><div class="sk"></div><div class="sk"></div><div class="sk"></div>'; return; }
  const a = document.activeElement;
  if (a && vw.contains(a) && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) { S.dirty = true; return; }
  S.dirty = false;
  vw.innerHTML = { msgs: viewMsgs, calls: viewCalls, mine: viewMine, sum: viewSum }[S.tab]();
}
function igUrl(v) { v = String(v || '').trim(); const h = v.replace(/^@/, '').replace(/^(https?:\/\/)?(www\.)?instagram\.com\//i, '').split(/[/?\s]/)[0]; return /^[\w.]{1,30}$/.test(h) ? 'https://www.instagram.com/' + h + '/' : ''; }
const title = l => esc(l.first_name || l.biz);
const igHref = l => igUrl(l.ig) || 'https://www.google.com/search?q=' + encodeURIComponent('site:instagram.com ' + l.biz + ' ' + (l.city || ''));
const igLink = l => `<a class="iglink" href="${igHref(l)}" target="_blank" rel="noopener">${ICON.ig}${igUrl(l.ig) ? 'אינסטגרם' : 'חפש באינסטגרם'}</a>`;
const line2 = l => [l.first_name ? l.biz : null, l.city, SHORT[l.niche]].filter(Boolean).map(esc).join(', ');
const head = (name, done, goal, sub) => `<div class="head"><h1>${name}</h1><div class="count"><b>${done}</b><span>/${goal}</span></div></div>
  <div class="bar"><i style="width:${Math.min(100, done / goal * 100)}%"></i></div>${whoBar()}${nicheBar()}<p class="hint">${sub}</p>`;

const isMine = l => !!myNiche() && l.owner === S.me.name && l.niche === myNiche();
const sentBy = name => S.events.filter(e => e.kind === 'msg' && e.result === 'sent' && e.for_owner === name).length;
/* which wording this lead gets: stays the same while the ones above it are being sent */
function verOf(l) { const pet = petOf(l); if (pet >= 0) return DOG_V.length + pet; const i = msgQueue(l.owner).findIndex(x => x.id === l.id); return (sentBy(l.owner) + Math.max(0, i)) % DOG_V.length; }
/* on a computer: open the WhatsApp app itself, with no extra browser tab */
const fastSend = l => isMine(l) && !/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent) && !(navigator.maxTouchPoints > 1);
const sendUrl = (l, ver) => { const text = encodeURIComponent(fillTpl(l, ver)); return fastSend(l) ? `whatsapp://send?phone=${intl(l.phone)}&text=${text}` : `https://wa.me/${intl(l.phone)}?text=${text}`; };
function sendAttrs(l) {
  const q = `${isMine(l) ? ` data-ver="${verOf(l)}"` : ''} data-sent="${l.id}"`;
  return fastSend(l) ? `href="${sendUrl(l)}"${q}` : `href="${sendUrl(l)}" target="_blank" rel="noopener"${q}`;
}
const verTag = l => isMine(l) ? `<div class="ls">${petOf(l) >= 0 ? 'הודעה ל' + PET_V[petOf(l)][1] : 'גרסה ' + (verOf(l) + 1)}</div>` : '';
/* after a fast send: the lead is already marked as sent; fix it here if it was not */
function lastBar(owner) {
  const l = S.lastSent && byId(S.lastSent.id); if (!l || !isMine(l) || l.owner !== owner || !l.last_msg_at) return '';
  return `<div class="card mt2"><div><b>נרשם שנשלח: ${title(l)}</b></div><div class="row mt"><button class="btn" style="flex:1" data-unsend="${l.id}">לא נשלח</button><button class="btn" style="flex:1" data-unsend="${l.id}" data-nw="1">אין וואטסאפ</button></div></div>`;
}
async function unsend(id, nowa) {
  const l = byId(id), p = S.lastSent; if (!l || !p || p.id !== id) return;
  const evs = S.events.filter(e => e.lead_id === id && e.kind === 'msg' && e.result === 'sent' && new Date(e.at) >= p.at - 6e4).map(e => e.id);
  const patch = { stage: p.stage, last_msg_at: null, hook: null, ...(nowa ? { no_whatsapp: true } : {}) };
  try {
    await updateLead(id, patch);
    if (evs.length) { const { error } = await sb.from('events').delete().in('id', evs); if (error) throw error; }
    Object.assign(l, patch); S.events = S.events.filter(e => !evs.includes(e.id)); S.lastSent = null; $('#toast').hidden = true; render();
  } catch (err) { toast('לא נשמר. לבדוק שיש אינטרנט ולנסות שוב'); }
}
/* summary of שלו: how each wording is doing */
function verStats() {
  if (!myNiche()) return '';
  const rows = MY_V.map((_, i) => {
    const ls = S.leads.filter(l => isMine(l) && l.hook === 'v' + (i + 1)), ids = new Set(ls.map(l => l.id));
    const rep = new Set(S.events.filter(e => ids.has(e.lead_id) && ((e.kind === 'msg' && e.result === 'replied') || e.result === 'booked' || e.result === 'sales' || e.result === 'won')).map(e => e.lead_id)).size;
    return `<div class="kv"><span>${i < DOG_V.length ? 'גרסה ' + (i + 1) : PET_V[i - DOG_V.length][1]}, נשלחו ${ls.length}</span><b>${rep} הגיבו או קבעו${ls.length ? ` (${Math.round(rep / ls.length * 100)}%` : ''}</b></div>`;
  }).join('');
  return `<h2 class="mt2">איזו הודעה עובדת</h2><div class="card mt">${rows}</div>`;
}
const replied = l => S.events.some(e => e.lead_id === l.id && e.kind === 'msg' && e.result === 'replied');

function fillTpl(l, ver = isMine(l) ? verOf(l) : 0) { return (isMine(l) ? MY_V[ver] : TPL[l.niche] || TPL.org).replace('{אני}', nm(l.owner)).replace('{שם}', (l.first_name || '').trim()).replace(/היי\s*,/, 'היי,'); }
function reqBlock(owner, few) {
  if (owner !== myName()) return '';
  const open = (S.reqs || []).filter(r => r.owner === owner && (r.status === 'pending' || r.status === 'working'));
  /* דניאל: הכפתור תמיד מוצג, והחיפושים שרצים מופיעים בשורה קטנה מתחתיו */
  if (!myNiche()) {
    const live = open.filter(r => !stuck(r));
    const lines = live.map(r => `<div class="between mt"><span class="sub">מחפש ${r.amount} ${SHORT[r.niche]}, ${r.status === 'working' ? 'רץ עכשיו' : 'יגיעו תוך שעה בערך'}</span>${r.status === 'pending' ? `<button class="btn" data-rqcancel="${r.id}">ביטול</button>` : ''}</div>`).join('');
    return `<button class="btn lg full mt2" data-rqopen="1">עוד לידים</button>${lines}`;
  }
  const rows = open.filter(r => !stuck(r)).map(r => `<div class="card mt2 between"><div><b>מחפש ${r.amount} לידים, ${SHORT[r.niche]}</b><div class="sub">${r.status === 'working' ? 'החיפוש רץ עכשיו' : 'יגיעו תוך שעה בערך'}</div></div>${r.status === 'pending' ? `<button class="btn" data-rqcancel="${r.id}">ביטול</button>` : ''}</div>`).join('');
  return `${rows}<button class="btn lg full mt2" data-rqopen="1">עוד לידים</button>`;
}
/* who got a message today – tap to see the list */
function sentToday(owner) {
  const ids = [...new Set(S.events.filter(e => e.kind === 'msg' && e.result === 'sent' && e.for_owner === owner && e.day === today()).map(e => e.lead_id))];
  if (!ids.length) return '';
  const rows = S.showSent ? `<div class="list mt">${ids.map(byId).filter(Boolean).map(l => `<button class="leadrow" data-open="${l.id}"><span class="lr-main"><b>${title(l)}</b><span>${line2(l)}</span></span><span class="lr-side"></span></button>`).join('')}</div>` : '';
  return `<button class="btn full mt2" data-showsent="1">שלחת היום ל-${ids.length}, ${S.showSent ? 'הסתר' : 'הצג'}</button>${rows}`;
}
function viewMsgs() {
  const owner = viewName(), q = msgQueue(owner), c = counts(owner, today());
  const cards = q.slice(0, 30).map(l => `<div class="card lead">
      <button class="lead-open" data-open="${l.id}"><div class="lt">${title(l)}</div><div class="ls">${line2(l)}</div>${l.note ? `<div class="ln">${esc(l.note)}</div>` : ''}${verTag(l)}</button>${igOnly(l) ? '' : igLink(l)}${nameBox(l)}
      ${igOnly(l) ? `<div class="row mt">${igSend(l)}<button class="btn lg" data-setstage="lost" data-id="${l.id}">לא מתאים</button></div></div>` : `<div class="row mt"><a class="btn primary lg" style="flex:1" ${sendAttrs(l)}>${ICON.wa}שלח הודעה</a><button class="btn lg" data-nowa="${l.id}">אין וואטסאפ</button></div></div>`}`).join('');
  return `${head('הודעות', c.msg, GOALS.msg, `${q.length} עסקים שעוד לא קיבלו הודעה`)}
  ${reqBlock(owner, q.length < 25)}
  ${sentToday(owner)}${lastBar(owner)}
  ${q.slice(0, 30).some(igOnly) ? '<p class="hint">ליד בלי טלפון: ההודעה מועתקת, ומדביקים אותה בהודעה באינסטגרם.</p>' : ''}
  <div class="list mt2">${cards || '<p class="empty">אין לידים לשליחה כרגע</p>'}</div>`;
}

function callStatus(l) {
  const bits = [];
  if (isMine(l) && replied(l)) bits.push('ענה להודעה');
  if (l.last_msg_at || l.stage === 'contacted') bits.push(`קיבל הודעה${l.last_msg_at ? ' ' + ago(l.last_msg_at) : ''}`);
  else if (l.no_whatsapp) bits.push('אין וואטסאפ');
  else bits.push('עוד לא פנית אליו');
  if (l.attempts) bits.push(`לא ענה${l.attempts > 1 ? ` ×${l.attempts}` : ''}${l.last_call_at ? ', ' + ago(l.last_call_at) : ''}`);
  return bits.join(', ');
}
function callCards(list) {
  return list.map(l => `<div class="card lead"><button class="lead-open" data-open="${l.id}"><div class="lt">${title(l)}</div><div class="ls">${line2(l)}</div><div class="status">${esc(callStatus(l))}</div></button>${igLink(l)}
    <a class="btn primary lg full mt" href="tel:${digits(l.phone)}" data-call="${l.id}">${ICON.phone}התקשר</a></div>`).join('');
}
function searchRows() {
  const t = (S.q || '').trim(); if (!t) return '';
  const d = digits(t), hits = S.leads.filter(l => (l.biz || '').includes(t) || (l.first_name || '').includes(t) || (l.city || '').includes(t) || (d.length >= 3 && digits(l.phone).includes(d))).slice(0, 20);
  return hits.map(l => `<button class="leadrow" data-open="${l.id}"><span class="lr-main"><b>${title(l)}</b><span>${line2(l)}</span></span><span class="lr-side">${esc(STAGE_NAME[l.stage])}</span></button>`).join('') || '<p class="empty">לא נמצא</p>';
}
function viewCalls() {
  const n = viewName(), c = counts(n, today()), own = !!myNiche() && n === S.me.name, q = own ? todayCalls(n) : callQueue(n);
  const left = q.length === 1 ? 'נשארה לך שיחה אחת להיום' : q.length ? `נשארו לך ${q.length} שיחות להיום` : 'אין לך עוד שיחות להיום';
  const none = own && c.call >= GOALS.call ? `<p class="empty">סיימת את השיחות להיום</p><button class="btn lg full mt" data-morecalls="1">תן לי עוד 10</button>` : '<p class="empty">אין למי להתקשר כרגע</p>';
  return `${head('שיחות', c.call, GOALS.call, own ? left : n === 'דניאל' ? `${q.length} עסקים שלא קיבלו הודעה. למעלה – מי שאין לו וואטסאפ` : `${q.length} עסקים להתקשר אליהם. למעלה – מי שקיבל הודעה ולא ענה`)}
  <input type="search" id="q" class="mt2 search" placeholder="מישהו ענה? חפש לפי שם או טלפון" value="${esc(S.q || '')}" autocomplete="off">
  <div id="res" class="list mt">${searchRows()}</div>
  <div id="queue" class="list mt" ${S.q ? 'hidden' : ''}>${callCards(q.slice(0, 30)) || none}</div>`;
}

function viewSum() {
  const n = S.me.name, c = counts(n, today()), ws = weekStart();
  const box = (lab, v, goal, acc) => `<div class="tile${acc ? ' acc' : ''}"><span>${lab}</span><b>${v}${goal ? `<small>/${goal}</small>` : ''}</b></div>`;
  const other = n === 'דניאל' ? 'שליו' : 'דניאל';
  const person = who => { const w = counts(who, ws); return `<div class="card"><div class="pname">${esc(nm(who))}</div>
    <div class="kv"><span>הודעות</span><b>${w.msg}</b></div><div class="kv"><span>שיחות</span><b>${w.call}</b></div><div class="kv"><span>שיחות מכירה</span><b>${w.sales}</b></div><div class="kv"><span>סגירות</span><b>${w.won}</b></div></div>`; };
  const income = S.leads.filter(l => l.stage === 'won' && l.deal_amount && ilDay(l.updated_at) >= ws).reduce((a, l) => a + +l.deal_amount, 0);
  return `<h1>סיכום</h1><p class="hint">${hebDate()}</p>
  <h2 class="mt2">היום</h2>
  <div class="tiles mt">${box('הודעות', c.msg, GOALS.msg)}${box('שיחות', c.call, GOALS.call)}${box('שיחות מכירה', c.sales, 0, true)}${box('סגירות', c.won, 0, true)}</div>
  <h2 class="mt2">השבוע</h2>
  <div class="grid2 mt">${person(n)}${person(other)}</div>
  ${income ? `<div class="card mt between"><span>הכנסות השבוע</span><b style="color:var(--acc);font-size:22px">${income.toLocaleString('he-IL')} ₪</b></div>` : ''}
  ${verStats()}<p class="empty" style="margin-top:28px;font-size:13px">מחובר כ${esc(nm(S.me.name))}, גרסה ${VERSION}, <a href="#" id="logout">יציאה</a></p>`;
}

/* ---------- דניאל בלבד: מי שכבר פנית אליו ---------- */
const isDan = () => S.me && S.me.role !== 'sender' && S.me.name === 'דניאל';
const danLeads = () => S.leads.filter(l => l.owner === 'דניאל');
const toUpdate = () => danLeads().filter(l => l.stage === 'sales' && (!l.meet_at || new Date(l.meet_at) < Date.now())).sort((a, b) => new Date(b.meet_at || 0) - new Date(a.meet_at || 0));
const lastTouch = l => Math.max(...[l.last_msg_at, l.last_call_at].map(x => x ? +new Date(x) : 0));
const meetTxt = ts => { const d = new Date(ts), day = ilDay(ts), n = day === today() ? 'היום' : day === daysAgo(-1) ? 'מחר' : day === daysAgo(1) ? 'אתמול' : d.toLocaleDateString('he-IL', { weekday: 'long', day: 'numeric', month: 'numeric', timeZone: 'Asia/Jerusalem' }); return `${n} ב-${d.toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jerusalem' })}`; };
function reach(l) {
  if (igOnly(l)) return `<a class="btn primary" style="flex:1" href="${igUrl(l.ig)}" target="_blank" rel="noopener" data-touch="${l.id}">${ICON.ig}אינסטגרם</a>`;
  return `<a class="btn primary" style="flex:1" href="tel:${digits(l.phone)}" data-call="${l.id}">${ICON.phone}התקשר</a><a class="btn" style="flex:1" href="https://wa.me/${intl(l.phone)}" target="_blank" rel="noopener" data-touch="${l.id}">${ICON.wa}וואטסאפ</a>`;
}
function mineCard(l) {
  const st = l.stage === 'sales' && l.meet_at ? '' + meetTxt(l.meet_at) : l.stage === 'talk' ? 'דיברתם' + (l.last_call_at ? ' ' + ago(l.last_call_at) : '') : replied(l) ? 'ענה' : l.stage === 'called' ? 'לא ענה' : '' + (l.last_msg_at ? 'קיבל הודעה ' + ago(l.last_msg_at) : 'קיבל הודעה');
  return `<div class="card lead"><button class="lead-open" data-open="${l.id}"><div class="lt">${title(l)}</div><div class="ls">${line2(l)}</div><div class="status">${esc(st)}</div></button>
    <div class="row mt">${reach(l)}</div><button class="btn full mt" data-what="${l.id}">מה קרה איתו?</button></div>`;
}
const updCard = l => `<div class="card lead"><button class="lead-open" data-open="${l.id}"><div class="lt">${title(l)}</div><div class="ls">${line2(l)}</div><div class="status">${l.meet_at ? 'היה ' + esc(meetTxt(l.meet_at)) : 'נקבעה שיחה, בלי שעה'}</div></button>
  <div class="grid2 mt"><button class="btn" data-setstage="won" data-id="${l.id}">סגר</button><button class="btn" data-think="${l.id}">עוד מתלבט</button><button class="btn" data-meet="${l.id}">${l.meet_at ? 'נדחה, מועד חדש' : 'לקבוע שעה'}</button><button class="btn danger" data-setstage="lost" data-id="${l.id}">לא מתאים</button></div></div>`;
function mineRows() {
  const t = (S.mq || '').trim().toLowerCase(), d = digits(t);
  if (t) {
    const hits = danLeads().filter(l => [l.biz, l.first_name, l.city, l.ig].some(x => (x || '').toLowerCase().includes(t.replace(/^@/, ''))) || (d.length >= 3 && digits(l.phone).includes(d))).sort((a, b) => lastTouch(b) - lastTouch(a)).slice(0, 20);
    return (hits.map(l => l.stage === 'new' && !l.last_msg_at || ['won', 'lost'].includes(l.stage) ? `<button class="leadrow" data-open="${l.id}"><span class="lr-main"><b>${title(l)}</b><span>${line2(l)}</span></span><span class="lr-side">${esc(STAGE_NAME[l.stage])}</span></button>` : mineCard(l)).join('') || '<p class="empty">לא נמצא ברשימות שלך</p>') + `<button class="btn full mt" data-newlead="1">+ להוסיף ליד חדש</button>`;
  }
  const upd = toUpdate(), act = danLeads().filter(l => !upd.includes(l) && (['contacted', 'talk', 'sales'].includes(l.stage) || (l.stage === 'called' && lastTouch(l))));
  const next = act.filter(l => l.stage === 'sales').sort((a, b) => new Date(a.meet_at) - new Date(b.meet_at));
  const warm = act.filter(l => l.stage !== 'sales' && (l.stage === 'talk' || replied(l))).sort((a, b) => lastTouch(b) - lastTouch(a));
  const rest = act.filter(l => !next.includes(l) && !warm.includes(l)).sort((a, b) => lastTouch(b) - lastTouch(a)), lim = S.mineLim || 20;
  const sec = (h, list, f = mineCard) => list.length ? `<h2 class="mt2">${h} <span class="n">${list.length}</span></h2><div class="list mt">${list.map(f).join('')}</div>` : '';
  return sec('איך היה?', upd, updCard) + sec('שיחות שנקבעו', next) + sec('ענו או דיברתם', warm)
    + (rest.length ? `<h2 class="mt2">קיבלו הודעה <span class="n">${rest.length}</span></h2><div class="list mt">${rest.slice(0, lim).map(mineCard).join('')}</div>${rest.length > lim ? '<button class="btn full mt" data-minemore="1">להציג עוד</button>' : ''}` : '')
    || '<p class="empty">עוד אין פה אף אחד</p>';
}
const viewMine = () => `<h1>בטיפול</h1><p class="hint">כל מי שכבר פנית אליו. חוזרים מהשיחה, ולוחצים מה קרה.</p>
  <input type="search" id="mq" class="mt search" placeholder="שם, טלפון או אינסטגרם" value="${esc(S.mq || '')}" autocomplete="off"><div id="mres" class="list mt">${mineRows()}</div>`;
/* אחרי וואטסאפ או אינסטגרם, או בלחיצה על "מה קרה איתו?" */
function askWhat(id) {
  const l = byId(id); if (!l) return;
  sheet(`<h2 class="sh-title">מה קרה עם ${title(l)}?</h2><div class="stack mt2">
    <button class="btn primary lg" data-meet="${id}">${isTher(l) ? 'קבענו זום עם יקיר' : 'קבענו שיחת מכירה'}</button>
    ${replied(l) ? '' : `<button class="btn lg" data-replied="${id}">ענה להודעה</button>`}
    <button class="btn lg" data-res="talk" data-id="${id}">דיברנו, עוד לא נקבע</button>
    <button class="btn lg" data-res="noans" data-id="${id}">התקשרתי ולא ענה</button>
    <button class="btn lg danger" data-setstage="lost" data-id="${id}">לא מתאים</button>
    <button class="btn" style="border:0;color:var(--mute)" data-close="1">אין חדש</button></div>`);
}
const localIso = d => new Date(d - new Date(d).getTimezoneOffset() * 6e4).toISOString().slice(0, 16);
function openMeet(id) {
  const l = byId(id); if (!l) return; const t = new Date(); t.setDate(t.getDate() + 1); t.setHours(17, 0, 0, 0);
  const cur = l.meet_at && new Date(l.meet_at) > Date.now() ? +new Date(l.meet_at) : +t;
  sheet(`<h2 class="sh-title">מתי קבעתם עם ${title(l)}?</h2>
  <div class="row mt2">${[['היום', 0], ['מחר', 1], ['מחרתיים', 2]].map(([n, k]) => `<button class="btn" style="flex:1" data-mday="${k}">${n}</button>`).join('')}</div>
  <div class="field mt"><label for="mt">יום ושעה</label><input type="datetime-local" id="mt" value="${localIso(cur)}"></div>
  <button class="btn primary lg full mt2" data-savemeet="${id}">שמירה</button><button class="btn full mt" style="border:0;color:var(--mute)" data-savemeet="${id}" data-notime="1">עוד לא יודעים שעה</button>`);
}
async function saveMeet(id, noTime) {
  const l = byId(id), v = $('#mt').value; if (!noTime && !v) return toast('איזה יום ושעה?');
  const was = l.stage === 'sales', meet_at = noTime ? null : new Date(v).toISOString(); closeSheet();
  await act(l, { stage: 'sales', meet_at }, was ? null : 'stage', was ? null : 'sales', was ? 'המועד נשמר' : 'נקבעה שיחה'); if (!was) celebrate();
}
function openNewLead() {
  $('#toast').hidden = true;
  const t = (S.mq || '').trim(), d = digits(t), isPh = d.length >= 7, isIg = t.startsWith('@'); S.nl = S.nl || S.dn;
  sheet(`<h2 class="sh-title">ליד חדש</h2><p class="hint">למי שכבר דיברת איתו ולא נמצא ברשימה.</p>
  <div class="field mt"><label for="nlN">שם</label><input type="text" id="nlN" value="${isPh || isIg ? '' : esc(t)}" autocomplete="off"></div>
  <div class="field mt"><label for="nlP">טלפון</label><input type="tel" id="nlP" dir="ltr" value="${isPh ? esc(t) : ''}" autocomplete="off"></div>
  <div class="field mt"><label for="nlI">אינסטגרם (אפשר במקום טלפון)</label><input type="text" id="nlI" dir="ltr" autocapitalize="none" placeholder="@" value="${isIg ? esc(t) : ''}" autocomplete="off"></div>
  <div class="seg wide mt">${DAN_NICHES.map(k => `<button class="${S.nl === k ? 'on' : ''}" data-nln="${k}">${SHORT[k]}</button>`).join('')}</div>
  <button class="btn primary lg full mt2" data-savelead="1">הוספה</button>`);
}
async function saveLead() {
  const name = $('#nlN').value.trim(), ig = igUrl($('#nlI').value) ? '@' + igUrl($('#nlI').value).split('/')[3] : null; let p = digits($('#nlP').value); if (p.startsWith('972')) p = '0' + p.slice(3);
  if (!name) return toast('חסר שם'); if (p && !/^05\d{8}$/.test(p)) return toast('הטלפון לא תקין'); if (!p && !ig) return toast('צריך טלפון או אינסטגרם');
  const { data, error } = await sb.from('leads').insert({ biz: name, first_name: name.split(' ')[0], phone: p ? p.slice(0, 3) + '-' + p.slice(3) : null, ig, niche: S.nl, owner: 'דניאל', stage: 'contacted', last_msg_at: new Date().toISOString() }).select();
  if (error) return toast('לא נשמר: ' + error.message); if (!data || !data.length) return toast('הליד הזה כבר קיים. חפש לפי הטלפון או האינסטגרם');
  if (!byId(data[0].id)) S.leads.push(data[0]); S.mq = ''; closeSheet(); render(); toast('נוסף'); setTimeout(() => askWhat(data[0].id), 500);
}

/* ---------- lead sheet ---------- */
function openLead(id) {
  const l = byId(id); if (!l) return;
  const canMsg = ['new', 'called'].includes(l.stage) && !l.last_msg_at && !l.no_whatsapp;
  sheet(`<div class="lt" style="font-size:26px">${title(l)}</div><div class="ls">${line2(l)}</div>
  <div class="ln">${esc(STAGE_NAME[l.stage])}${l.stage === 'sales' && l.meet_at ? ', ' + esc(meetTxt(l.meet_at)) : ''}${l.note ? '. ' + esc(l.note) : ''}</div>
  ${igOnly(l) ? '' : `<a class="btn primary lg full mt2" href="tel:${digits(l.phone)}" data-call="${l.id}">${ICON.phone}התקשר <span dir="ltr">${esc(l.phone)}</span></a>`}
  ${canMsg ? nameBox(l) : ''}<div class="row mt">${igOnly(l) ? (canMsg ? igSend(l) : '') : canMsg ? `<a class="btn lg" style="flex:1" ${sendAttrs(l)}>${ICON.wa}שלח הודעה</a>` : `<a class="btn lg" style="flex:1" href="https://wa.me/${intl(l.phone)}" target="_blank" rel="noopener"${isDan() ? ` data-touch="${l.id}"` : ''}>${ICON.wa}וואטסאפ</a>`}
    <a class="btn lg" style="flex:1" href="https://www.google.com/search?q=${encodeURIComponent(l.biz + ' ' + (l.city || ''))}" target="_blank" rel="noopener">${ICON.web}גוגל</a></div><a class="btn lg full mt" href="${igHref(l)}" target="_blank" rel="noopener">${ICON.ig}${igUrl(l.ig) ? 'אינסטגרם' : 'חפש באינסטגרם'}</a>
  <div class="sh-label">מה קרה?</div>
  <div class="stack">${isMine(l) && l.last_msg_at ? `
    <button class="btn lg ${replied(l) ? 'primary' : ''}" data-replied="${l.id}">ענה להודעה</button>` : ''}
    <button class="btn lg ${l.stage === 'sales' ? 'primary' : ''}" data-setstage="sales" data-id="${l.id}">${isTher(l) ? 'קבענו זום עם יקיר' : 'קבענו שיחת מכירה'}</button>
    <button class="btn lg ${l.stage === 'won' ? 'primary' : ''}" data-setstage="won" data-id="${l.id}">${isTher(l) ? 'יקיר סגר איתו' : 'סגרנו עסקה'}</button>
    <button class="btn lg danger ${l.stage === 'lost' ? 'on' : ''}" data-setstage="lost" data-id="${l.id}">לא רלוונטי</button>
  </div>
  ${l.stage === 'won' ? `<div class="field mt"><label for="deal">${isTher(l) ? 'העמלה שלי (₪)' : 'סכום העסקה (₪)'}</label><input type="number" id="deal" inputmode="numeric" value="${esc(l.deal_amount ?? '')}" data-deal="${l.id}"></div>` : ''}
  <div class="field mt"><label for="note">הערה</label><textarea id="note" rows="2" data-note="${l.id}" placeholder="משהו לזכור על הליד">${esc(l.note || '')}</textarea></div>`);
}

function afterCall(id) {
  const l = byId(id); if (!l) return;
  sheet(`<h2 class="sh-title">איך הלך עם ${title(l)}?</h2>
  <div class="stack mt2">
    <button class="btn primary lg" data-res="sales" data-id="${id}">${isTher(l) ? 'קבענו זום עם יקיר' : 'קבענו שיחת מכירה'}</button>
    <button class="btn lg" data-res="talk" data-id="${id}">דיברנו, לא נקבע</button>
    <button class="btn lg" data-res="noans" data-id="${id}">לא ענה</button>
    <button class="btn lg danger" data-res="no" data-id="${id}">לא רלוונטי</button>
    <button class="btn" style="border:0;color:var(--mute)" data-close="1">עוד לא התקשרתי</button>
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
function celebrate() {}

/* ---------- actions ---------- */
const RES = {
  sales: { stage: 'sales', label: 'נקבעה שיחת מכירה', ev: 'talk' }, talk: { stage: 'talk', label: 'דיברנו' },
  noans: { stage: 'called', label: 'לא ענה' }, no: { stage: 'lost', label: 'לא רלוונטי' }
};
let pendingCall = null;
document.addEventListener('click', async e => {
  const t = e.target.closest('[data-tab],[data-tab-go],[data-who],[data-dn],[data-showsent],[data-niche],[data-rqopen],[data-rqn],[data-rqa],[data-rqsend],[data-rqcancel],[data-stage],[data-mine],[data-range],[data-open],[data-call],[data-sent],[data-nowa],[data-res],[data-close],[data-setstage],[data-booked],[data-fname],[data-add],[data-unsend],[data-replied],[data-morecalls],[data-touch],[data-what],[data-meet],[data-mday],[data-savemeet],[data-think],[data-minemore],[data-newlead],[data-nln],[data-savelead]');
  if (e.target.id === 'logout') { e.preventDefault(); await sb.auth.signOut(); location.reload(); return; }
  if (!t) { if (e.target.id === 'sheet') closeSheet(); return; }
  const d = t.dataset;
  if (d.tab || d.tabGo) { e.preventDefault(); S.tab = d.tab || d.tabGo; try { sessionStorage.setItem('tab', S.tab); } catch (_) {} scrollTo(0, 0); render(); return; }
  if (d.niche) { S.niche = d.niche; render(); return; }
  if (d.who) { S.who = d.who; render(); return; }
  if (d.dn) { S.dn = d.dn; S.rq = null; try { localStorage.setItem('dn', d.dn); } catch (e) {} render(); return; }
  if (d.showsent) { S.showSent = !S.showSent; render(); return; }
  if (d.rqopen) { openRequest(); return; }
  if (d.rqn) { S.rq.niche = d.rqn; openRequest(); return; }
  if (d.rqa) { S.rq.amount = +d.rqa; openRequest(); return; }
  if (d.rqsend) {
    const { data, error } = await sb.from('lead_requests').insert({ owner: myName(), niche: S.rq.niche, amount: S.rq.amount, created_by: S.me.name }).select().single();
    if (error) return toast('לא נשלח: ' + error.message);
    if (!S.reqs.some(r => r.id === data.id)) S.reqs.push(data); closeSheet(); toast('הבקשה נשלחה'); render(); return;
  }
  if (d.rqcancel) { await sb.from('lead_requests').delete().eq('id', d.rqcancel); S.reqs = S.reqs.filter(r => r.id !== d.rqcancel); render(); return; }
  if (d.stage) { S.stage = d.stage; render(); return; }
  if (d.mine) { S.mineOnly = d.mine === '1'; render(); return; }
  if (d.range) { S.range = d.range; render(); return; }
  if (d.touch) { pendingTouch = { id: d.touch, at: Date.now() }; try { localStorage.setItem('pendingTouch', JSON.stringify(pendingTouch)); } catch (_) {} return; }
  if (d.what) { askWhat(d.what); return; }
  if (d.meet) { openMeet(d.meet); return; }
  if (d.mday) { const x = new Date(); x.setDate(x.getDate() + +d.mday); $('#mt').value = localIso(+x).slice(0, 10) + 'T' + ($('#mt').value.slice(11) || '17:00'); return; }
  if (d.savemeet) { await saveMeet(d.savemeet, !!d.notime); return; }
  if (d.think) { await act(byId(d.think), { stage: 'talk', meet_at: null }, null, null, 'עבר ל"ענו או דיברתם"'); return; }
  if (d.minemore) { S.mineLim = (S.mineLim || 20) + 30; render(); return; }
  if (d.newlead) { openNewLead(); return; }
  if (d.nln) { S.nl = d.nln; t.parentNode.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === t)); return; }
  if (d.savelead) { if (t.disabled) return; t.disabled = true; try { await saveLead(); } finally { t.disabled = false; } return; }
  if (d.open) { openLead(d.open); return; }
  if (d.call) { pendingCall = { id: d.call, at: Date.now() }; try { localStorage.setItem('pendingCall', JSON.stringify(pendingCall)); } catch (_) {} closeSheet(); return; }
  if (d.morecalls) { S.moreCalls = Math.max(S.moreCalls || 0, counts(S.me.name, today()).call - GOALS.call) + 10; render(); return; }
  if (d.unsend) { await unsend(d.unsend, !!d.nw); return; }
  if (d.replied) { const l = byId(d.replied); closeSheet(); if (!replied(l)) await act(l, { hook: l.hook ?? null }, 'msg', 'replied', 'נרשם שענה'); return; }
  if (d.igcopy) { try { navigator.clipboard.writeText(fillTpl(byId(d.sent))).then(() => toast('ההודעה הועתקה'), () => toast('לא הועתק')); } catch (_) { toast('לא הועתק'); } }
  if (d.sent && noName(byId(d.sent))) {
    const l = byId(d.sent), box = t.closest('.card.lead,#sheet').querySelector('[data-namefor]'), v = box ? box.value.trim() : '';
    if (!v) { e.preventDefault(); toast('קודם כותבים את השם'); if (box) box.focus(); return; }
    box.blur(); l.first_name = v; if (S.names) delete S.names[l.id]; t.href = sendUrl(l, +d.ver);
    updateLead(l.id, { first_name: v }).catch(err => toast('השם לא נשמר. לבדוק שיש אינטרנט ולנסות שוב'));
  }
  if (d.sent && fastSend(byId(d.sent))) {
    e.preventDefault(); const l = byId(d.sent);
    // a double click must not send to the next lead that just moved up
    if (l.last_msg_at || (S.lastSent && Date.now() - S.lastSent.at < 1200)) return;
    S.lastSent = { id: l.id, at: Date.now(), stage: l.stage }; location.href = t.href; closeSheet();
    act(l, { stage: l.stage === 'new' ? 'contacted' : l.stage, last_msg_at: new Date().toISOString(), hook: 'v' + (+d.ver + 1) }, 'msg', 'sent', 'נספרה פנייה'); return;
  }
  if (d.sent) { const l = byId(d.sent); if (l && ['new', 'called'].includes(l.stage) && !l.last_msg_at) { pendingMsg = { id: l.id, at: Date.now(), ver: d.ver }; try { localStorage.setItem('pendingMsg', JSON.stringify(pendingMsg)); } catch (_) {} } closeSheet(); return; }
  if (d.nowa) { const l = byId(d.nowa); act(l, { no_whatsapp: true }, null, null, 'סומן: אין וואטסאפ'); return; }
  if (d.close) { closeSheet(); return; }
  if (d.res) {
    const l = byId(d.id), r = RES[d.res]; closeSheet();
    await act(l, { stage: r.stage, attempts: (l.attempts || 0) + 1, last_call_at: new Date().toISOString() }, 'call', r.ev || d.res, r.label);
    if (d.res === 'sales') { if (isDan()) setTimeout(() => openMeet(l.id), 900); try { const id = await logEvent(l, 'stage', 'sales'); S.events.push({ id, lead_id: l.id, kind: 'stage', result: 'sales', by_user: S.me.name, for_owner: l.owner, day: today(), at: new Date().toISOString() }); render(); } catch (_) {} celebrate(); }
    return;
  }
  if (d.booked) { const l = byId(d.booked); closeSheet(); await act(l, { stage: 'sales' }, 'msg', 'booked', 'נקבעה שיחת מכירה'); celebrate(); return; }
  if (d.setstage) {
    const l = byId(d.id), s = d.setstage; if (s === 'sales' && isDan()) { openMeet(l.id); return; } if (l.stage === s) return;
    if (s === 'new') { const gone = S.events.filter(e => e.lead_id === l.id && e.kind === 'msg' && e.result === 'sent'); S.events = S.events.filter(e => !gone.includes(e)); await sb.from('events').delete().eq('lead_id', l.id).eq('kind', 'msg').eq('result', 'sent'); }
    const res = s === 'won' ? 'won' : s === 'sales' ? 'sales' : s === 'lost' ? 'lost' : null;
    await act(l, { stage: s, ...(s === 'won' && isTher(l) && l.deal_amount == null ? { deal_amount: 1500 } : {}) }, res ? 'stage' : null, res, { sales: 'נקבעה שיחת מכירה', won: 'סגרתם', lost: 'סומן לא רלוונטי' }[s] || 'עודכן');
    if (s === 'won' || s === 'sales') celebrate();
    if (s === 'won') openLead(l.id); else closeSheet(); return;
  }
  if (d.fname) { const v = $('#fname').value.trim(); if (!v) return; const l = byId(d.fname); await act(l, { first_name: v }, null, null, 'השם נשמר'); openLead(l.id); return; }
  if (d.add) { addLeads(); return; }
});
document.addEventListener('input', e => {
  if (e.target.dataset.namefor) { (S.names = S.names || {})[e.target.dataset.namefor] = e.target.value; return; }
  if (e.target.id === 'mq') { S.mq = e.target.value; $('#mres').innerHTML = mineRows(); return; }
  if (e.target.id !== 'q') return;
  S.q = e.target.value; $('#res').innerHTML = searchRows(); $('#queue').hidden = !!S.q.trim();
});
document.addEventListener('focusout', () => setTimeout(() => { if (S.dirty) render(); }, 50));
document.addEventListener('change', async e => {
  const el = e.target;
  if (el.dataset.note) { const l = byId(el.dataset.note); if ((l.note || '') !== el.value) { l.note = el.value; await updateLead(l.id, { note: el.value }).catch(err => toast('לא נשמר. לבדוק שיש אינטרנט ולנסות שוב'));  } }
  if (el.dataset.deal) { const l = byId(el.dataset.deal); const v = el.value === '' ? null : +el.value; l.deal_amount = v; await updateLead(l.id, { deal_amount: v }).catch(err => toast('לא נשמר. לבדוק שיש אינטרנט ולנסות שוב'));  }
});
/* after returning from the phone app: ask what happened */
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible') return;
  let p = pendingCall; if (!p) { try { p = JSON.parse(localStorage.getItem('pendingCall') || 'null'); } catch (_) {} }
  if (p && Date.now() - p.at > 2500 && Date.now() - p.at < 3 * 3600e3) { pendingCall = null; try { localStorage.removeItem('pendingCall'); } catch (_) {} afterCall(p.id); }
  let w = pendingTouch; if (!w) { try { w = JSON.parse(localStorage.getItem('pendingTouch') || 'null'); } catch (_) {} }
  if (w && Date.now() - w.at > 2500 && Date.now() - w.at < 3 * 3600e3) { pendingTouch = null; try { localStorage.removeItem('pendingTouch'); } catch (_) {} if (S.loaded) askWhat(w.id); }
  let m = pendingMsg; if (!m) { try { m = JSON.parse(localStorage.getItem('pendingMsg') || 'null'); } catch (_) {} }
  if (m && Date.now() - m.at > 1500 && Date.now() - m.at < 3 * 3600e3) { pendingMsg = null; try { localStorage.removeItem('pendingMsg'); } catch (_) {} askSent(m.id, m.ver); }
});
let pendingMsg = null, pendingTouch = null;
function askSent(id, ver) {
  const l = byId(id); if (!l || !['new', 'called'].includes(l.stage) || l.last_msg_at) return;
  const t = $('#toast'); clearTimeout(toastT);
  t.innerHTML = `<span>נשלח ל${esc(l.first_name || l.biz)}?</span><div class="row" style="gap:6px"><button data-q="no">לא</button>${igOnly(l) ? '<button data-q="bad">לא מתאים</button>' : '<button data-q="nowa">אין וואטסאפ</button>'}<button data-q="yes" class="acc">נשלח</button></div>`;
  t.classList.add('ask'); t.hidden = false;
  t.querySelectorAll('[data-q]').forEach(b => b.onclick = () => {
    t.hidden = true; t.classList.remove('ask'); const q = b.dataset.q;
    if (q === 'yes' && !byId(l.id).last_msg_at) act(l, { stage: l.stage === 'new' ? 'contacted' : l.stage, last_msg_at: new Date().toISOString(), ...(ver ? { hook: 'v' + (+ver + 1) } : {}) }, 'msg', 'sent', 'נספרה פנייה');
    if (q === 'bad') act(l, { stage: 'lost' }, 'stage', 'lost', 'סומן לא רלוונטי');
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
  toast(`נוספו ${out.length}${dup ? `, ${dup} כבר היו` : ''}${bad ? `, ${bad} שורות לא תקינות` : ''}`);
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
  S.me = data; try { S.tab = sessionStorage.getItem('tab') || 'msgs'; } catch (_) { S.tab = 'msgs'; } render(); await loadAll(); subscribe();
}
let booted = false;
// never call supabase inside the auth callback directly (it locks) – defer with setTimeout
sb.auth.onAuthStateChange((ev, session) => { if (ev === 'SIGNED_IN' && !booted) { booted = true; setTimeout(() => boot(session), 0); } if (ev === 'SIGNED_OUT') { booted = false; S.me = null; } });
sb.auth.getSession().then(({ data }) => { if (!booted) { booted = !!data.session; setTimeout(() => boot(data.session), 0); } });
const VERSION = 43;
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => { r.update(); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') r.update(); }); }).catch(() => {});
  let reloaded = false; navigator.serviceWorker.addEventListener('controllerchange', () => { if (!reloaded && navigator.serviceWorker.controller) { reloaded = true; location.reload(); } });
}
