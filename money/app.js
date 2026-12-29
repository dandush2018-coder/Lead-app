/* הכסף שלי – כל אחד רואה רק את הכסף שלו (RLS לפי המשתמש) */
const VERSION = 4;
const SUPA_URL = 'https://wkomnfjhznzsnldynuzd.supabase.co';
const SUPA_KEY = 'sb_publishable_58D5ltNJwxqJXBv5_e7IyA_QvSwe6z6';
const sb = supabase.createClient(SUPA_URL, SUPA_KEY, { auth: { persistSession: true, autoRefreshToken: true, storageKey: 'money-auth' } });

const OUT = [['super','🛒','סופר'],['food','🍔','אוכל בחוץ'],['transport','⛽','דלק ותחבורה'],['fun','🎉','בילויים'],['clothes','👕','בגדים'],['gym','💪','כושר'],['phone','📱','טלפון'],['home','🏠','בית'],['tools','🧰','כלים לעסק'],['subs','🔁','מנויים'],['gifts','🎁','מתנות'],['other','📦','אחר']];
const IN = [['haircut','💈','תספורות'],['work','💼','משכורת'],['agency','📣','סוכנות'],['yakir','🤝','עמלות'],['gift','🎁','מתנה'],['other','💰','אחר']];
const catOf = (kind, k) => (kind === 'in' ? IN : OUT).find(c => c[0] === k) || ['other', kind === 'in' ? '💰' : '📦', k || 'אחר'];
const MONTHS = ['ינואר','פברואר','מרץ','אפריל','מאי','יוני','יולי','אוגוסט','ספטמבר','אוקטובר','נובמבר','דצמבר'];

const S = { tab: 'home', user: null, month: null, tx: [], subs: [], goal: null, add: null, caps: [], owe: 0, hc: null };
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ils = n => '₪' + Math.round(Math.abs(n)).toLocaleString('he-IL');
const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jerusalem' });
const curMonth = () => today().slice(0, 7);
const monthName = m => MONTHS[+m.slice(5, 7) - 1] + ' ' + m.slice(0, 4);
const shiftMonth = (m, d) => { const [y, mo] = m.split('-').map(Number); const t = new Date(y, mo - 1 + d, 1); return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0'); };
const dayLabel = d => { if (d === today()) return 'היום'; const y = new Date(today()); y.setDate(y.getDate() - 1); if (d === y.toLocaleDateString('en-CA')) return 'אתמול'; const [Y, M, D] = d.split('-'); return `${+D}.${+M}`; };
function toast(t) { const el = $('#toast'); el.textContent = t; el.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => el.hidden = true, 1800); }

/* ---------- data ---------- */
async function loadMonth() {
  const from = S.month + '-01', to = shiftMonth(S.month, 1) + '-01';
  const { data, error } = await sb.from('money_tx').select('*').gte('day', from).lt('day', to).order('day', { ascending: false }).order('created_at', { ascending: false });
  if (error) return toast('בעיה בטעינה');
  S.tx = data || [];
}
async function loadAll() {
  const [a, b, c] = await Promise.all([sb.from('money_subs').select('*').order('amount', { ascending: false }), sb.from('money_goal').select('*').maybeSingle(), sb.from('money_caps').select('*'), loadOwe()]);
  S.subs = a.data || []; S.goal = b.data || null; S.caps = c.data || [];
  await loadMonth();
}
async function loadOwe() {
  const [o, r] = await Promise.all([sb.from('money_tx').select('amount').eq('owe', true), sb.from('money_repay').select('amount')]);
  const t = x => (x.data || []).reduce((n, i) => n + +i.amount, 0);
  S.owe = Math.round((t(o) - t(r)) * 100) / 100;
}
const capOf = k => +(S.caps.find(c => c.category === k)?.amount || 0);
/* מצב מול היעד: near = מ-80% ומעלה, over = הגענו או עברנו */
const spentOn = k => S.tx.filter(t => t.kind === 'out' && t.category === k).reduce((n, t) => n + +t.amount, 0);
function capState(k) { const cap = capOf(k), v = spentOn(k); return !cap ? null : { k, cap, v, lvl: v >= cap ? 'over' : v >= cap * .8 ? 'near' : 'ok' }; }
const capText = x => x.v > x.cap ? `עברת ב-${ils(x.v - x.cap)} את היעד של ${ils(x.cap)}` : x.lvl === 'over' ? `הגעת ליעד של ${ils(x.cap)}` : `הוצאת ${ils(x.v)} מתוך ${ils(x.cap)}. נשאר ${ils(x.cap - x.v)}`;
/* מנויים שיורדים היום או בשלושת הימים הקרובים */
function soonSubs() {
  const [Y, M, D] = today().split('-').map(Number), out = [];
  for (let i = 0; i <= 3; i++) {
    const t = new Date(Y, M - 1, D + i), last = new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate();
    S.subs.forEach(x => { if (x.day_of_month && Math.min(x.day_of_month, last) === t.getDate()) out.push({ ...x, when: i === 0 ? 'היום' : i === 1 ? 'מחר' : `בעוד ${i} ימים` }); });
  }
  return out;
}
const sum = (kind) => S.tx.filter(t => t.kind === kind).reduce((s, t) => s + +t.amount, 0);
const subsTotal = () => S.subs.reduce((s, x) => s + +x.amount, 0);

/* ---------- views ---------- */
function vHome() {
  const inc = sum('in'), out = sum('out'), left = inc - out;
  const isNow = S.month === curMonth();
  const byCat = {}; S.tx.filter(t => t.kind === 'out').forEach(t => byCat[t.category] = (byCat[t.category] || 0) + +t.amount);
  S.caps.forEach(c => { if (!(c.category in byCat)) byCat[c.category] = 0; });
  const bizIn = S.tx.filter(t => t.biz && t.kind === 'in').reduce((n, t) => n + +t.amount, 0), bizOut = S.tx.filter(t => t.biz && t.kind === 'out').reduce((n, t) => n + +t.amount, 0);
  const soon = isNow ? soonSubs() : [];
  const warn = isNow ? S.caps.map(c => capState(c.category)).filter(x => x && x.lvl !== 'ok').sort((a, b) => b.v / b.cap - a.v / a.cap) : [];
  const cats = Object.entries(byCat).sort((a, b) => b[1] - a[1]);
  const max = cats[0]?.[1] || 1;
  const target = +(S.goal?.monthly_save || 0);
  const pct = target ? Math.max(0, Math.min(100, left / target * 100)) : 0;
  return `
  <div class="between"><div><div class="lbl">${isNow ? 'החודש' : 'חודש קודם'}</div><h1>${monthName(S.month)}</h1></div>
    <div class="mnav"><button data-m="-1">חודש קודם</button>${isNow ? '' : '<button data-m="1">הבא</button>'}</div></div>
  ${warn.map(x => { const c = catOf('out', x.k); return `<button class="warn ${x.lvl} mt" data-cap="${x.k}"><b>${x.lvl === 'over' ? '⚠️' : '🔔'} ${esc(c[2])}</b><span>${capText(x)}</span></button>`; }).join('')}
  <div class="card mt2">
    <div class="lbl">${left >= 0 ? 'נשאר לך' : 'הוצאת יותר ממה שנכנס'}</div>
    <div class="big ${left < 0 ? 'bad' : ''}"><bdi dir="ltr">${left < 0 ? '−' : ''}${ils(left)}</bdi></div>
  </div>
  <div class="grid2 mt">
    <div class="mini"><div class="lbl">נכנס</div><div class="v in">${ils(inc)}</div></div>
    <div class="mini"><div class="lbl">יצא</div><div class="v">${ils(out)}</div></div>
  </div>
  ${bizIn || bizOut ? `<p class="hint mt">💼 מתוך זה עסק: נכנס ${ils(bizIn)} · יצא ${ils(bizOut)}</p>` : ''}
  ${S.goal?.haircuts && isNow ? '<button class="btn primary mt" data-hc>💈 כמה תספורות היו היום?</button>' : ''}
  ${soon.map(x => `<div class="soon mt">🔔 ${esc(x.name)} יורד ${x.when} · ${ils(x.amount)}</div>`).join('')}
  <button class="card mt" data-goal style="width:100%;text-align:start">
    ${target ? `<div class="between"><h2>יעד חיסכון</h2><span class="lbl">${ils(Math.max(0, left))} מתוך ${ils(target)}</span></div>
      <div class="bar mt"><i style="width:${pct}%"></i></div>
      <div class="hint mt">${left >= target ? 'עמדת ביעד החודש 🎉' : `חסר עוד ${ils(target - Math.max(0, left))} כדי לעמוד ביעד`}</div>`
    : `<h2>🎯 להגדיר יעד חיסכון</h2><div class="hint">כמה היית רוצה שיישאר לך בסוף כל חודש?</div>`}
  </button>
  ${S.subs.length ? `<button class="card mt" data-tab="subs" style="width:100%;text-align:start"><div class="between"><h2>🔁 מנויים</h2><span class="lbl">${ils(subsTotal())} בחודש</span></div><div class="hint">${ils(subsTotal() * 12)} בשנה · ${S.subs.length === 1 ? 'מנוי אחד' : S.subs.length + ' מנויים'}</div></button>` : ''}
  <button class="btn mt" data-caps>🎯 ${S.caps.length ? 'היעדים שלי לחודש' : 'לקבוע כמה להוציא בחודש'}</button>
  ${S.caps.length && !S.pushOn ? '<button class="btn mt" data-pushon>🔔 להפעיל התראות לטלפון</button>' : ''}
  <h2 class="mt2">על מה הלך הכסף</h2>
  ${cats.length ? `<div class="card mt">${cats.map(([k, v]) => { const c = catOf('out', k), cap = capOf(k), over = cap && v > cap; return `<button class="cat" data-cap="${k}"><span class="e">${c[1]}</span><div class="n">${esc(c[2])}<div class="b ${cap ? (over ? 'over' : 'capd') : ''}"><i style="width:${cap ? Math.min(100, v / cap * 100) : v / max * 100}%"></i></div>${cap ? `<div class="s">${over ? `עברת ב-${ils(v - cap)}` : `נשאר ${ils(cap - v)} מתוך ${ils(cap)}`}</div>` : ''}</div><span class="a">${ils(v)}</span></button>`; }).join('')}</div>`
    : `<div class="empty">עוד אין הוצאות בחודש הזה.<br>לוחצים על + כדי להוסיף.</div>`}
  ${cats.length ? '<p class="hint mt">לחיצה על קטגוריה קובעת לה יעד לחודש.</p>' : ''}
  <button class="side mt2" data-owe><span>↩️ ${S.goal?.owe_to ? `להחזיר ל${esc(S.goal.owe_to)}` : 'כסף שאני צריך להחזיר'}</span><b>${ils(Math.max(0, S.owe))}</b></button>
  <button class="side" data-applepay><span>📱 רישום קניות אוטומטי (Apple Pay)</span><b>›</b></button>
  <p class="hint mt2" style="text-align:center">מחובר כ-${esc(S.user.email)} · <button data-logout style="border:0;background:none;color:var(--mute);text-decoration:underline;padding:0">יציאה</button></p>`;
}

function vList() {
  if (!S.tx.length) return `<h1>תנועות</h1><p class="sub">${monthName(S.month)}</p><div class="empty">אין עדיין תנועות.<br>לוחצים על + כדי להוסיף.</div>`;
  const days = {}; S.tx.forEach(t => (days[t.day] = days[t.day] || []).push(t));
  return `<h1>תנועות</h1><p class="sub">${monthName(S.month)} · ${S.tx.length} תנועות</p>` + Object.entries(days).map(([d, list]) =>
    `<div class="day">${dayLabel(d)}</div>` + list.map(t => { const c = catOf(t.kind, t.category); return `<button class="tx" data-tx="${t.id}"><span class="e">${c[1]}</span><div class="n"><div class="t">${esc(t.note || c[2])}</div><div class="s">${esc(c[2])}${t.source === 'card' || (t.pay === 'card' && t.source !== 'applepay') ? ' · אשראי' : t.pay === 'bit' ? ' · ביט' : ['sub', 'applepay'].includes(t.source) ? ' · נרשם לבד' : ''}${t.biz ? ' · 💼 עסק' : ''}${t.owe ? ' · להחזיר' : ''}</div></div><span class="a ${t.kind === 'in' ? 'in' : ''}"><bdi dir="ltr">${t.kind === 'in' ? '+' : '−'}${ils(t.amount)}</bdi></span></button>`; }).join('')).join('');
}

function vSubs() {
  const tot = subsTotal();
  return `<h1>מנויים</h1><p class="sub">מוסיפים פעם אחת, ומשם זה נרשם לבד כל חודש</p>
  <div class="card mt2"><div class="lbl">בחודש</div><div class="big">${ils(tot)}</div><div class="hint mt">כלומר ${ils(tot * 12)} בשנה</div></div>
  <div class="mt2">${S.subs.length ? S.subs.map(s => `<button class="tx" data-sub="${s.id}"><span class="e">🔁</span><div class="n"><div class="t">${esc(s.name)}</div><div class="s">${s.day_of_month ? `יורד ב-${s.day_of_month} לחודש` : 'כל חודש'}${s.biz ? ' · 💼 עסק' : ''}</div></div><span class="a">${ils(s.amount)}</span></button>`).join('') : '<div class="empty">עוד אין מנויים.</div>'}</div>
  <button class="btn primary mt" data-addsub>+ מנוי חדש</button>
  ${S.subs.length ? `<p class="hint mt2">💡 יש פה מנוי שלא השתמשת בו החודש? שווה לשקול לבטל.</p>` : ''}`;
}

function render() {
  const v = $('#view');
  if (!S.user) return;
  v.innerHTML = S.tab === 'list' ? vList() : S.tab === 'subs' ? vSubs() : vHome();
  document.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === S.tab));
  $('#fab').hidden = S.tab === 'subs';
}

/* ---------- sheets ---------- */
let lockY = 0, closedAt = 0;
function sheet(html) {
  const w = $('#sheet'), was = !w.hidden, top = was ? w.querySelector('.sheet')?.scrollTop || 0 : 0;
  w.innerHTML = `<div class="sheet ${was ? 'still' : ''}"><div class="grab"></div>${html}</div>`; w.hidden = false;
  if (was) w.querySelector('.sheet').scrollTop = top;
  else { lockY = scrollY; Object.assign(document.body.style, { position: 'fixed', top: -lockY + 'px', left: 0, right: 0 }); }
}
function closeSheet() { if ($('#sheet').hidden) return; closedAt = Date.now(); $('#sheet').hidden = true; $('#sheet').innerHTML = ''; Object.assign(document.body.style, { position: '', top: '', left: '', right: '' }); scrollTo(0, lockY); }

function openAdd(t) {
  S.add = t ? { id: t.id, kind: t.kind, amount: t.amount, category: t.category, note: t.note || '', day: t.day, biz: t.biz, owe: t.owe, pay: t.pay } : { kind: 'out', amount: '', category: '', note: '', day: today(), biz: false, owe: false, pay: null };
  drawAdd();
  if (!t) setTimeout(() => $('#amt')?.focus(), 250);
}
function drawAdd() {
  const a = S.add, cats = a.kind === 'in' ? IN : OUT;
  sheet(`<div class="seg"><button class="${a.kind === 'out' ? 'on' : ''}" data-kind="out">הוצאה</button><button class="${a.kind === 'in' ? 'on' : ''}" data-kind="in">הכנסה</button></div>
  <input id="amt" class="amt mt2" inputmode="decimal" placeholder="₪0" value="${esc(a.amount)}">
  <label class="f">על מה?</label>
  <div class="chips">${cats.map(c => `<button class="chip ${a.category === c[0] ? 'on' : ''}" data-cat="${c[0]}">${c[1]} ${c[2]}</button>`).join('')}</div>
  <div class="chips mt2"><button class="chip ${a.biz ? 'on' : ''}" data-flag="biz">💼 של העסק</button>${a.kind === 'out' ? `<button class="chip ${a.owe ? 'on' : ''}" data-flag="owe">↩️ ${S.goal?.owe_to ? `להחזיר ל${esc(S.goal.owe_to)}` : 'צריך להחזיר'}</button>` : ''}</div>
  <label class="f">הערה (לא חובה)</label><input id="note" class="inp" placeholder="${a.kind === 'in' ? 'למשל: 3 תספורות' : 'למשל: פיצה עם החבר׳ה'}" value="${esc(a.note)}">
  <label class="f">תאריך</label><input id="day" class="inp" type="date" value="${a.day}">
  <button class="btn primary mt2" data-save>${a.id ? 'שמירה' : 'הוספה'}</button>
  ${a.id ? '<button class="btn danger mt" data-del>מחיקה</button>' : ''}`);
}
function readAdd() { const a = S.add; a.amount = $('#amt').value.replace(',', '.').replace(/[^\d.]/g, ''); a.note = $('#note').value.trim(); a.day = $('#day').value || today(); }

async function saveAdd() {
  readAdd(); const a = S.add, amount = +a.amount;
  if (!amount || amount <= 0) return toast('כמה כסף?');
  if (!a.category) return toast('על מה? בוחרים קטגוריה');
  const row = { kind: a.kind, amount, category: a.category, note: a.note || null, day: a.day, biz: !!a.biz, owe: a.kind === 'out' && !!a.owe, pay: a.pay || null };
  const { error } = a.id ? await sb.from('money_tx').update(row).eq('id', a.id) : await sb.from('money_tx').insert(row);
  if (error) return toast('לא נשמר, נסה שוב');
  closeSheet(); toast(a.id ? 'עודכן ✓' : a.kind === 'in' ? 'נכנס ✓' : 'נרשם ✓');
  S.month = a.day.slice(0, 7); await Promise.all([loadMonth(), loadOwe()]); render();
  if (a.kind === 'out' && !a.id && S.month === curMonth()) capAlert(a.category);
}
/* מקפיץ התראה כשמתקרבים ליעד, ובכל הוצאה אחרי שעברו אותו */
function capAlert(k) {
  const x = capState(k); if (!x || x.lvl === 'ok') return;
  const last = S.tx.filter(t => t.kind === 'out' && t.category === k).sort((p, q) => q.created_at.localeCompare(p.created_at))[0];
  if (x.lvl === 'near' && last && x.v - last.amount >= x.cap * .8) return; // על התקרבות מתריעים פעם אחת
  const c = catOf('out', k); $('#toast').hidden = true;
  sheet(`<div style="text-align:center;padding:10px 0"><div style="font-size:54px">${x.lvl === 'over' ? '⚠️' : '🔔'}</div><h1 class="mt">${x.lvl === 'over' ? 'הגעת ליעד' : 'מתקרבים ליעד'}</h1><p class="sub mt">${esc(c[2])}: ${capText(x)}</p></div><button class="btn primary mt2" data-close>הבנתי</button>`);
}
/* כל היעדים במסך אחד */
function openCaps() {
  sheet(`<h2>🎯 כמה להוציא בחודש</h2><p class="hint">כותבים סכום רק איפה שרוצים. כשמגיעים ל-80% מהסכום, וכשעוברים אותו, מקבלים התראה.</p>
  ${OUT.map(c => `<label class="caprow"><span>${c[1]} ${c[2]}</span><input class="inp" data-capin="${c[0]}" inputmode="decimal" placeholder="₪" value="${capOf(c[0]) || ''}"></label>`).join('')}
  <button class="btn primary mt2" data-savecaps>שמירה</button>`);
}
async function saveCaps() {
  const v = [...document.querySelectorAll('[data-capin]')].map(i => [i.dataset.capin, +i.value.replace(/[^\d.]/g, '')]);
  const set = v.filter(x => x[1] > 0).map(([category, amount]) => ({ user_id: S.user.id, category, amount })), del = v.filter(x => !(x[1] > 0) && capOf(x[0])).map(x => x[0]);
  const rs = await Promise.all([set.length ? sb.from('money_caps').upsert(set) : {}, del.length ? sb.from('money_caps').delete().in('category', del) : {}]);
  if (rs.some(x => x.error)) return toast('לא נשמר, נסה שוב');
  closeSheet(); await loadAll(); render(); toast('היעדים נשמרו ✓');
}
/* התראות לטלפון, גם כשהאפליקציה סגורה */
const pushFn = SUPA_URL + '/functions/v1/push';
const pushOk = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
async function checkPush() { try { S.pushOn = pushOk() && Notification.permission === 'granted' && !!(await (await navigator.serviceWorker.ready).pushManager.getSubscription()); } catch (e) { S.pushOn = false; } }
async function dropPush() { try { const x = pushOk() && await (await navigator.serviceWorker.getRegistration())?.pushManager.getSubscription(); if (x) { await sb.from('money_push').delete().eq('endpoint', x.endpoint); await x.unsubscribe(); } } catch (e) {} }
async function pushOn() {
  if (!pushOk()) return sheet('<h2>🔔 התראות לטלפון</h2><p class="hint mt">באייפון זה עובד רק כשפותחים את האפליקציה מהאייקון במסך הבית. בספארי: שיתוף, ואז "הוספה למסך הבית".</p><button class="btn primary mt2" data-close>הבנתי</button>');
  try {
    if (await Notification.requestPermission() !== 'granted') return toast('ההתראות לא אושרו');
    const { key } = await (await fetch(pushFn)).json();
    const raw = Uint8Array.from(atob(key.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
    const reg = await navigator.serviceWorker.ready;
    const sub = (await reg.pushManager.getSubscription()) || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: raw });
    const j = sub.toJSON();
    const { error } = await sb.from('money_push').upsert({ user_id: S.user.id, endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth });
    if (error) throw error;
    const { data } = await sb.auth.getSession();
    const r = await fetch(pushFn, { method: 'POST', headers: { Authorization: 'Bearer ' + data.session.access_token } });
    S.pushOn = true; render(); toast(r.ok ? 'הופעל ✓ נשלחה התראת ניסיון' : 'הופעל, אבל התראת הניסיון לא נשלחה');
  } catch (e) { toast('לא הצליח, נסה שוב'); }
}

function openGoal() {
  const g = S.goal || {};
  sheet(`<h2>יעד חיסכון</h2><p class="hint">כמה כסף היית רוצה שיישאר לך בסוף כל חודש? אפשר להתחיל קטן.</p>
  <input id="gm" class="amt mt" inputmode="decimal" placeholder="₪0" value="${esc(g.monthly_save ?? '')}">
  <label class="f">חוסך בשביל משהו? (לא חובה)</label><input id="gn" class="inp" placeholder="למשל: רישיון נהיגה" value="${esc(g.goal_name ?? '')}">
  <button class="btn primary mt2" data-savegoal>שמירה</button>`);
}
async function saveGoal() {
  const m = +$('#gm').value.replace(/[^\d.]/g, '');
  const { error } = await sb.from('money_goal').upsert({ user_id: S.user.id, monthly_save: m || null, goal_name: $('#gn').value.trim() || null, updated_at: new Date().toISOString() });
  if (error) return toast('לא נשמר');
  closeSheet(); await loadAll(); render(); toast('היעד נשמר ✓');
}

function openSub(s) {
  S.sub = s || {};
  sheet(`<h2>${s ? 'מנוי' : 'מנוי חדש'}</h2>
  <label class="f">שם</label><input id="sn" class="inp" placeholder="למשל: ספוטיפיי" value="${esc(s?.name ?? '')}">
  <label class="f">כמה בחודש (₪)</label><input id="sa" class="inp" inputmode="decimal" value="${esc(s?.amount ?? '')}">
  <label class="f">באיזה יום בחודש יורד? (לא חובה)</label><input id="sd" class="inp" inputmode="numeric" placeholder="1–31" value="${esc(s?.day_of_month ?? '')}">
  <div class="chips mt2"><button class="chip ${s?.biz ? 'on' : ''}" id="sbiz" data-toggle>💼 של העסק</button></div>
  <button class="btn primary mt2" data-savesub>שמירה</button>
  ${s ? '<button class="btn danger mt" data-delsub>מחיקה</button>' : ''}`);
}
async function saveSub() {
  const name = $('#sn').value.trim(), amount = +$('#sa').value.replace(/[^\d.]/g, ''), d = parseInt($('#sd').value, 10);
  if (!name || !amount) return toast('צריך שם וסכום');
  const row = { name, amount, day_of_month: d >= 1 && d <= 31 ? d : null, biz: $('#sbiz').classList.contains('on') };
  const { error } = S.sub.id ? await sb.from('money_subs').update(row).eq('id', S.sub.id) : await sb.from('money_subs').insert(row);
  if (error) return toast('לא נשמר');
  closeSheet(); await loadAll(); render(); toast('נשמר ✓');
}

/* תספורות: פעם אחת בסוף היום */
function openHc() { S.hc = { a: 0, b: 0, bit: 0 }; drawHc(); }
function drawHc() {
  const h = S.hc, n = h.a + h.b, tot = h.a * 50 + h.b * 80;
  h.bit = Math.min(h.bit, tot);
  const step = (k, t, sub) => `<div class="step"><div class="n"><b>${t}</b><div class="s">${sub}</div></div><button data-hstep="${k}:-1" aria-label="פחות">−</button><span class="cnt">${h[k]}</span><button data-hstep="${k}:1" aria-label="עוד">+</button></div>`;
  sheet(`<h2>💈 התספורות של היום</h2>${step('a', '₪50', 'תספורת רגילה')}${step('b', '₪80', 'ביום שאני לא מספר בו')}
  <div class="card mt2" style="text-align:center"><div class="lbl">${n} תספורות</div><div class="big">${ils(tot)}</div></div>
  <label class="f">כמה מזה בביט או פייבוקס? (השאר מזומן)</label><input id="hbit" class="inp" inputmode="decimal" placeholder="₪0" value="${h.bit || ''}">
  <button class="btn primary mt2" data-savehc>הוספה</button>`);
}
const readHc = () => { S.hc.bit = +$('#hbit').value.replace(/[^\d.]/g, '') || 0; };
async function saveHc() {
  readHc(); const h = S.hc, tot = h.a * 50 + h.b * 80;
  if (!tot) return toast('כמה תספורות היו?');
  if (h.bit > tot) return toast('הביט גדול מהסכום הכולל');
  const n = h.a + h.b, note = n === 1 ? 'תספורת אחת' : `${n} תספורות`, base = { kind: 'in', category: 'haircut', note, day: today(), biz: true, owe: false };
  const rows = []; if (tot - h.bit > 0) rows.push({ ...base, amount: tot - h.bit, pay: 'cash' }); if (h.bit > 0) rows.push({ ...base, amount: h.bit, pay: 'bit' });
  const { error } = await sb.from('money_tx').insert(rows);
  if (error) return toast('לא נשמר, נסה שוב');
  closeSheet(); S.month = curMonth(); await loadMonth(); render(); toast(`נכנסו ${ils(tot)} ✓`);
}
/* תקרה לקטגוריה */
function openCap(k) {
  const c = catOf('out', k); S.capk = k;
  sheet(`<h2>${c[1]} יעד ל${esc(c[2])}</h2><p class="hint">כמה מקסימום בחודש? להשאיר ריק = בלי יעד. כשמתקרבים מקבלים התראה.</p>
  <input id="capv" class="amt mt" inputmode="decimal" placeholder="₪0" value="${capOf(k) || ''}"><button class="btn primary mt2" data-savecap>שמירה</button>`);
}
async function saveCap() {
  const v = +$('#capv').value.replace(/[^\d.]/g, '');
  const { error } = v ? await sb.from('money_caps').upsert({ user_id: S.user.id, category: S.capk, amount: v }) : await sb.from('money_caps').delete().eq('category', S.capk);
  if (error) return toast('לא נשמר, נסה שוב');
  closeSheet(); await loadAll(); render(); toast('נשמר ✓');
}
/* החזר */
function openOwe() {
  const o = Math.max(0, S.owe);
  sheet(`<h2>↩️ ${S.goal?.owe_to ? `להחזיר ל${esc(S.goal.owe_to)}` : 'כסף להחזיר'}</h2><div class="big mt">${ils(o)}</div>
  <p class="hint">מסמנים "להחזיר" על הוצאה, והיא מצטברת פה.</p>
  ${o ? `<label class="f">כמה החזרת עכשיו?</label><input id="rp" class="inp" inputmode="decimal" value="${o}"><button class="btn primary mt2" data-saverepay>החזרתי</button>` : ''}`);
}
async function saveRepay() {
  const v = +$('#rp').value.replace(/[^\d.]/g, '');
  if (!v) return toast('כמה החזרת?');
  if (v > S.owe) return toast('זה יותר ממה שצריך להחזיר');
  const { error } = await sb.from('money_repay').insert({ amount: v });
  if (error) return toast('לא נשמר, נסה שוב');
  closeSheet(); await loadOwe(); render(); toast('סומן ✓');
}

/* חיבור Apple Pay: קישור אישי שרק מוסיף הוצאות לחשבון הזה */
async function openPay() {
  let { data, error } = await sb.from('money_keys').select('*').maybeSingle();
  if (!data && !error) ({ data, error } = await sb.from('money_keys').insert({}).select().single());
  if (error || !data) return toast('בעיה בטעינה, נסה שוב');
  S.payUrl = `${SUPA_URL}/functions/v1/pay?k=${data.key}`;
  const last = data.last_used && new Date(data.last_used).toLocaleString('he-IL', { timeZone: 'Asia/Jerusalem', day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' });
  sheet(`<h2>📱 רישום קניות אוטומטי</h2>
  <p class="hint">מחברים פעם אחת באפליקציית "קיצורים" באייפון, ומשם כל תשלום ב-Apple Pay נרשם פה לבד.</p>
  <div class="soon mt">${last ? `✅ עובד · קנייה אחרונה: ${last}` : '⏳ עוד לא הגיעה קנייה'}</div>
  <button class="btn primary mt2" data-copypay>העתקת הקישור האישי</button>
  <p class="hint mt">הקישור הזה רק שלך. לא לשלוח אותו לאף אחד.</p>`);
}
async function copyPay(b) {
  try { await navigator.clipboard.writeText(S.payUrl); b.textContent = 'הועתק ✓'; }
  catch (e) { b.insertAdjacentHTML('afterend', `<input class="inp mt" dir="ltr" readonly value="${esc(S.payUrl)}">`); toast('ללחוץ לחיצה ארוכה ולהעתיק'); }
}

/* ---------- events ---------- */
document.addEventListener('click', async e => {
  if (Date.now() - closedAt < 400) return; // לחיצה כפולה לא עוברת למסך שמאחור
  const b = e.target.closest('button, [data-goal]'); if (!b) { if (e.target.id === 'sheet') closeSheet(); return; }
  const d = b.dataset;
  if (d.tab) { S.tab = d.tab; render(); scrollTo(0, 0); return; }
  if (d.m) { S.month = shiftMonth(S.month, +d.m); await loadMonth(); render(); return; }
  if (b.id === 'fab') return openAdd();
  if (d.kind) { readAdd(); S.add.kind = d.kind; S.add.category = ''; S.add.biz = false; S.add.owe = false; return drawAdd(); }
  if (d.cat) { readAdd(); S.add.category = d.cat; if (['tools', 'haircut', 'agency', 'yakir'].includes(d.cat)) S.add.biz = true; return drawAdd(); }
  if (d.flag) { readAdd(); S.add[d.flag] = !S.add[d.flag]; return drawAdd(); }
  if (d.toggle !== undefined) return b.classList.toggle('on');
  if (d.applepay !== undefined) return openPay();
  if (d.copypay !== undefined) return copyPay(b);
  if (d.hc !== undefined) return openHc();
  if (d.hstep) { readHc(); const [k, n] = d.hstep.split(':'); S.hc[k] = Math.max(0, S.hc[k] + +n); return drawHc(); }
  if (d.close !== undefined) return closeSheet();
  if (d.caps !== undefined) return openCaps();
  if (d.pushon !== undefined) return pushOn();
  if (d.cap) return openCap(d.cap);
  if (d.owe !== undefined) return openOwe();
  // שמירות: נועלים את הכפתור כדי שלחיצה כפולה לא תרשום פעמיים
  const saves = { savehc: saveHc, savecap: saveCap, savecaps: saveCaps, saverepay: saveRepay, save: saveAdd, savegoal: saveGoal, savesub: saveSub };
  const sk = Object.keys(saves).find(k => d[k] !== undefined);
  if (sk) { if (b.disabled) return; b.disabled = true; try { await saves[sk](); } finally { b.disabled = false; } return; }
  if (d.del !== undefined) { if (!confirm('למחוק את התנועה?')) return; await sb.from('money_tx').delete().eq('id', S.add.id); closeSheet(); await Promise.all([loadMonth(), loadOwe()]); render(); return toast('נמחק'); }
  if (d.tx) return openAdd(S.tx.find(t => t.id === d.tx));
  if (d.goal !== undefined) return openGoal();
  if (d.addsub !== undefined) return openSub();
  if (d.sub) return openSub(S.subs.find(s => s.id === d.sub));
  if (d.delsub !== undefined) { if (!confirm('למחוק את המנוי?')) return; await sb.from('money_subs').delete().eq('id', S.sub.id); closeSheet(); await loadAll(); render(); return toast('נמחק'); }
  if (d.logout !== undefined) { await dropPush(); await sb.auth.signOut(); location.reload(); }
});
// the page behind the sheet never scrolls
$('#sheet').addEventListener('touchmove', e => { if (e.target.id === 'sheet') e.preventDefault(); }, { passive: false });
// swipe the sheet down to close
let sy = null;
$('#sheet').addEventListener('touchstart', e => { const s = e.target.closest('.sheet'); sy = s && s.scrollTop <= 0 ? e.touches[0].clientY : null; }, { passive: true });
$('#sheet').addEventListener('touchend', e => { if (sy !== null && e.changedTouches[0].clientY - sy > 90) closeSheet(); sy = null; }, { passive: true });

/* ---------- login ---------- */
function vLogin() {
  $('#tabs').hidden = true; $('#fab').hidden = true;
  $('#view').innerHTML = `<div class="login"><div style="font-size:54px">₪</div><h1>הכסף שלי</h1><p class="sub">כל אחד רואה רק את הכסף שלו.</p>
  <label class="f">אימייל</label><input id="em" class="inp" type="email" autocomplete="email" dir="ltr">
  <label class="f">סיסמה</label><input id="pw" class="inp" type="password" autocomplete="current-password" dir="ltr">
  <button class="btn primary mt2" id="loginBtn">כניסה</button>
  <button class="btn mt" id="signupBtn">פעם ראשונה? יצירת חשבון</button>
  <p class="hint mt" id="lmsg"></p>
  <p class="hint mt">יש לך כבר חשבון באפליקציית הלידים? אותו אימייל ואותה סיסמה.</p></div>`;
  $('#loginBtn').onclick = async () => { const { error } = await sb.auth.signInWithPassword({ email: $('#em').value.trim(), password: $('#pw').value }); if (error) $('#lmsg').textContent = error.message.includes('confirm') ? 'צריך קודם לאשר את המייל שקיבלת.' : 'אימייל או סיסמה לא נכונים.'; };
  $('#signupBtn').onclick = async () => { const em = $('#em').value.trim(), pw = $('#pw').value; if (pw.length < 6) return $('#lmsg').textContent = 'סיסמה של לפחות 6 תווים.'; const { error } = await sb.auth.signUp({ email: em, password: pw, options: { emailRedirectTo: location.href.split('#')[0] } }); $('#lmsg').textContent = error ? error.message : 'נשלח אליך מייל. לוחצים על הקישור שבו, חוזרים לפה ולוחצים כניסה. אם הכניסה לא עובדת, תגידו לדניאל.'; };
}

let booted = false;
async function boot(session) {
  S.user = session.user; S.month = curMonth();
  $('#tabs').hidden = false;
  $('#view').innerHTML = '<div class="empty">טוען…</div>';
  await Promise.all([loadAll(), Promise.race([checkPush(), new Promise(r => setTimeout(r, 1500))])]); render();
}
sb.auth.onAuthStateChange((ev, session) => { if (session && !booted) { booted = true; setTimeout(() => boot(session), 0); } if (ev === 'SIGNED_OUT') { booted = false; S.user = null; vLogin(); } });
sb.auth.getSession().then(({ data }) => { if (!data.session) vLogin(); });
document.addEventListener('visibilitychange', async () => { if (!document.hidden && S.user) { await loadAll(); render(); } });

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => document.addEventListener('visibilitychange', () => !document.hidden && r.update()));
  let reloaded = false; navigator.serviceWorker.addEventListener('controllerchange', () => { if (!reloaded) { reloaded = true; location.reload(); } });
}
