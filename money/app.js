/* הכסף שלי – כל אחד רואה רק את הכסף שלו (RLS לפי המשתמש) */
const VERSION = 8;
const SUPA_URL = 'https://wkomnfjhznzsnldynuzd.supabase.co';
const SUPA_KEY = 'sb_publishable_58D5ltNJwxqJXBv5_e7IyA_QvSwe6z6';
const sb = supabase.createClient(SUPA_URL, SUPA_KEY, { auth: { persistSession: true, autoRefreshToken: true, storageKey: 'money-auth' } });

/* קטגוריות לפי נושאים */
const GROUPS = [
  ['הבית', [['rent','🔑','שכר דירה'],['arnona','💧','ארנונה ומים'],['electric','💡','חשמל'],['gas','🔥','גז'],['net','📺','אינטרנט וטלוויזיה'],['phone','📱','טלפון'],['vaad','🏘️','ועד ומיסי יישוב'],['home','🔧','ציוד ותיקונים'],['decor','🛋️','עיצוב הבית']]],
  ['אוכל', [['super','🛒','סופר'],['food','🍔','אוכל בחוץ']]],
  ['תחבורה', [['bus','🚌','תחבורה ציבורית'],['transport','⛽','רכב ודלק']]],
  ['אישי', [['health','💊','בריאות ותרופות'],['beauty','💅','טיפוח ומספרה'],['clothes','👕','בגדים'],['gym','💪','כושר'],['fun','🎉','בילויים'],['trips','✈️','חופשות'],['gifts','🎁','מתנות'],['edu','📚','לימודים וחוגים'],['pets','🐾','חיות מחמד']]],
  ['תשלומים', [['ins','🛡️','ביטוחים'],['loan','🏦','הלוואות ובנק'],['subs','🔁','מנויים'],['tools','🧰','כלים לעסק'],['other','📦','אחר']]],
];
const OUT = GROUPS.flatMap(g => g[1]);
/* אייקונים: Lucide. הסימן ששמור בנתונים הוא רק מפתח, על המסך מוצג אייקון */
const LU = {"baby": "<path d=\"M10 16c.5.3 1.2.5 2 .5s1.5-.2 2-.5\"/> <path d=\"M15 12h.01\"/> <path d=\"M19.38 6.813A9 9 0 0 1 20.8 10.2a2 2 0 0 1 0 3.6 9 9 0 0 1-17.6 0 2 2 0 0 1 0-3.6A9 9 0 0 1 12 3c2 0 3.5 1.1 3.5 2.5s-.9 2.5-2 2.5c-.8 0-1.5-.4-1.5-1\"/> <path d=\"M9 12h.01\"/>", "banknote": "<rect width=\"20\" height=\"12\" x=\"2\" y=\"6\" rx=\"2\"/> <circle cx=\"12\" cy=\"12\" r=\"2\"/> <path d=\"M6 12h.01M18 12h.01\"/>", "book-open": "<path d=\"M12 5v16\"/> <path d=\"M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z\"/>", "briefcase": "<path d=\"M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16\"/> <rect width=\"20\" height=\"14\" x=\"2\" y=\"6\" rx=\"2\"/>", "brush": "<path d=\"m11 10 3 3\"/> <path d=\"M6.5 21A3.5 3.5 0 1 0 3 17.5a2.62 2.62 0 0 1-.708 1.792A1 1 0 0 0 3 21z\"/> <path d=\"M9.969 17.031 21.378 5.624a1 1 0 0 0-3.002-3.002L6.967 14.031\"/>", "bus": "<path d=\"M8 6v6\"/> <path d=\"M15 6v6\"/> <path d=\"M2 12h19.6\"/> <path d=\"M18 18h3s.5-1.7.8-2.8c.1-.4.2-.8.2-1.2s-.1-.8-.2-1.2l-1.4-5C20.1 6.8 19.1 6 18 6H4a2 2 0 0 0-2 2v10h3\"/> <circle cx=\"7\" cy=\"18\" r=\"2\"/> <path d=\"M9 18h5\"/> <circle cx=\"16\" cy=\"18\" r=\"2\"/>", "clapperboard": "<path d=\"m12.296 3.464 3.02 3.956\"/> <path d=\"M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3z\"/> <path d=\"M3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\"/> <path d=\"m6.18 5.276 3.1 3.899\"/>", "coffee": "<path d=\"M10 2v2\"/> <path d=\"M14 2v2\"/> <path d=\"M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1\"/> <path d=\"M6 2v2\"/>", "coins": "<path d=\"M13.744 17.736a6 6 0 1 1-7.48-7.48\"/> <path d=\"M15 6h1v4\"/> <path d=\"m6.134 14.768.866-.5 2 3.464\"/> <circle cx=\"16\" cy=\"8\" r=\"6\"/>", "droplets": "<path d=\"M7 16.3c2.2 0 4-1.83 4-4.05 0-1.16-.57-2.26-1.71-3.19S7.29 6.75 7 5.3c-.29 1.45-1.14 2.84-2.29 3.76S3 11.1 3 12.25c0 2.22 1.8 4.05 4 4.05\"/> <path d=\"M12.56 6.6A11 11 0 0 0 14 3.02c.5 2.5 2 4.9 4 6.5s3 3.5 3 5.5a6.98 6.98 0 0 1-11.91 4.97\"/>", "dumbbell": "<path d=\"M17.596 12.768a2 2 0 1 0 2.829-2.829l-1.768-1.767a2 2 0 0 0 2.828-2.829l-2.828-2.828a2 2 0 0 0-2.829 2.828l-1.767-1.768a2 2 0 1 0-2.829 2.829z\"/> <path d=\"m2.5 21.5 1.4-1.4\"/> <path d=\"m20.1 3.9 1.4-1.4\"/> <path d=\"M5.343 21.485a2 2 0 1 0 2.829-2.828l1.767 1.768a2 2 0 1 0 2.829-2.829l-6.364-6.364a2 2 0 1 0-2.829 2.829l1.768 1.767a2 2 0 0 0-2.828 2.829z\"/> <path d=\"m9.6 14.4 4.8-4.8\"/>", "flame": "<path d=\"M12 3q1 4 4 6.5t3 5.5a1 1 0 0 1-14 0 5 5 0 0 1 1-3 1 1 0 0 0 5 0c0-2-1.5-3-1.5-5q0-2 2.5-4\"/>", "fuel": "<path d=\"M14 13h2a2 2 0 0 1 2 2v2a2 2 0 0 0 4 0v-6.998a2 2 0 0 0-.59-1.42L18 5\"/> <path d=\"M14 21V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v16\"/> <path d=\"M2 21h13\"/> <path d=\"M3 9h11\"/>", "gamepad-2": "<line x1=\"6\" x2=\"10\" y1=\"11\" y2=\"11\"/> <line x1=\"8\" x2=\"8\" y1=\"9\" y2=\"13\"/> <line x1=\"15\" x2=\"15.01\" y1=\"12\" y2=\"12\"/> <line x1=\"18\" x2=\"18.01\" y1=\"10\" y2=\"10\"/> <path d=\"M17.32 5H6.68a4 4 0 0 0-3.978 3.59l-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258q-.01-.075-.017-.151A4 4 0 0 0 17.32 5\"/>", "gift": "<path d=\"M12 7v14\"/> <path d=\"M20 11v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8\"/> <path d=\"M7.5 7a1 1 0 0 1 0-5A4.8 8 0 0 1 12 7a4.8 8 0 0 1 4.5-5 1 1 0 0 1 0 5\"/> <rect x=\"3\" y=\"7\" width=\"18\" height=\"4\" rx=\"1\"/>", "hammer": "<path d=\"m15 12-9.373 9.373a1 1 0 0 1-3.001-3L12 9\"/> <path d=\"m18 15 4-4\"/> <path d=\"m21.5 11.5-1.914-1.914A2 2 0 0 1 19 8.172v-.344a2 2 0 0 0-.586-1.414l-1.657-1.657A6 6 0 0 0 12.516 3H9l1.243 1.243A6 6 0 0 1 12 8.485V10l2 2h1.172a2 2 0 0 1 1.414.586L18.5 14.5\"/>", "handshake": "<path d=\"m11 17 2 2a1 1 0 1 0 3-3\"/> <path d=\"m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4\"/> <path d=\"m21 3 1 11h-2\"/> <path d=\"M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3\"/> <path d=\"M3 4h8\"/>", "heart": "<path d=\"M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5\"/>", "house": "<path d=\"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8\"/> <path d=\"M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\"/>", "key-round": "<path d=\"M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z\"/> <circle cx=\"16.5\" cy=\"7.5\" r=\".5\" fill=\"currentColor\"/>", "landmark": "<path d=\"M10 18v-7\"/> <path d=\"M11.119 2.205a2 2 0 0 1 1.762 0l7.84 3.846A.5.5 0 0 1 20.5 7h-17a.5.5 0 0 1-.22-.949z\"/> <path d=\"M14 18v-7\"/> <path d=\"M18 18v-7\"/> <path d=\"M3 22h18\"/> <path d=\"M6 18v-7\"/>", "lightbulb": "<path d=\"M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5\"/> <path d=\"M9 18h6\"/> <path d=\"M10 22h4\"/>", "list": "<path d=\"M3 5h.01\"/> <path d=\"M3 12h.01\"/> <path d=\"M3 19h.01\"/> <path d=\"M8 5h13\"/> <path d=\"M8 12h13\"/> <path d=\"M8 19h13\"/>", "megaphone": "<path d=\"M11 6a13 13 0 0 0 8.4-2.8A1 1 0 0 1 21 4v12a1 1 0 0 1-1.6.8A13 13 0 0 0 11 14H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z\"/> <path d=\"M6 14a12 12 0 0 0 2.4 7.2 2 2 0 0 0 3.2-2.4A8 8 0 0 1 10 14\"/> <path d=\"M8 6v8\"/>", "package": "<path d=\"M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z\"/> <path d=\"M12 22V12\"/> <polyline points=\"3.29 7 12 12 20.71 7\"/> <path d=\"m7.5 4.27 9 5.15\"/>", "palette": "<path d=\"M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z\"/> <circle cx=\"13.5\" cy=\"6.5\" r=\".5\" fill=\"currentColor\"/> <circle cx=\"17.5\" cy=\"10.5\" r=\".5\" fill=\"currentColor\"/> <circle cx=\"6.5\" cy=\"12.5\" r=\".5\" fill=\"currentColor\"/> <circle cx=\"8.5\" cy=\"7.5\" r=\".5\" fill=\"currentColor\"/>", "paw-print": "<circle cx=\"11\" cy=\"4\" r=\"2\"/> <circle cx=\"18\" cy=\"8\" r=\"2\"/> <circle cx=\"20\" cy=\"16\" r=\"2\"/> <path d=\"M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045q-.64-2.065-2.7-2.705A3.5 3.5 0 0 1 5.5 10Z\"/>", "pill": "<path d=\"m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7\"/> <path d=\"m8.5 8.5 7 7\"/>", "plane": "<path d=\"M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2\"/>", "repeat": "<path d=\"m17 2 4 4-4 4\"/> <path d=\"M3 11v-1a4 4 0 0 1 4-4h14\"/> <path d=\"m7 22-4-4 4-4\"/> <path d=\"M21 13v1a4 4 0 0 1-4 4H3\"/>", "scissors": "<circle cx=\"6\" cy=\"6\" r=\"3\"/> <path d=\"M8.12 8.12 12 12\"/> <path d=\"M20 4 8.12 15.88\"/> <circle cx=\"6\" cy=\"18\" r=\"3\"/> <path d=\"M14.8 14.8 20 20\"/>", "shield": "<path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\"/>", "shirt": "<path d=\"M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23\"/>", "shopping-cart": "<path d=\"m2.05 2.05 1.099-.028a1 1 0 0 1 1.008.815l2.69 14.347A1 1 0 0 0 7.83 18H18\"/> <path d=\"M4.563 5h16.435a1 1 0 0 1 .981 1.204l-1.026 6.226A2 2 0 0 1 18.962 14H6.25\"/> <circle cx=\"18\" cy=\"20\" r=\"2\"/> <circle cx=\"8\" cy=\"20\" r=\"2\"/>", "smartphone": "<rect x=\"6\" y=\"2\" width=\"12\" height=\"20\" rx=\"2\" ry=\"2\"/> <path d=\"M12 18h.01\"/>", "sofa": "<path d=\"M20 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v3\"/> <path d=\"M2 16a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v1.5a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5V11a2 2 0 0 0-4 0z\"/> <path d=\"M4 18v2\"/> <path d=\"M20 18v2\"/> <path d=\"M12 4v9\"/>", "sprout": "<path d=\"M14 9.536V7a4 4 0 0 1 4-4h1.5a.5.5 0 0 1 .5.5V5a4 4 0 0 1-4 4 4 4 0 0 0-4 4c0 2 1 3 1 5a5 5 0 0 1-1 3\"/> <path d=\"M4 9a5 5 0 0 1 8 4 5 5 0 0 1-8-4\"/> <path d=\"M5 21h14\"/>", "tag": "<path d=\"M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z\"/> <circle cx=\"7.5\" cy=\"7.5\" r=\".5\" fill=\"currentColor\"/>", "target": "<circle cx=\"12\" cy=\"12\" r=\"10\"/> <circle cx=\"12\" cy=\"12\" r=\"6\"/> <circle cx=\"12\" cy=\"12\" r=\"2\"/>", "trees": "<path d=\"M10 10v.2A3 3 0 0 1 8.9 16H5a3 3 0 0 1-1-5.8V10a3 3 0 0 1 6 0\"/> <path d=\"M7 16v6\"/> <path d=\"M13 19v3\"/> <path d=\"M12 19h8.3a1 1 0 0 0 .7-1.7L18 14h.3a1 1 0 0 0 .7-1.7L16 9h.2a1 1 0 0 0 .8-1.7L13 3l-1.4 1.5\"/>", "tv": "<path d=\"m17 2-5 5-5-5\"/> <rect width=\"20\" height=\"15\" x=\"2\" y=\"7\" rx=\"2\"/>", "undo-2": "<path d=\"M9 14 4 9l5-5\"/> <path d=\"M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11\"/>", "utensils": "<path d=\"M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2\"/> <path d=\"M7 2v20\"/> <path d=\"M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2zm0 0v7\"/>", "wrench": "<path d=\"M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.106-3.105c.32-.322.863-.22.983.218a6 6 0 0 1-8.259 7.057l-7.91 7.91a1 1 0 0 1-2.999-3l7.91-7.91a6 6 0 0 1 7.057-8.259c.438.12.54.662.219.984z\"/>"};
const ICO = {"🔑": "key-round", "💧": "droplets", "💡": "lightbulb", "🔥": "flame", "📺": "tv", "📱": "smartphone", "🏘️": "trees", "🔧": "wrench", "🛋️": "sofa", "🛒": "shopping-cart", "🍔": "utensils", "🚌": "bus", "⛽": "fuel", "💊": "pill", "💅": "scissors", "👕": "shirt", "💪": "dumbbell", "🎉": "clapperboard", "✈️": "plane", "🎁": "gift", "📚": "book-open", "🐾": "paw-print", "🛡️": "shield", "🏦": "landmark", "🔁": "repeat", "🧰": "briefcase", "📦": "package", "💼": "banknote", "🏛️": "landmark", "↩️": "undo-2", "💈": "scissors", "📣": "megaphone", "🤝": "handshake", "💰": "coins", "🏷️": "tag", "👶": "baby", "🧹": "brush", "☕": "coffee", "🚬": "flame", "🎨": "palette", "🌱": "sprout", "🙏": "heart", "🛠️": "hammer", "🎮": "gamepad-2", "📖": "book-open", "❤️": "heart"};
const svg = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${LU[n] || LU.tag}</svg>`, ic = e => svg(ICO[e]);
const IN = [['work','💼','משכורת'],['benefit','🏛️','קצבה'],['refund','↩️','החזר כספי'],['haircut','💈','תספורות'],['agency','📣','סוכנות'],['yakir','🤝','עמלות'],['gift','🎁','מתנה'],['other','💰','אחר']];
const BIZCAT = ['tools','haircut','agency','yakir'];
/* חשבונות: להגיע לסכום זה תקין, מתריעים רק כשעוברים אותו */
const BILLS = ['rent','arnona','electric','gas','net','vaad','phone','ins','loan','subs','gym','edu'];
const EVERY = [[1,'כל חודש'],[2,'כל חודשיים'],[12,'פעם בשנה']];
const mine = () => S.cats.map(c => [c.id, c.icon, c.name, c.hidden]);
const catOf = (kind, k) => (kind === 'in' ? IN : [...OUT, ...mine(), ...S.peerCats.map(c => [c.id, c.icon, c.name])]).find(c => c[0] === k) || ['other', kind === 'in' ? '💰' : '📦', k || 'אחר'];
const MONTHS = ['ינואר','פברואר','מרץ','אפריל','מאי','יוני','יולי','אוגוסט','ספטמבר','אוקטובר','נובמבר','דצמבר'];

const S = { tab: 'home', user: null, month: null, tx: [], subs: [], goal: null, add: null, caps: [], cats: [], owe: 0, hc: null, all: [], members: [], peerCats: [], who: 'all' };
/* כסף משותף: רק אחרי ששני הצדדים אישרו */
const shared = () => S.members.length > 1 && S.members.every(m => m.active);
const invited = () => S.members.find(m => m.user_id === S.user.id && !m.active);
const nameOf = id => S.members.find(m => m.user_id === id)?.name || '';
const whoOf = t => shared() && t.who && nameOf(t.who) ? t.who : t.user_id;
const people = () => [...S.members].sort((a, b) => a.created_at.localeCompare(b.created_at));
/* דברים של העסק מופיעים רק למי שיש לו עסק */
const isBiz = () => !!S.goal?.haircuts || S.tx.some(t => t.biz) || S.subs.some(x => x.biz);
const hasOwe = () => !!S.goal?.owe_to || S.owe > 0;
const groups = () => [...GROUPS.map(g => [g[0], g[1].filter(c => isBiz() || !BIZCAT.includes(c[0]))]), ...(S.cats.some(c => !c.hidden) ? [['שלי', mine().filter(c => !c[3])]] : [])];
const incats = () => IN.filter(c => isBiz() || !BIZCAT.includes(c[0]));
/* 1,500 / 1500 / 1500.50 / 12,5 */
function num(v) {
  let t = String(v ?? '').replace(/[^\d.,]/g, '').replace(/^[.,]+|[.,]+$/g, ''); const c = t.lastIndexOf(','), d = t.lastIndexOf('.');
  if (c > d && /,\d{1,2}$/.test(t)) t = t.replace(/\./g, '').replace(/,(?=\d{1,2}$)/, '.');
  return Math.round((parseFloat(t.replace(/,/g, '')) || 0) * 100) / 100;
}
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
  if (error) return toast('התנועות לא נטענו. לבדוק שיש אינטרנט');
  S.all = data || []; S.tx = S.all.filter(t => whoOf(t) === S.user.id);
}
async function loadAll() {
  const [a, b, c, , e, m] = await Promise.all([sb.from('money_subs').select('*').order('amount', { ascending: false }), sb.from('money_goal').select('*').maybeSingle(), sb.from('money_caps').select('*'), loadOwe(), sb.from('money_cats').select('*').order('created_at'), sb.from('money_members').select('*')]);
  S.subs = a.data || []; S.goal = b.data || null; S.caps = c.data || []; S.cats = (e.data || []).filter(x => x.user_id === S.user.id); S.peerCats = (e.data || []).filter(x => x.user_id !== S.user.id);
  if (!m.error) S.members = m.data || [];
  await loadMonth();
}
async function loadOwe() {
  const [o, r] = await Promise.all([sb.from('money_tx').select('amount').eq('user_id', S.user.id).eq('owe', true), sb.from('money_repay').select('amount')]);
  const t = x => (x.data || []).reduce((n, i) => n + +i.amount, 0);
  S.owe = Math.round((t(o) - t(r)) * 100) / 100;
}
const capOf = k => +(S.caps.find(c => c.category === k)?.amount || 0);
/* מצב מול היעד: near = מ-80% ומעלה, over = הגענו או עברנו */
const spentOn = k => S.tx.filter(t => t.kind === 'out' && t.category === k).reduce((n, t) => n + +t.amount, 0);
const isBill = k => BILLS.includes(k) || (S.caps.find(c => c.category === k)?.every || 1) > 1;
function capState(k) { const cap = capOf(k), v = spentOn(k); return !cap ? null : { k, cap, v, lvl: isBill(k) ? (v > cap ? 'over' : 'ok') : v >= cap ? 'over' : v >= cap * .8 ? 'near' : 'ok' }; }
/* כמה מתוכנן לחודש: היעד, ואם אין יעד אז מה שיורד קבוע */
const fixedOn = k => S.subs.filter(x => x.kind === 'out' && x.category === k).reduce((n, x) => n + x.amount / x.every, 0);
const planOf = k => { const c = S.caps.find(x => x.category === k); return c ? c.amount / c.every : fixedOn(k); };
const planKeys = () => [...new Set([...S.caps.map(c => c.category), ...S.subs.filter(x => x.kind === 'out').map(x => x.category)])];
const planTotal = () => planKeys().reduce((n, k) => n + planOf(k), 0);
const fixedIn = () => S.subs.filter(x => x.kind === 'in').reduce((n, x) => n + x.amount / x.every, 0);
const capText = x => x.v > x.cap ? `עברת ב-${ils(x.v - x.cap)} את היעד של ${ils(x.cap)}` : x.lvl === 'over' ? `הגעת ליעד של ${ils(x.cap)}` : `הוצאת ${ils(x.v)} מתוך ${ils(x.cap)}. נשאר ${ils(x.cap - x.v)}`;
/* האם תשלום קבוע יורד בחודש הזה (Y, M מ-1) */
function dueIn(x, Y, M) { if (x.every === 1 || !x.anchor) return true; const [a, b] = x.anchor.split('-').map(Number), n = Y * 12 + M - a * 12 - b; return n >= 0 && n % x.every === 0; }
/* תשלומים קבועים שיורדים היום או בשלושת הימים הקרובים */
function soonSubs() {
  const [Y, M, D] = today().split('-').map(Number), out = [];
  for (let i = 0; i <= 3; i++) {
    const t = new Date(Y, M - 1, D + i), last = new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate();
    S.subs.forEach(x => { if (x.kind === 'out' && dueIn(x, t.getFullYear(), t.getMonth() + 1) && Math.min(x.day_of_month || 1, last) === t.getDate()) out.push({ ...x, when: i === 0 ? 'היום' : i === 1 ? 'מחר' : `בעוד ${i} ימים` }); });
  }
  return out;
}
/* מה עוד צפוי לרדת עד סוף החודש */
function stillDue() {
  const [Y, M, D] = today().split('-').map(Number), last = new Date(Y, M, 0).getDate();
  return S.subs.filter(x => x.kind === 'out' && dueIn(x, Y, M) && Math.min(x.day_of_month || 1, last) >= D && !S.tx.some(t => t.sub_id === x.id)).reduce((n, x) => n + +x.amount, 0);
}
const sum = (kind) => S.tx.filter(t => t.kind === kind).reduce((s, t) => s + +t.amount, 0);
const subsTotal = () => S.subs.filter(x => x.kind === 'out').reduce((s, x) => s + x.amount / x.every, 0);

/* ---------- views ---------- */
function setupCard() {
  let hid = false; try { hid = localStorage.getItem('money-setup') === S.user.id; } catch (e) {}
  const st = [[planKeys().length, 'data-tab="goals"', 'לקבוע כמה להוציא בחודש'], [S.subs.length, 'data-tab="subs"', 'להוסיף תשלומים קבועים'], [S.pushOn, 'data-pushon', 'להפעיל התראות לטלפון']];
  if (hid || st.every(x => x[0])) return '';
  return `<div class="card mt2"><div class="between"><h2>מה כדאי לעשות קודם</h2><button class="lnk" data-hidesetup>הסתרה</button></div>${st.map((x, i) => `<button class="todo ${x[0] ? 'done' : ''}" ${x[0] ? 'disabled' : x[1]}><i>${x[0] ? '✓' : i + 1}</i><span>${x[2]}</span>${x[0] ? '' : '<b>‹</b>'}</button>`).join('')}</div>`;
}
function vHome() {
  const inc = sum('in'), out = sum('out'), left = inc - out, isNow = S.month === curMonth();
  const byCat = {}; S.tx.filter(t => t.kind === 'out').forEach(t => byCat[t.category] = (byCat[t.category] || 0) + +t.amount);
  const bizIn = S.tx.filter(t => t.biz && t.kind === 'in').reduce((n, t) => n + +t.amount, 0), bizOut = S.tx.filter(t => t.biz && t.kind === 'out').reduce((n, t) => n + +t.amount, 0);
  const soon = isNow ? soonSubs() : [], due = isNow ? stillDue() : 0;
  const warn = isNow ? S.caps.map(c => capState(c.category)).filter(x => x && x.lvl !== 'ok').sort((a, b) => b.v / b.cap - a.v / a.cap) : [];
  const cats = Object.entries(byCat).sort((a, b) => b[1] - a[1]), max = cats[0]?.[1] || 1, idle = planKeys().filter(k => !byCat[k]).length;
  const plan = planTotal(), used = planKeys().reduce((n, k) => n + (byCat[k] || 0), 0);
  const target = +(S.goal?.monthly_save || 0), pct = target ? Math.max(0, Math.min(100, left / target * 100)) : 0;
  return `
  <div class="between"><h1>${monthName(S.month)}</h1>
    <div class="mnav"><button data-m="-1">חודש קודם</button>${isNow ? '' : '<button data-m="1">הבא</button>'}</div></div>
  ${inviteCard()}${whoBar()}
  ${warn.map(x => { const c = catOf('out', x.k); return `<button class="warn ${x.lvl} mt" data-cap="${x.k}"><b>${esc(c[2])}</b><span>${capText(x)}</span></button>`; }).join('')}
  ${shared() && S.who !== S.user.id ? sharedBody(isNow) : ownBody()}`;
  function ownBody() { return `${isNow ? setupCard() : ''}
  <div class="card mt2">
    ${inc ? `<div class="lbl">${left >= 0 ? 'נשאר לך' : 'הוצאת יותר ממה שנכנס'}</div>
    <div class="big ${left < 0 ? 'bad' : ''}"><bdi dir="ltr">${left < 0 ? '−' : ''}${ils(left)}</bdi></div>
    <div class="hint mt">נכנס <b class="g">${ils(inc)}</b><i class="gap"></i>יצא <b>${ils(out)}</b></div>`
    : `<div class="lbl">הוצאת החודש</div><div class="big">${ils(out)}</div>${isNow ? '<div class="hint mt">כדי לראות כמה נשאר, רושמים גם כמה נכנס: + ואז "הכנסה".</div>' : ''}`}
    ${due ? `<div class="hint">עוד צפוי לרדת החודש: ${ils(due)}</div>` : ''}
  </div>
  ${bizIn || bizOut ? `<p class="hint mt">מתוך זה בעסק: נכנס ${ils(bizIn)}, יצא ${ils(bizOut)}</p>` : ''}
  ${S.goal?.haircuts && isNow ? '<button class="btn mt" data-hc>הוספת תספורות</button>' : ''}
  ${plan ? `<button class="card mt" data-tab="goals" style="width:100%;text-align:start"><div class="between"><h2>יעדים</h2><span class="lbl">${ils(used)} מתוך ${ils(plan)}</span></div>
    <div class="bar mt ${used > plan ? 'over' : ''}"><i style="width:${Math.min(100, used / plan * 100)}%"></i></div>
    <div class="hint mt">${used > plan ? `עברת ב-${ils(used - plan)} את סך היעדים` : `נשאר ${ils(plan - used)} עד סך היעדים`}</div></button>` : ''}
  ${soon.map(x => `<div class="soon mt"><span>${esc(x.name)} יורד ${x.when}</span><b>${ils(x.amount)}</b></div>`).join('')}
  ${target ? `<button class="card mt" data-goal style="width:100%;text-align:start"><div class="between"><h2>יעד חיסכון</h2><span class="lbl">${ils(Math.max(0, left))} מתוך ${ils(target)}</span></div>
      <div class="bar mt"><i style="width:${pct}%"></i></div>
      <div class="hint mt">${left >= target ? 'עמדת ביעד החודש' : `חסר עוד ${ils(target - Math.max(0, left))} כדי לעמוד ביעד`}</div></button>` : ''}
  <h2 class="mt2">על מה הלך הכסף</h2>
  ${cats.length ? `<div class="card mt">${cats.map(([k, v]) => { const c = catOf('out', k), cap = capOf(k), over = cap && v > cap; return `<button class="cat" data-cap="${k}"><span class="e">${ic(c[1])}</span><div class="n">${esc(c[2])}<div class="b ${cap ? (over ? 'over' : 'capd') : ''}"><i style="width:${cap ? Math.min(100, v / cap * 100) : v / max * 100}%"></i></div>${cap ? `<div class="s">${over ? `עברת ב-${ils(v - cap)}` : v === cap ? `בדיוק ביעד` : `נשאר ${ils(cap - v)} מתוך ${ils(cap)}`}</div>` : ''}</div><span class="a">${ils(v)}</span></button>`; }).join('')}</div>
  `
    : `<div class="empty">עוד אין הוצאות בחודש הזה.<br>לוחצים על + כדי להוסיף.</div>`}
  ${hasOwe() ? `<button class="side mt2" data-owe><span>${S.goal?.owe_to ? `להחזיר ל${esc(S.goal.owe_to)}` : 'כסף שצריך להחזיר'}</span><b>${ils(Math.max(0, S.owe))}</b></button>` : '<div class="mt2"></div>'}
  ${target ? '' : '<button class="side" data-goal><span>יעד חיסכון</span><b>‹</b></button>'}
  <button class="side" data-applepay><span>רישום קניות מ-Apple Pay</span><b>‹</b></button>
  ${S.pushOn ? '' : '<button class="side" data-pushon><span>התראות לטלפון</span><b>‹</b></button>'}
  <p class="hint mt2" style="text-align:center">${esc(S.user.email)}<i class="gap"></i><button data-logout class="lnk">יציאה</button></p>`; }
}
/* ---------- ביחד ---------- */
const whoBar = () => !shared() ? '' : `<div class="seg s3 mt2"><button class="${S.who === 'all' ? 'on' : ''}" data-who="all">ביחד</button>${people().map(m => `<button class="${S.who === m.user_id ? 'on' : ''}" data-who="${m.user_id}">${esc(m.name)}</button>`).join('')}</div>`;
function inviteCard() {
  if (!invited()) return ''; const o = S.members.find(m => m.user_id !== S.user.id); if (!o) return '';
  const n = esc(o.name);
  return `<div class="card mt2" style="border-color:var(--acc)"><h2>${n} רוצה לחבר את הכסף שלכם</h2>
    <p class="hint mt">אם מאשרים, ${n} יראה כל הוצאה והכנסה שלך, גם מה שכבר נרשם, ואפשר לראות גם את שלו.</p><p class="hint mt">היעדים נשארים פרטיים. אפשר להתנתק בכל רגע.</p>
    <button class="btn primary mt2" data-house="1">אני מסכימה, לחבר</button><button class="btn mt" data-house="0">לא עכשיו</button></div>`;
}
const pick = () => S.all.filter(t => S.who === 'all' || whoOf(t) === S.who);
const tot = (list, kind) => list.filter(t => t.kind === kind).reduce((n, t) => n + +t.amount, 0);
function sharedBody(isNow) {
  const all = S.who === 'all', list = pick(), inc = tot(list, 'in'), out = tot(list, 'out'), left = inc - out, me = S.user.id;
  const cat = {}; list.filter(t => t.kind === 'out').forEach(t => { const c = cat[t.category] = cat[t.category] || { v: 0, by: {} }; c.v += +t.amount; c.by[whoOf(t)] = (c.by[whoOf(t)] || 0) + +t.amount; });
  const rows = Object.entries(cat).sort((a, b) => b[1].v - a[1].v), max = rows[0]?.[1].v || 1;
  return `<div class="card mt2">${inc ? `<div class="lbl">${left >= 0 ? (all ? 'נשאר ביחד' : 'נשאר') : 'יצא יותר ממה שנכנס'}</div><div class="big ${left < 0 ? 'bad' : ''}"><bdi dir="ltr">${left < 0 ? '−' : ''}${ils(left)}</bdi></div><div class="hint mt">נכנס <b class="g">${ils(inc)}</b><i class="gap"></i>יצא <b>${ils(out)}</b></div>` : `<div class="lbl">${all ? 'יצא ביחד' : 'יצא'}</div><div class="big">${ils(out)}</div>`}</div>
  ${all ? `<div class="card mt ppl"><div class="pr h"><span></span><span>יצא</span><span>נכנס</span></div>${people().map(m => { const l = S.all.filter(t => whoOf(t) === m.user_id); return `<button class="pr" data-who="${m.user_id}"><span>${esc(m.name)}</span><b>${ils(tot(l, 'out'))}</b><b class="g">${ils(tot(l, 'in'))}</b></button>`; }).join('')}<div class="pr t"><span>סה״כ</span><b>${ils(out)}</b><b class="g">${ils(inc)}</b></div></div>` : ''}
  ${all && S.goal?.haircuts && isNow ? '<button class="btn mt" data-hc>הוספת תספורות</button>' : ''}
  <h2 class="mt2">על מה הלך הכסף</h2>
  ${rows.length ? `<div class="card mt">${rows.map(([k, c]) => { const x = catOf('out', k); return `<button class="cat" data-catv="${k}"><span class="e">${ic(x[1])}</span><div class="n">${esc(x[2])}<div class="b"><i style="width:${c.v / max * 100}%"></i></div>${all ? `<div class="s">${people().filter(m => c.by[m.user_id]).map(m => `${esc(m.name)} ${ils(c.by[m.user_id])}`).join('<i class="gap"></i>')}</div>` : ''}</div><span class="a">${ils(c.v)}</span></button>`; }).join('')}</div>` : '<div class="empty">עוד אין הוצאות בחודש הזה.</div>'}
  <button class="btn mt" data-tab="list">לכל התנועות</button>
  ${all ? `<button class="side mt2" data-who="${me}"><span>היעדים וההגדרות שלי</span><b>‹</b></button><p class="hint mt2" style="text-align:center"><button class="lnk" data-house="0">לנתק את החיבור ביניכם</button></p>` : ''}`;
}
function openCatView(k) {
  const c = catOf('out', k), list = pick().filter(t => t.kind === 'out' && t.category === k);
  sheet(`<div class="between"><h2>${esc(c[2])}</h2><b class="tot">${ils(tot(list, 'out'))}</b></div><div class="mt2">${list.map(txRow).join('')}</div>`);
}
const tag = t => shared() ? `<em class="tag">${esc(nameOf(whoOf(t)))}</em>` : '';
function openTx(t) {
  if (!t) return; if (t.user_id === S.user.id) return openAdd(t);
  const c = catOf(t.kind, t.category);
  sheet(`<h2>${esc(t.note || c[2])}</h2><div class="big mt">${ils(t.amount)}</div><p class="hint mt">${esc(nameOf(whoOf(t)))}, ${esc(c[2])}, ${dayLabel(t.day)}</p><p class="hint">אפשר לשנות את זה רק מהטלפון של ${esc(nameOf(t.user_id))}.</p><button class="btn primary mt2" data-close>סגירה</button>`);
}
async function houseAnswer(yes) {
  if (!yes && !confirm(invited() ? 'לא לחבר?' : 'לנתק? כל אחד יחזור לראות רק את הכסף שלו.')) return;
  const { error } = await sb.rpc('money_house_answer', { p_yes: yes }); if (error) return toast('לא הצליח. לבדוק שיש אינטרנט ולנסות שוב');
  S.who = 'all'; await loadAll(); render(); scrollTo(0, 0); if (yes) toast('מחוברים');
}

/* ---------- יעדים ---------- */
const everySel = (k, v, attr = `data-evin="${k}"`) => `<select class="ev" ${attr} aria-label="כל כמה זמן">${EVERY.map(e => `<option value="${e[0]}" ${+v === e[0] ? 'selected' : ''}>${e[1]}</option>`).join('')}</select>`;
function goalsTop() {
  const tot = planTotal(), inc = Math.max(fixedIn(), S.month === curMonth() ? sum('in') : 0), l = inc - tot;
  return `<div class="between"><span class="lbl">סה״כ לחודש</span><b class="tot">${ils(tot)}</b></div>${inc && tot ? `<div class="hint">${l >= 0 ? `נכנס ${ils(inc)}, אז יישאר <b class="g">${ils(l)}</b>` : `נכנס ${ils(inc)}. היעדים גבוהים מזה ב-<b class="r">${ils(l)}</b>`}</div>` : ''}`;
}
function vGoals() {
  return `<h1>יעדים</h1><p class="sub">כמה להוציא בחודש על כל דבר. נשמר לבד.${shared() ? ' רק שלך.' : ''}</p>
  <div class="card sticky mt" id="gtop">${goalsTop()}</div>
  ${groups().map(([t, list]) => `<div class="between gh"><h2>${t}</h2><span class="lbl" data-gsum="${esc(t)}">${gsum(list)}</span></div><div class="card tight">${list.map(c => { const cap = S.caps.find(x => x.category === c[0]), fx = fixedOn(c[0]); return `<div class="caprow"><label for="g_${c[0]}">${esc(c[2])}</label>${BILLS.includes(c[0]) || (cap?.every || 1) > 1 ? everySel(c[0], cap?.every || 1) : ''}<input id="g_${c[0]}" class="inp" data-capin="${c[0]}" inputmode="decimal" autocomplete="off" placeholder="${fx ? ils(fx) : '₪'}" value="${cap ? (+cap.amount).toLocaleString('en-US') : ''}"></div>`; }).join('')}</div>`).join('')}
  <button class="btn mt2" data-newcat>+ קטגוריה משלי</button>
  <p class="hint mt">חשבון שמגיע פעם בחודשיים: בוחרים "כל חודשיים" ורושמים את כל הסכום.</p>`;
}
const gsum = list => { const n = list.reduce((a, c) => a + planOf(c[0]), 0); return n ? ils(n) : ''; };
/* מעדכן את הסכומים תוך כדי הקלדה, בלי לצייר מחדש את העמוד */
function goalTyped(k) {
  const v = num($(`#g_${k}`).value), ev = +($(`[data-evin="${k}"]`)?.value || 1);
  S.caps = S.caps.filter(c => c.category !== k); if (v) S.caps.push({ user_id: S.user.id, category: k, amount: v, every: ev });
  $('#gtop').innerHTML = goalsTop();
  groups().forEach(([t, l]) => { const e = [...document.querySelectorAll('[data-gsum]')].find(x => x.dataset.gsum === t); if (e) e.textContent = gsum(l); });
}
const capQ = {}; let capBusy = 0;
/* שומר לפי הסדר, כדי שהקלדה מהירה לא תדרוס ערך חדש בישן */
function storeCap(k) {
  const row = S.caps.find(c => c.category === k); capBusy++;
  capQ[k] = (capQ[k] || Promise.resolve()).then(async () => {
    const { error } = row ? await sb.from('money_caps').upsert(row) : await sb.from('money_caps').delete().eq('category', k);
    if (error) toast('לא נשמר. לבדוק שיש אינטרנט ולנסות שוב');
    return !error;
  }).catch(() => { toast('לא נשמר. לבדוק שיש אינטרנט ולנסות שוב'); return false; }).finally(() => capBusy--);
  return capQ[k];
}
async function goalSave(k) { goalTyped(k); const i = $(`#g_${k}`), v = num(i.value); i.value = v ? v.toLocaleString('en-US') : ''; await storeCap(k); }

function txRow(t) {
  const c = catOf(t.kind, t.category);
  return `<button class="tx" data-tx="${t.id}"><span class="e">${ic(c[1])}</span><div class="n"><div class="t">${esc(t.note || c[2])}</div><div class="s">${tag(t)}${t.note && t.note !== c[2] ? esc(c[2]) : ''}${t.biz ? '<i class="gap"></i>עסק' : ''}${t.owe && t.user_id === S.user.id ? '<i class="gap"></i>להחזיר' : ''}</div></div><span class="a ${t.kind === 'in' ? 'in' : ''}"><bdi dir="ltr">${t.kind === 'in' ? '+' : '−'}${ils(t.amount)}</bdi></span></button>`;
}
function vList() {
  const list = shared() ? pick() : S.tx, days = {}; list.forEach(t => (days[t.day] = days[t.day] || []).push(t));
  return `<h1>תנועות</h1><p class="sub">${monthName(S.month)}${list.length ? `, ${list.length} תנועות` : ''}</p>${whoBar()}` + (Object.entries(days).map(([d, l]) => `<div class="day">${dayLabel(d)}</div>` + l.map(txRow).join('')).join('') || '<div class="empty">אין עדיין תנועות.<br>לוחצים על + כדי להוסיף.</div>');
}

const QUICK = ['rent','arnona','electric','ins','net','phone','vaad','gas'];
function vSubs() {
  const tot = subsTotal(), fin = fixedIn();
  const row = s => { const c = catOf(s.kind, s.category); return `<button class="tx" data-sub="${s.id}"><span class="e">${ic(c[1])}</span><div class="n"><div class="t">${esc(s.name)}</div><div class="s">${EVERY.find(e => e[0] === s.every)[1]}, ב-${s.day_of_month || 1} לחודש${s.every > 1 && s.anchor ? `, הבא ב${nextMonth(s)}` : ''}${s.biz ? '<i class="gap"></i>עסק' : ''}</div></div><span class="a ${s.kind === 'in' ? 'in' : ''}"><bdi dir="ltr">${s.kind === 'in' ? '+' : ''}${ils(s.amount)}</bdi></span></button>`; };
  const outs = S.subs.filter(x => x.kind === 'out'), ins = S.subs.filter(x => x.kind === 'in'), q = QUICK.filter(k => !outs.some(x => x.category === k));
  return `<h1>קבועים</h1><p class="sub">מוסיפים פעם אחת, ומשם זה נרשם לבד בכל פעם</p>
  <div class="card mt2"><div class="lbl">יורד לבד, בממוצע לחודש</div><div class="big">${ils(tot)}</div>${tot ? `<div class="hint mt">כלומר ${ils(tot * 12)} בשנה</div>` : ''}</div>
  <button class="btn primary mt" data-addsub>+ תשלום או הכנסה קבועה</button>
  ${q.length ? `<h2 class="mt2">להוסיף מהר</h2><div class="chips mt">${q.map(k => { const c = catOf('out', k); return `<button class="chip" data-quick="${k}">${ic(c[1])}${c[2]}</button>`; }).join('')}${ins.length ? '' : `<button class="chip" data-quick="work">${ic('💼')}משכורת</button>`}</div>` : ''}
  ${ins.length ? `<div class="between gh"><h2>נכנס</h2><span class="lbl">${ils(fin)} בחודש</span></div>${ins.map(row).join('')}` : ''}
  ${outs.length ? `<div class="between gh"><h2>יוצא</h2></div>${outs.map(row).join('')}` : ''}`;
}
function nextMonth(s) { const [Y, M] = today().split('-').map(Number); for (let i = 0; i < 13; i++) { const t = new Date(Y, M - 1 + i, 1); if (dueIn(s, t.getFullYear(), t.getMonth() + 1) && !(i === 0 && S.month === curMonth() && S.tx.some(x => x.sub_id === s.id))) return MONTHS[t.getMonth()]; } return ''; }

function render() {
  const v = $('#view');
  if (!S.user) return;
  v.innerHTML = S.tab === 'list' ? vList() : S.tab === 'subs' ? vSubs() : S.tab === 'goals' ? vGoals() : vHome();
  document.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === S.tab));
  $('#fab').hidden = false;
}

/* ---------- sheets ---------- */
let lockY = 0, closedAt = 0;
function sheet(html) {
  const w = $('#sheet'), was = !w.hidden, top = was ? w.querySelector('.sheet')?.scrollTop || 0 : 0;
  $('#toast').hidden = true; w.innerHTML = `<div class="sheet ${was ? 'still' : ''}"><div class="grab"></div>${html}</div>`; w.hidden = false;
  if (was) w.querySelector('.sheet').scrollTop = top;
  else { lockY = scrollY; Object.assign(document.body.style, { position: 'fixed', top: -lockY + 'px', left: 0, right: 0 }); }
}
function closeSheet() { if ($('#sheet').hidden) return; closedAt = Date.now(); $('#sheet').hidden = true; $('#sheet').innerHTML = ''; Object.assign(document.body.style, { position: '', top: '', left: '', right: '' }); scrollTo(0, lockY); }

function openAdd(t) {
  S.add = t ? { id: t.id, kind: t.kind, amount: t.amount, category: t.category, note: t.note || '', day: t.day, biz: t.biz, owe: t.owe, pay: t.pay, who: whoOf(t) } : { kind: 'out', amount: '', category: '', note: '', day: today(), biz: false, owe: false, pay: null, who: S.user.id };
  drawAdd();
  if (!t) setTimeout(() => $('#amt')?.focus(), 250);
}
/* הקטגוריות שהכי בשימוש קודם, והשאר ברשימה מסודרת */
function quickCats() {
  const n = {}; S.tx.filter(t => t.kind === 'out' && t.source !== 'sub').forEach(t => n[t.category] = (n[t.category] || 0) + 1);
  const all = groups().flatMap(g => g[1]).map(c => c[0]);
  return [...new Set([...Object.keys(n).sort((x, y) => n[y] - n[x]), ...S.caps.map(c => c.category).filter(k => !BILLS.includes(k)), 'super', 'food', 'bus', 'transport', 'health', 'clothes', 'fun', 'home'])].filter(k => all.includes(k)).slice(0, 8);
}
const catOptions = (sel, first) => `${first ? `<option value="">${first}</option>` : ''}${groups().map(([t, l]) => `<optgroup label="${esc(t)}">${l.map(c => `<option value="${c[0]}" ${sel === c[0] ? 'selected' : ''}>${esc(c[2])}</option>`).join('')}</optgroup>`).join('')}`;
function drawAdd() {
  const a = S.add, q = a.kind === 'in' ? incats().map(c => c[0]) : quickCats();
  if (a.category && !q.includes(a.category)) q.unshift(a.category);
  sheet(`<div class="seg"><button class="${a.kind === 'out' ? 'on' : ''}" data-kind="out">הוצאה</button><button class="${a.kind === 'in' ? 'on' : ''}" data-kind="in">הכנסה</button></div>
  <input id="amt" class="amt mt2" inputmode="decimal" autocomplete="off" placeholder="₪0" value="${esc(a.amount)}">
  <label class="f">${a.kind === 'in' ? 'ממה?' : 'על מה?'}</label>
  <div class="chips">${q.map(k => { const c = catOf(a.kind, k); return `<button class="chip ${a.category === k ? 'on' : ''}" data-cat="${k}">${ic(c[1])}${esc(c[2])}</button>`; }).join('')}</div>
  ${a.kind === 'out' ? `<select id="allcats" class="inp mt" aria-label="כל הקטגוריות">${catOptions('', 'עוד קטגוריות…')}</select>` : ''}
  <div class="chips mt">${isBiz() ? `<button class="chip ${a.biz ? 'on' : ''}" data-flag="biz">של העסק</button>` : ''}${a.kind === 'out' && hasOwe() ? `<button class="chip ${a.owe ? 'on' : ''}" data-flag="owe">${S.goal?.owe_to ? `להחזיר ל${esc(S.goal.owe_to)}` : 'צריך להחזיר'}</button>` : ''}</div>
  ${shared() ? `<label class="f">של מי?</label><div class="chips">${people().map(m => `<button class="chip ${a.who === m.user_id ? 'on' : ''}" data-pwho="${m.user_id}">${esc(m.name)}</button>`).join('')}</div>` : ''}
  <label class="f">הערה (לא חובה)</label><input id="note" class="inp" placeholder="${a.kind === 'in' ? 'למשל: משכורת ינואר' : 'למשל: קניות לשבת'}" value="${esc(a.note)}">
  <label class="f">תאריך</label><input id="day" class="inp" type="date" value="${a.day}">
  <button class="btn primary mt2" data-save>${a.id ? 'שמירת השינוי' : a.kind === 'in' ? 'שמירת ההכנסה' : 'שמירת ההוצאה'}</button>
  ${a.id ? '<button class="btn danger mt" data-del>מחיקה</button>' : ''}`);
}
function readAdd() { const a = S.add; a.amount = num($('#amt').value) || ''; a.note = $('#note').value.trim(); a.day = $('#day').value || today(); }

async function saveAdd() {
  readAdd(); const a = S.add, amount = +a.amount;
  if (!amount || amount <= 0) return toast('כמה כסף?');
  if (!a.category) return toast('על מה? בוחרים קטגוריה');
  const row = { kind: a.kind, amount, category: a.category, note: a.note || null, day: a.day, biz: !!a.biz, owe: a.kind === 'out' && !!a.owe, pay: a.pay || null, ...(shared() ? { who: a.who && a.who !== S.user.id ? a.who : null } : {}) };
  const { error } = a.id ? await sb.from('money_tx').update(row).eq('id', a.id) : await sb.from('money_tx').insert(row);
  if (error) return toast('לא נשמר. לבדוק שיש אינטרנט ולנסות שוב');
  closeSheet(); 
  S.month = a.day.slice(0, 7); await Promise.all([loadMonth(), loadOwe()]); render();
  if (a.kind === 'out' && !a.id && S.month === curMonth() && (!a.who || a.who === S.user.id)) capAlert(a.category);
}
/* מקפיץ התראה כשמתקרבים ליעד, ובכל הוצאה אחרי שעברו אותו */
function capAlert(k) {
  const x = capState(k); if (!x || x.lvl === 'ok') return;
  const last = S.tx.filter(t => t.kind === 'out' && t.category === k).sort((p, q) => q.created_at.localeCompare(p.created_at))[0];
  if (x.lvl === 'near' && last && x.v - last.amount >= x.cap * .8) return; // על התקרבות מתריעים פעם אחת
  const c = catOf('out', k); $('#toast').hidden = true;
  sheet(`<div style="text-align:center;padding:10px 0"><h1 class="mt">${x.v > x.cap ? 'עברת את היעד' : x.lvl === 'over' ? 'הגעת ליעד' : 'מתקרבים ליעד'}</h1><p class="sub mt">${esc(c[2])}: ${capText(x)}</p></div><button class="btn primary mt2" data-close>הבנתי</button>`);
}
/* התראות לטלפון, גם כשהאפליקציה סגורה */
const pushFn = SUPA_URL + '/functions/v1/push';
const pushOk = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
async function checkPush() { try { S.pushOn = pushOk() && Notification.permission === 'granted' && !!(await (await navigator.serviceWorker.ready).pushManager.getSubscription()); } catch (e) { S.pushOn = false; } }
async function dropPush() { try { const x = pushOk() && await (await navigator.serviceWorker.getRegistration())?.pushManager.getSubscription(); if (x) { await sb.from('money_push').delete().eq('endpoint', x.endpoint); await x.unsubscribe(); } } catch (e) {} }
async function pushOn() {
  if (!pushOk()) return sheet('<h2>התראות לטלפון</h2><p class="hint mt">באייפון זה עובד רק כשפותחים את האפליקציה מהאייקון במסך הבית. בספארי: שיתוף, ואז "הוספה למסך הבית".</p><button class="btn primary mt2" data-close>הבנתי</button>');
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
    S.pushOn = true; render(); toast(r.ok ? 'הופעל. נשלחה התראת ניסיון' : 'הופעל, אבל התראת הניסיון לא נשלחה');
  } catch (e) { toast('לא הצליח. לבדוק שיש אינטרנט ולנסות שוב'); }
}

function openGoal() {
  const g = S.goal || {};
  sheet(`<h2>יעד חיסכון</h2><p class="hint">כמה כסף לשים בצד כל חודש? אפשר להתחיל קטן.</p>
  <input id="gm" class="amt mt" inputmode="decimal" placeholder="₪0" value="${esc(g.monthly_save ?? '')}">
  <label class="f">בשביל מה? (לא חובה)</label><input id="gn" class="inp" placeholder="למשל: חופשה" value="${esc(g.goal_name ?? '')}">
  <button class="btn primary mt2" data-savegoal>שמירת היעד</button>`);
}
async function saveGoal() {
  const m = num($('#gm').value);
  const { error } = await sb.from('money_goal').upsert({ user_id: S.user.id, monthly_save: m || null, goal_name: $('#gn').value.trim() || null, updated_at: new Date().toISOString() });
  if (error) return toast('לא נשמר');
  closeSheet(); await loadAll(); render();
}

function openSub(s, pre) {
  S.sub = s ? { ...s } : { kind: 'out', category: 'subs', every: 1, name: '', amount: '', day_of_month: '', biz: false, ...pre };
  drawSub();
}
function drawSub() {
  const s = S.sub, [Y, M] = today().split('-').map(Number), am = s.anchor?.slice(0, 7);
  const months = [...Array(12)].map((_, i) => { const t = new Date(Y, M - 1 + i, 1), v = t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0'); return [v, monthName(v)]; });
  const cur = months.find(m => dueIn(s, ...m[0].split('-').map(Number)))?.[0];
  sheet(`<h2>${s.id ? 'עריכה' : 'קבוע חדש'}</h2>
  <div class="seg mt"><button class="${s.kind === 'out' ? 'on' : ''}" data-skind="out">תשלום</button><button class="${s.kind === 'in' ? 'on' : ''}" data-skind="in">הכנסה</button></div>
  <label class="f">${s.kind === 'in' ? 'ממה?' : 'על מה?'}</label><select id="sc" class="inp">${s.kind === 'in' ? incats().map(c => `<option value="${c[0]}" ${s.category === c[0] ? 'selected' : ''}>${c[2]}</option>`).join('') : catOptions(s.category)}</select>
  <label class="f">שם (לא חובה)</label><input id="sn" class="inp" placeholder="למשל: ביטוח בריאות" value="${esc(s.name)}">
  <label class="f">כמה בכל פעם (₪)</label><input id="sa" class="inp" inputmode="decimal" autocomplete="off" value="${esc(s.amount)}">
  <label class="f">כל כמה זמן?</label><select id="se" class="inp">${EVERY.map(e => `<option value="${e[0]}" ${s.every === e[0] ? 'selected' : ''}>${e[1]}</option>`).join('')}</select>
  <div id="smw" ${s.every === 1 ? 'hidden' : ''}><label class="f">באיזה חודש הפעם הקרובה?</label><select id="sm" class="inp">${months.map(m => `<option value="${m[0]}" ${m[0] === (am && cur || months[0][0]) ? 'selected' : ''}>${m[1]}</option>`).join('')}</select></div>
  <label class="f">באיזה יום בחודש?</label><input id="sd" class="inp" inputmode="numeric" placeholder="1" value="${esc(s.day_of_month ?? '')}">
  ${isBiz() ? `<div class="chips mt2"><button class="chip ${s.biz ? 'on' : ''}" id="sbiz" data-toggle>של העסק</button></div>` : ''}
  <button class="btn primary mt2" data-savesub>${s.kind === 'in' ? 'שמירת ההכנסה' : 'שמירת התשלום'}</button>
  ${s.id ? '<p class="hint mt">שינוי או מחיקה חלים מהפעם הבאה. מה שכבר נרשם נשאר.</p><button class="btn danger mt" data-delsub>מחיקה</button>' : ''}`);
}
function readSub() { const s = S.sub; s.category = $('#sc').value; s.name = $('#sn').value.trim(); s.amount = num($('#sa').value) || ''; s.every = +$('#se').value; s.anchor = s.every === 1 ? null : $('#sm').value + '-01'; const d = parseInt($('#sd').value, 10); s.day_of_month = d >= 1 && d <= 31 ? d : null; if ($('#sbiz')) s.biz = $('#sbiz').classList.contains('on'); }
async function saveSub() {
  readSub(); const s = S.sub;
  if (!s.amount) return toast('כמה כסף?');
  const row = { kind: s.kind, category: s.category, name: s.name || catOf(s.kind, s.category)[2], amount: s.amount, every: s.every, anchor: s.anchor, day_of_month: s.day_of_month || 1, biz: !!s.biz };
  const { error } = s.id ? await sb.from('money_subs').update(row).eq('id', s.id) : await sb.from('money_subs').insert(row);
  if (error) return toast('לא נשמר. לבדוק שיש אינטרנט ולנסות שוב');
  closeSheet(); await loadAll(); render();
}

/* תספורות: פעם אחת בסוף היום */
function openHc() { S.hc = { a: 0, b: 0, bit: 0 }; drawHc(); }
function drawHc() {
  const h = S.hc, n = h.a + h.b, tot = h.a * 50 + h.b * 80;
  h.bit = Math.min(h.bit, tot);
  const step = (k, t, sub) => `<div class="step"><div class="n"><b>${t}</b><div class="s">${sub}</div></div><button data-hstep="${k}:-1" aria-label="פחות">−</button><span class="cnt">${h[k]}</span><button data-hstep="${k}:1" aria-label="עוד">+</button></div>`;
  sheet(`<h2>התספורות של היום</h2>${step('a', '₪50', 'תספורת רגילה')}${step('b', '₪80', 'ביום שאני לא מספר בו')}
  <div class="card mt2" style="text-align:center"><div class="lbl">${n} תספורות</div><div class="big">${ils(tot)}</div></div>
  <label class="f">כמה מזה בביט או פייבוקס? (השאר מזומן)</label><input id="hbit" class="inp" inputmode="decimal" placeholder="₪0" value="${h.bit || ''}">
  <button class="btn primary mt2" data-savehc>שמירת התספורות</button>`);
}
const readHc = () => { S.hc.bit = num($('#hbit').value); };
async function saveHc() {
  readHc(); const h = S.hc, tot = h.a * 50 + h.b * 80;
  if (!tot) return toast('כמה תספורות היו?');
  if (h.bit > tot) return toast('הביט גדול מהסכום הכולל');
  const n = h.a + h.b, note = n === 1 ? 'תספורת אחת' : `${n} תספורות`, base = { kind: 'in', category: 'haircut', note, day: today(), biz: true, owe: false };
  const rows = []; if (tot - h.bit > 0) rows.push({ ...base, amount: tot - h.bit, pay: 'cash' }); if (h.bit > 0) rows.push({ ...base, amount: h.bit, pay: 'bit' });
  const { error } = await sb.from('money_tx').insert(rows);
  if (error) return toast('לא נשמר. לבדוק שיש אינטרנט ולנסות שוב');
  closeSheet(); S.month = curMonth(); await loadMonth(); render();
}
/* קטגוריה אחת: היעד שלה ומה נרשם בה החודש */
function openCap(k) {
  const c = catOf('out', k), list = S.tx.filter(t => t.kind === 'out' && t.category === k), cap = S.caps.find(x => x.category === k), own = S.cats.some(x => x.id === k); S.capk = k;
  sheet(`<div class="between"><h2>${esc(c[2])}</h2><b class="tot">${ils(spentOn(k))}</b></div>
  <label class="f">יעד (להשאיר ריק = בלי יעד)</label><div class="row"><input id="capv" class="inp" inputmode="decimal" autocomplete="off" placeholder="₪" value="${cap ? (+cap.amount).toLocaleString('en-US') : ''}">${BILLS.includes(k) || (cap?.every || 1) > 1 ? everySel(k, cap?.every || 1, 'id="capev"') : ''}</div>
  <button class="btn primary mt" data-savecap>שמירת היעד</button>
  <h2 class="mt2">מה נרשם ב${monthName(S.month)}</h2><div class="mt">${list.length ? list.map(t => `<button class="tx" data-tx="${t.id}"><div class="n"><div class="t">${esc(t.note || c[2])}</div><div class="s">${dayLabel(t.day)}</div></div><span class="a">${ils(t.amount)}</span></button>`).join('') : '<p class="hint">עוד כלום.</p>'}</div>
  ${own ? '<button class="btn mt" data-editcat>שינוי שם או מחיקה</button>' : ''}`);
}
async function saveCap() {
  const k = S.capk, v = num($('#capv').value), ev = +($('#capev')?.value || 1);
  S.caps = S.caps.filter(c => c.category !== k); if (v) S.caps.push({ user_id: S.user.id, category: k, amount: v, every: ev });
  if (!await storeCap(k)) return;
  closeSheet(); await loadAll(); render();
}
/* קטגוריה משלי */
const ICONS = ['🏷️','👶','🧹','☕','🚬','🎨','🌱','🙏','🛠️','🎮','📖','❤️'];
function openCat(id) {
  const c = S.cats.find(x => x.id === id); S.cat = { id, icon: c?.icon || ICONS[0] };
  sheet(`<h2>${c ? 'עריכת קטגוריה' : 'קטגוריה חדשה'}</h2><label class="f">שם</label><input id="cn" class="inp" maxlength="30" placeholder="למשל: עוזרת בית" value="${esc(c?.name || '')}">
  <label class="f">סימן</label><div class="chips">${ICONS.map(i => `<button class="chip ${i === S.cat.icon ? 'on' : ''}" data-icon="${i}" aria-label="סימן">${ic(i)}</button>`).join('')}</div>
  <button class="btn primary mt2" data-savecat>שמירת הקטגוריה</button>${c ? '<button class="btn danger mt" data-delcat>מחיקה</button>' : ''}`);
}
async function saveCat() {
  const name = $('#cn').value.trim(); if (!name) return toast('איך לקרוא לה?');
  if ([...OUT, ...mine().filter(c => !c[3] && c[0] !== S.cat.id)].some(c => c[2] === name)) return toast('כבר יש קטגוריה כזאת');
  const { error } = S.cat.id ? await sb.from('money_cats').update({ name, icon: S.cat.icon }).eq('id', S.cat.id) : await sb.from('money_cats').insert({ id: 'c_' + Date.now().toString(36), name, icon: S.cat.icon });
  if (error) return toast('לא נשמר. לבדוק שיש אינטרנט ולנסות שוב');
  closeSheet(); await loadAll(); render();
}
/* מחיקה בשתי לחיצות באותו כפתור, בלי חלון בתוך חלון */
function sure(b) {
  if (b.dataset.sure) return true;
  const was = b.textContent; b.dataset.sure = 1; b.textContent = 'ללחוץ שוב כדי למחוק'; b.classList.add('on');
  setTimeout(() => { delete b.dataset.sure; b.textContent = was; b.classList.remove('on'); }, 4000);
  return false;
}
async function delCat() {
  if (S.subs.some(x => x.category === S.cat.id)) return toast('יש בה תשלום קבוע. קודם משנים אותו');
  if (!sure($('[data-delcat]'))) return;
  const { error } = await sb.from('money_cats').update({ hidden: true }).eq('id', S.cat.id);
  if (error) return toast('לא נמחק. לבדוק שיש אינטרנט ולנסות שוב');
  await sb.from('money_caps').delete().eq('category', S.cat.id); closeSheet(); await loadAll(); render();
}
/* החזר */
function openOwe() {
  const o = Math.max(0, S.owe);
  sheet(`<h2>${S.goal?.owe_to ? `להחזיר ל${esc(S.goal.owe_to)}` : 'כסף להחזיר'}</h2><div class="big mt">${ils(o)}</div>
  <p class="hint">מסמנים "להחזיר" על הוצאה, והיא מצטברת פה.</p>
  ${o ? `<label class="f">כמה החזרת עכשיו?</label><input id="rp" class="inp" inputmode="decimal" value="${o}"><button class="btn primary mt2" data-saverepay>החזרתי</button>` : ''}`);
}
async function saveRepay() {
  const v = num($('#rp').value);
  if (!v) return toast('כמה החזרת?');
  if (v > S.owe) return toast('זה יותר ממה שצריך להחזיר');
  const { error } = await sb.from('money_repay').insert({ amount: v });
  if (error) return toast('לא נשמר. לבדוק שיש אינטרנט ולנסות שוב');
  closeSheet(); await loadOwe(); render();
}

/* חיבור Apple Pay: קישור אישי שרק מוסיף הוצאות לחשבון הזה */
async function openPay() {
  let { data, error } = await sb.from('money_keys').select('*').maybeSingle();
  if (!data && !error) ({ data, error } = await sb.from('money_keys').insert({}).select().single());
  if (error || !data) return toast('לא נטען. לבדוק שיש אינטרנט ולנסות שוב');
  S.payUrl = `${SUPA_URL}/functions/v1/pay?k=${data.key}`;
  const last = data.last_used && new Date(data.last_used).toLocaleString('he-IL', { timeZone: 'Asia/Jerusalem', day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' });
  sheet(`<h2>רישום קניות מ-Apple Pay</h2>
  <p class="hint">מחברים פעם אחת באפליקציית "קיצורים" באייפון, ומשם כל תשלום ב-Apple Pay נרשם פה לבד.</p>
  <div class="soon mt">${last ? `קנייה אחרונה: ${last}` : 'עוד לא הגיעה קנייה'}</div>
  <button class="btn primary mt2" data-copypay>העתקת הקישור האישי</button>
  <p class="hint mt">הקישור הזה רק שלך. לא לשלוח אותו לאף אחד.</p>
  <p class="hint mt2">נרשם: תשלום בהצמדת הטלפון הזה. לא נרשם: קניות באינטרנט, והצמדה של הכרטיס עצמו. אותן מוסיפים ב-+.</p>`);
}
async function copyPay(b) {
  try { await navigator.clipboard.writeText(S.payUrl); b.textContent = 'הועתק'; }
  catch (e) { b.insertAdjacentHTML('afterend', `<input class="inp mt" dir="ltr" readonly value="${esc(S.payUrl)}">`); toast('ללחוץ לחיצה ארוכה ולהעתיק'); }
}

/* ---------- events ---------- */
document.addEventListener('click', async e => {
  if (Date.now() - closedAt < 400) return; // לחיצה כפולה לא עוברת למסך שמאחור
  const b = e.target.closest('button, [data-goal]'); if (!b) { if (e.target.id === 'sheet') closeSheet(); return; }
  const d = b.dataset;
  if (d.tab) { S.tab = d.tab; try { sessionStorage.setItem('mtab', d.tab); } catch (e) {} render(); scrollTo(0, 0); return; }
  if (d.m) { S.month = shiftMonth(S.month, +d.m); await loadMonth(); render(); return; }
  if (b.id === 'fab') return openAdd();
  if (d.kind) { readAdd(); S.add.kind = d.kind; S.add.category = ''; S.add.biz = false; S.add.owe = false; return drawAdd(); }
  if (d.who) { S.who = d.who; render(); scrollTo(0, 0); return; }
  if (d.pwho) { readAdd(); S.add.who = d.pwho; return drawAdd(); }
  if (d.catv) return openCatView(d.catv);
  if (d.house) return houseAnswer(d.house === '1');
  if (d.cat) { readAdd(); S.add.category = d.cat; if (BIZCAT.includes(d.cat)) S.add.biz = true; return drawAdd(); }
  if (d.flag) { readAdd(); S.add[d.flag] = !S.add[d.flag]; return drawAdd(); }
  if (d.toggle !== undefined) return b.classList.toggle('on');
  if (d.applepay !== undefined) return openPay();
  if (d.copypay !== undefined) return copyPay(b);
  if (d.hc !== undefined) return openHc();
  if (d.hstep) { readHc(); const [k, n] = d.hstep.split(':'); S.hc[k] = Math.max(0, S.hc[k] + +n); return drawHc(); }
  if (d.close !== undefined) return closeSheet();
  if (d.hidesetup !== undefined) { try { localStorage.setItem('money-setup', S.user.id); } catch (e) {} return render(); }
  if (d.newcat !== undefined) return openCat();
  if (d.editcat !== undefined) return openCat(S.capk);
  if (d.icon) { S.cat.icon = d.icon; document.querySelectorAll('[data-icon]').forEach(x => x.classList.toggle('on', x === b)); return; }
  if (d.quick) return openSub(null, d.quick === 'work' ? { kind: 'in', category: 'work' } : { category: d.quick, every: ['arnona', 'electric'].includes(d.quick) ? 2 : 1 });
  if (d.skind) { readSub(); if (S.sub.kind !== d.skind) { S.sub.kind = d.skind; S.sub.category = d.skind === 'in' ? 'work' : 'subs'; } return drawSub(); }
  if (d.pushon !== undefined) return pushOn();
  if (d.cap) return openCap(d.cap);
  if (d.owe !== undefined) return openOwe();
  // שמירות: נועלים את הכפתור כדי שלחיצה כפולה לא תרשום פעמיים
  const saves = { savehc: saveHc, savecap: saveCap, savecat: saveCat, delcat: delCat, saverepay: saveRepay, save: saveAdd, savegoal: saveGoal, savesub: saveSub };
  const sk = Object.keys(saves).find(k => d[k] !== undefined);
  if (sk) { if (b.disabled) return; b.disabled = true; try { await saves[sk](); } finally { b.disabled = false; } return; }
  if (d.del !== undefined) { if (!sure(b)) return; const { error } = await sb.from('money_tx').delete().eq('id', S.add.id); if (error) return toast('לא נמחק. לבדוק שיש אינטרנט ולנסות שוב'); closeSheet(); await Promise.all([loadMonth(), loadOwe()]); render(); return; }
  if (d.tx) return openTx(S.all.find(t => t.id === d.tx));
  if (d.goal !== undefined) return openGoal();
  if (d.addsub !== undefined) return openSub();
  if (d.sub) return openSub(S.subs.find(s => s.id === d.sub));
  if (d.delsub !== undefined) { if (!sure(b)) return; const { error } = await sb.from('money_subs').delete().eq('id', S.sub.id); if (error) return toast('לא נמחק. לבדוק שיש אינטרנט ולנסות שוב'); closeSheet(); await loadAll(); render(); return; }
  if (d.logout !== undefined) { await dropPush(); await sb.auth.signOut(); location.reload(); }
});
document.addEventListener('input', e => { if (e.target.dataset?.capin) goalTyped(e.target.dataset.capin); });
document.addEventListener('change', e => {
  const t = e.target, k = t.dataset?.capin || t.dataset?.evin;
  if (k) return goalSave(k);
  if (t.id === 'allcats' && t.value) { readAdd(); S.add.category = t.value; if (BIZCAT.includes(t.value)) S.add.biz = true; return drawAdd(); }
  if (t.id === 'se') $('#smw').hidden = t.value === '1';
});
document.addEventListener('focusin', e => { if (e.target.dataset?.capin) setTimeout(() => e.target.select?.(), 0); });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset?.capin) e.target.blur(); });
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
  $('#signupBtn').onclick = async () => { const em = $('#em').value.trim(), pw = $('#pw').value; if (pw.length < 6) return $('#lmsg').textContent = 'סיסמה של לפחות 6 תווים.'; const { error } = await sb.auth.signUp({ email: em, password: pw, options: { emailRedirectTo: location.href.split('#')[0] } }); $('#lmsg').textContent = error ? error.message : 'נשלח אליך מייל. לוחצים על הקישור שבו, חוזרים לפה ולוחצים כניסה. אם נפתח שם דף שגיאה זה בסדר, החשבון כבר מאושר.'; };
}

let booted = false;
async function boot(session) {
  S.user = session.user; try { S.tab = sessionStorage.getItem('mtab') || 'home'; } catch (e) {} S.month = curMonth();
  $('#tabs').hidden = false;
  $('#view').innerHTML = '<div class="sk" style="width:45%;height:30px"></div><div class="sk" style="height:120px"></div><div class="sk"></div><div class="sk"></div><div class="sk"></div>';
  await Promise.all([loadAll(), Promise.race([checkPush(), new Promise(r => setTimeout(r, 1500))])]); render();
}
sb.auth.onAuthStateChange((ev, session) => { if (session && !booted) { booted = true; setTimeout(() => boot(session), 0); } if (ev === 'SIGNED_OUT') { booted = false; S.user = null; vLogin(); } });
sb.auth.getSession().then(({ data }) => { if (!data.session) vLogin(); });
document.addEventListener('visibilitychange', async () => { if (!document.hidden && S.user && !document.activeElement?.dataset?.capin && !capBusy && $('#sheet').hidden) { await loadAll(); render(); } });

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => document.addEventListener('visibilitychange', () => !document.hidden && r.update()));
  let reloaded = false; navigator.serviceWorker.addEventListener('controllerchange', () => { if (!reloaded) { reloaded = true; location.reload(); } });
}
