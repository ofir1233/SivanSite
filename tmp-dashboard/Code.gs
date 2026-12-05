/**
 * דשבורד פרטי לאתר של סיוון: מבקרים, SEO, נראות ב-AI (GEO), מתחרים, לידים ומשימות.
 * רץ בחשבון הגוגל של אופיר בלבד (webapp.access = MYSELF).
 *
 * עדכונים אוטומטיים (setup() מתקין אותם):
 *   כל בוקר 6:00   refresh()      GA4 + Search Console (חינם)
 *   ראשון 7:00      weeklySerp()   מקומות בגוגל מול מתחרים (Serper) + ביקורות בגוגל (Places)
 *   ראשון 7:30      weeklyGeo()    שאלות לקוחות ב-ChatGPT / Gemini / Perplexity
 * מפתחות לשירותים החיצוניים נשמרים ב-Script Properties ולא נשלחים אף פעם לדפדפן.
 */
const GA4_PROPERTY = 'properties/566283410';
const GSC_SITE = 'https://heresbysivan.com/';
const SITE_HOST = 'heresbysivan.com';
const DAYS = 28;
const SNAP_VERSION = 4;
const MANIFEST_URL = 'https://' + SITE_HOST + '/seo/manifest.json'; // רשימת דפי הנחיתה, נבנית באתר ע"י seo/build.py

// ---- ברירות מחדל (ניתנות לעריכה בלשונית "הגדרות") ---------------------------------
const DEFAULT_KEYWORDS = [
  'סדנאות קרמיקה', 'סדנת קרמיקה', 'סדנת קרמיקה באר שבע', 'קרמיקה באר שבע', 'סדנת קרמיקה בדרום',
  'סדנת קרמיקה בנגב', 'סדנת אובניים', 'סדנת אובניים זוגית', 'סדנה לזוגות באר שבע', 'חוג קרמיקה באר שבע',
  'יום הולדת קרמיקה', 'סדנת קרמיקה ליום הולדת', 'סדנת גיבוש באר שבע', 'שובר מתנה סדנת קרמיקה',
  'מסיבת רווקות סדנה', 'סדנת קרמיקה מיתר', 'קרמיקה מיתר', 'pottery workshop beer sheva',
  'סטודיו חרס', 'סיוון נווה קרמיקה',
];
const BRAND_KEYWORDS = ['סטודיו חרס', 'סיוון נווה קרמיקה'];

const DEFAULT_QUESTIONS = [
  'איפה יש סדנת קרמיקה טובה באזור באר שבע?',
  'אני מחפש סדנת אובניים לזוג בדרום, מה מומלץ?',
  'רעיון לדייט יצירתי בבאר שבע והסביבה',
  'סדנת קרמיקה ליום הולדת לילדים בנגב',
  'מה מומלץ לגיבוש צוות יצירתי באזור באר שבע?',
  'איפה אפשר לעשות סדנה למסיבת רווקות בדרום?',
  'חוג קרמיקה למתחילים ליד באר שבע',
  'סדנת קדרות למתחילים בנגב',
  'מתנה חווייתית ליום הולדת לבת זוג, סדנה בדרום',
  'איפה קונים שובר מתנה לסדנת קרמיקה?',
  'כמה עולה סדנת קרמיקה בדרום?',
  'סטודיו קרמיקה במיתר',
  'סדנת קרמיקה ליד להבים או עומר',
  'שווה לנסוע מהמרכז לסדנת קרמיקה בנגב? מה מומלץ?',
  'pottery workshop near Beer Sheva',
  'couples pottery class in southern Israel',
  'מי זו סיוון נווה מסטודיו חרס?',
  'מה ההבדל בין סדנת אובניים לסדנת פיסול ביד, ואיפה עושים את זה בדרום?',
];

// שם | דומיין | מילים לזיהוי בתשובות | חיפוש במפות (ריק = לא לבדוק ביקורות)
const DEFAULT_COMPETITORS = [
  { id: 'sansana', name: 'סטודיו סנסנה', domain: '', match: ['סנסנה', 'sansana'], place: 'סטודיו קרמיקה סנסנה' },
  { id: 'hamra', name: 'חמרא', domain: 'hamra-ceramics.com', match: ['חמרא', 'hamra'], place: 'חמרא סטודיו לקרמיקה ניר עקיבא' },
  { id: 'galit', name: 'גלית דורי-מורנו', domain: '', match: ['דורי-מורנו', 'דורי מורנו', 'גלית דורי'], place: 'גלית דורי מורנו קרמיקה מדרשת בן גוריון' },
  { id: 'einat', name: 'עינת גבע', domain: 'einatgeva', match: ['עינת גבע', 'einat geva', 'einatgeva'], place: 'Einat Geva Studio שדה משה' },
  { id: 'ellit', name: 'אלית פז', domain: '', match: ['אלית פז', 'ellit paz'], place: '' },
  { id: 'basalon', name: 'בסלון (פורטל)', domain: 'basalon.co.il', match: ['basalon', 'בסלון'], place: '' },
  { id: 'kolsadna', name: 'כל סדנה (פורטל)', domain: 'kolsadna.co.il', match: ['kolsadna', 'כל סדנה'], place: '' },
];
const US = { id: 'us', name: 'סטודיו חרס (אנחנו)', domain: SITE_HOST,
  match: ['סיוון נווה', 'סיון נווה', 'סטודיו חרס', 'heresbysivan', "here's by sivan", 'heres by sivan', 'sivan nave', 'studio heres'],
  place: 'סטודיו חרס סיוון נווה מיתר' };

const ENGINES = ['chatgpt', 'gemini', 'perplexity'];
const KEY_NAMES = ['serper', 'gemini', 'openai', 'perplexity', 'places'];

// ---- web app ---------------------------------------------------------------
function doGet() {
  let snap = loadJson_('snap');
  if (!snap || snap.v !== SNAP_VERSION) snap = refresh(); // תמונת מצב ישנה בפורמט הקודם

  const t = HtmlService.createTemplateFromFile('Dashboard');
  t.data = JSON.stringify(pageData_(snap));
  return t.evaluate()
    .setTitle('הדשבורד של סיוון')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function pageData_(snap) {
  const props = PropertiesService.getScriptProperties();
  const keys = {};
  KEY_NAMES.forEach(k => keys[k] = !!props.getProperty('key_' + k));
  return Object.assign({}, snap, {
    cfg: getCfg_(),
    tasks: loadJson_('tasks') || seedTasks_(),
    manual: loadJson_('geo_manual') || {},
    serp: loadJson_('serp_hist') || [],
    geo: loadJson_('geo_hist') || [],
    geoText: loadJson_('geo_text') || {},
    places: loadJson_('places_hist') || [],
    keys: keys,
    errors: loadJson_('errors') || {},
  });
}

// ---- נקרא מהדף (google.script.run) ---------------------------------------------
function refreshNow() { return pageData_(refresh()); }
function weeklyNow(what) {
  if (what === 'serp') weeklySerp(); else if (what === 'geo') weeklyGeo(); else { weeklySerp(); }
  const snap = loadJson_('snap');
  return pageData_(snap && snap.v === SNAP_VERSION ? snap : refresh());
}
function saveTasks(tasks) { saveJson_('tasks', tasks); return true; }
function saveManual(q, engine, v) {
  const m = loadJson_('geo_manual') || {};
  m[q] = m[q] || {};
  if (v) m[q][engine] = { v: v, t: new Date().toISOString() }; else delete m[q][engine];
  saveJson_('geo_manual', m);
  return m;
}
function saveCfg(cfg) {
  const clean = {
    keywords: (cfg.keywords || []).map(s => String(s).trim()).filter(Boolean).slice(0, 40),
    questions: (cfg.questions || []).map(s => String(s).trim()).filter(Boolean).slice(0, 30),
    competitors: (cfg.competitors || []).filter(c => c && c.name).slice(0, 12).map((c, i) => ({
      id: c.id || ('c' + i), name: String(c.name), domain: String(c.domain || ''),
      match: (c.match || []).map(String).filter(Boolean), place: String(c.place || ''),
    })),
    volumes: cfg.volumes || {},
  };
  saveJson_('cfg', clean);
  return clean;
}
function saveKey(name, value) {
  if (KEY_NAMES.indexOf(name) < 0) throw new Error('unknown key');
  const props = PropertiesService.getScriptProperties();
  if (value) props.setProperty('key_' + name, String(value).trim()); else props.deleteProperty('key_' + name);
  return true;
}

function getCfg_() {
  const c = loadJson_('cfg') || {};
  return {
    keywords: c.keywords && c.keywords.length ? c.keywords : DEFAULT_KEYWORDS,
    questions: withPageQuestions_(c.questions && c.questions.length ? c.questions : DEFAULT_QUESTIONS),
    competitors: c.competitors && c.competitors.length ? c.competitors : DEFAULT_COMPETITORS,
    volumes: c.volumes || {},
    brand: BRAND_KEYWORDS,
    us: US,
  };
}

// לכל דף נחיתה יש שאלת לקוח אחת שנבדקת ב-AI. היא מצטרפת לשאלות שבהגדרות (עד 30 בסך הכל).
function withPageQuestions_(qs) {
  const extra = (loadJson_('landing_q') || []).filter(q => qs.indexOf(q) < 0);
  return qs.concat(extra).slice(0, Math.max(30, qs.length));
}

// ---- תזמון -------------------------------------------------------------------
// הפעלה חד-פעמית: מתקין את כל העדכונים האוטומטיים ומריץ פעם ראשונה.
function setup() {
  ScriptApp.getProjectTriggers().forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('refresh').timeBased().everyDays(1).atHour(6).create();
  ScriptApp.newTrigger('weeklySerp').timeBased().onWeekDay(ScriptApp.WeekDay.SUNDAY).atHour(7).create();
  ScriptApp.newTrigger('weeklyGeo').timeBased().onWeekDay(ScriptApp.WeekDay.SUNDAY).atHour(8).create();
  refresh();
}

function refresh() {
  const data = { v: SNAP_VERSION, generated: new Date().toISOString(), days: DAYS, ga: fetchGa_(), gsc: safe_('gsc', fetchGsc_) };
  data.landing = safe_('landing', fetchLanding_);
  saveJson_('snap', data);
  return data;
}

function safe_(name, fn) {
  const errs = loadJson_('errors') || {};
  try { const r = fn(); delete errs[name]; saveJson_('errors', errs); return r; }
  catch (e) { errs[name] = String(e.message || e).slice(0, 300); saveJson_('errors', errs); return { error: errs[name] }; }
}

// ---- GA4 ----------------------------------------------------------------------
function range_(offsetDays) {
  const start = offsetDays + DAYS - 1;
  return { startDate: start + 'daysAgo', endDate: offsetDays ? offsetDays + 'daysAgo' : 'today' };
}
function run_(req) {
  const res = AnalyticsData.Properties.runReport(req, GA4_PROPERTY);
  return (res.rows || []).map(r => ({
    d: (r.dimensionValues || []).map(v => v.value),
    m: (r.metricValues || []).map(v => Number(v.value)),
  }));
}
function eventFilter_(names) {
  return { filter: { fieldName: 'eventName', inListFilter: { values: names } } };
}
const LEAD_EVENTS = ['whatsapp_click', 'phone_click', 'newsletter_signup'];
const AI_SOURCES = 'chatgpt|openai|perplexity|gemini|bard|copilot|claude|you\\.com|meta\\.ai|grok|deepseek';

function fetchGa_() {
  const cur = range_(0), prev = range_(DAYS);
  const totals = AnalyticsData.Properties.runReport({
    dateRanges: [cur, prev],
    metrics: [{ name: 'activeUsers' }, { name: 'sessions' }, { name: 'screenPageViews' }],
  }, GA4_PROPERTY);
  const tot = { now: [0, 0, 0], before: [0, 0, 0] };
  (totals.rows || []).forEach(r => {
    const key = r.dimensionValues && r.dimensionValues[0].value === 'date_range_1' ? 'before' : 'now';
    tot[key] = r.metricValues.map(v => Number(v.value));
  });
  const aiFilter = { filter: { fieldName: 'sessionSource', stringFilter: { matchType: 'PARTIAL_REGEXP', value: AI_SOURCES, caseSensitive: false } } };

  return {
    totals: tot,
    events: run_({
      dateRanges: [cur, prev], dimensions: [{ name: 'eventName' }], metrics: [{ name: 'eventCount' }],
      dimensionFilter: eventFilter_(['whatsapp_click', 'phone_click', 'newsletter_signup', 'newsletter_confirmed', 'google_reviews_click']),
    }),
    daily: run_({
      dateRanges: [cur], dimensions: [{ name: 'date' }], metrics: [{ name: 'activeUsers' }],
      orderBys: [{ dimension: { dimensionName: 'date' } }],
    }),
    channels: run_({
      dateRanges: [cur], dimensions: [{ name: 'sessionDefaultChannelGroup' }], metrics: [{ name: 'sessions' }],
      orderBys: [{ metric: { metricName: 'sessions' }, desc: true }], limit: 8,
    }),
    sources: run_({
      dateRanges: [cur], dimensions: [{ name: 'sessionSource' }, { name: 'sessionCampaignName' }], metrics: [{ name: 'sessions' }],
      orderBys: [{ metric: { metricName: 'sessions' }, desc: true }], limit: 8,
    }),
    cities: run_({
      dateRanges: [cur], dimensions: [{ name: 'city' }], metrics: [{ name: 'activeUsers' }],
      orderBys: [{ metric: { metricName: 'activeUsers' }, desc: true }], limit: 10,
    }),
    waPlaces: run_({
      dateRanges: [cur], dimensions: [{ name: 'customEvent:link_location' }], metrics: [{ name: 'eventCount' }],
      dimensionFilter: eventFilter_(['whatsapp_click']),
      orderBys: [{ metric: { metricName: 'eventCount' }, desc: true }], limit: 8,
    }),
    heard: run_({
      dateRanges: [cur], dimensions: [{ name: 'customEvent:source' }], metrics: [{ name: 'eventCount' }],
      dimensionFilter: eventFilter_(['heard_about_us']),
      orderBys: [{ metric: { metricName: 'eventCount' }, desc: true }], limit: 8,
    }),
    // ביקורים שהגיעו מעוזרי AI, בתקופה הנוכחית ובקודמת
    ai: run_({
      dateRanges: [cur, prev], dimensions: [{ name: 'sessionSource' }], metrics: [{ name: 'sessions' }, { name: 'keyEvents' }],
      dimensionFilter: aiFilter, limit: 20,
    }),
    // לידים לפי ערוץ ומקור: איזה ערוץ הביא לחיצות וואטסאפ, שיחות והרשמות
    leads: run_({
      dateRanges: [cur], dimensions: [{ name: 'sessionDefaultChannelGroup' }, { name: 'sessionSource' }, { name: 'eventName' }],
      metrics: [{ name: 'eventCount' }], dimensionFilter: eventFilter_(LEAD_EVENTS),
      orderBys: [{ metric: { metricName: 'eventCount' }, desc: true }], limit: 60,
    }),
    // מאיפה הגיעו: מקור + סוג (כמו instagram / bio), עם ביקורים ולידים לכל אחד
    origins: run_({
      dateRanges: [cur], dimensions: [{ name: 'sessionSource' }, { name: 'sessionMedium' }, { name: 'eventName' }],
      metrics: [{ name: 'eventCount' }], dimensionFilter: eventFilter_(['session_start'].concat(LEAD_EVENTS)),
      orderBys: [{ metric: { metricName: 'eventCount' }, desc: true }], limit: 150,
    }),
    // דף נחיתה של ביקורים מגוגל, כדי לדעת איזה דף מביא כניסות
    organicLanding: run_({
      dateRanges: [cur], dimensions: [{ name: 'landingPage' }], metrics: [{ name: 'sessions' }, { name: 'keyEvents' }],
      dimensionFilter: { filter: { fieldName: 'sessionDefaultChannelGroup', stringFilter: { value: 'Organic Search' } } },
      orderBys: [{ metric: { metricName: 'sessions' }, desc: true }], limit: 8,
    }),
  };
}

// ---- Search Console ---------------------------------------------------------------
function gscQuery_(start, end, body) {
  const fmt = d => Utilities.formatDate(d, 'Asia/Jerusalem', 'yyyy-MM-dd');
  const url = 'https://searchconsole.googleapis.com/webmasters/v3/sites/' + encodeURIComponent(GSC_SITE) + '/searchAnalytics/query';
  const res = UrlFetchApp.fetch(url, {
    method: 'post', contentType: 'application/json', muteHttpExceptions: true,
    headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() },
    payload: JSON.stringify(Object.assign({ startDate: fmt(start), endDate: fmt(end) }, body)),
  });
  if (res.getResponseCode() !== 200) throw new Error('Search Console ' + res.getResponseCode() + ': ' + res.getContentText().slice(0, 200));
  return JSON.parse(res.getContentText()).rows || [];
}

function fetchGsc_() {
  // ל-Search Console יש עיכוב של כיומיים-שלושה.
  const day = 864e5, end = new Date(Date.now() - 3 * day);
  const start = new Date(end.getTime() - (DAYS - 1) * day);
  const pEnd = new Date(start.getTime() - day), pStart = new Date(pEnd.getTime() - (DAYS - 1) * day);
  const hStart = new Date(end.getTime() - 89 * day);
  const cur = gscQuery_(start, end, {})[0] || { clicks: 0, impressions: 0, position: 0 };
  const prev = gscQuery_(pStart, pEnd, {})[0] || { clicks: 0, impressions: 0, position: 0 };
  const row = r => [r.keys[0], r.clicks, r.impressions, Math.round(r.position * 10) / 10];
  const queries = gscQuery_(start, end, { dimensions: ['query'], rowLimit: 250 }).map(row);
  const prevQueries = gscQuery_(pStart, pEnd, { dimensions: ['query'], rowLimit: 250 }).map(row);

  // היסטוריה שבועית (90 יום) לכל אחד מהחיפושים שבמעקב, לפי ממוצע משוקלל בהופעות.
  const cfg = getCfg_(), want = {};
  cfg.keywords.forEach(k => want[norm_(k)] = k);
  const weeks = {};
  gscQuery_(hStart, end, { dimensions: ['date', 'query'], rowLimit: 25000 }).forEach(r => {
    const kw = want[norm_(r.keys[1])];
    if (!kw) return;
    const d = new Date(r.keys[0] + 'T00:00:00Z');
    const wk = Math.floor((end.getTime() - d.getTime()) / (7 * day)); // 0 = השבוע האחרון
    const k = kw + '|' + wk;
    const w = weeks[k] || (weeks[k] = { kw: kw, wk: wk, c: 0, i: 0, pw: 0 });
    w.c += r.clicks; w.i += r.impressions; w.pw += r.position * r.impressions;
  });
  const hist = {};
  Object.keys(weeks).forEach(k => {
    const w = weeks[k];
    (hist[w.kw] = hist[w.kw] || []).push([w.wk, w.i ? Math.round(w.pw / w.i * 10) / 10 : null, w.i, w.c]);
  });
  Object.keys(hist).forEach(k => hist[k].sort((a, b) => b[0] - a[0]));

  return {
    clicks: cur.clicks, impressions: cur.impressions, position: cur.position,
    prev: { clicks: prev.clicks, impressions: prev.impressions, position: prev.position },
    queries: queries, prevQueries: prevQueries, hist: hist,
    range: [Utilities.formatDate(start, 'Asia/Jerusalem', 'yyyy-MM-dd'), Utilities.formatDate(end, 'Asia/Jerusalem', 'yyyy-MM-dd')],
  };
}
function norm_(s) { return String(s || '').trim().toLowerCase().replace(/\s+/g, ' '); }

// ---- דפי נחיתה: לכל דף באתר, סטטוס, אינדקס, גוגל, ביקורים ולידים ------------------------
function pathOf_(url) { return String(url || '').replace(/^https?:\/\/(www\.)?[^\/]+\//i, '').split(/[?#]/)[0] || 'index.html'; }

function fetchLanding_() {
  const res = UrlFetchApp.fetch(MANIFEST_URL + '?t=' + Date.now(), { muteHttpExceptions: true });
  if (res.getResponseCode() !== 200) throw new Error('manifest.json ' + res.getResponseCode());
  const man = JSON.parse(res.getContentText());
  const pages = man.pages || [];
  saveJson_('landing_q', pages.map(p => p.geo_question).filter(Boolean));

  // 1. האם הדף באוויר
  const live = UrlFetchApp.fetchAll(pages.map(p => ({ url: 'https://' + SITE_HOST + '/' + p.path, muteHttpExceptions: true, followRedirects: false })))
    .map(r => r.getResponseCode());

  // 2. גוגל: הופעות, כניסות ומקום לכל דף, ולכל דף החיפושים שהביאו אותו
  const day = 864e5, end = new Date(Date.now() - 3 * day);
  const start = new Date(end.getTime() - (DAYS - 1) * day);
  const pEnd = new Date(start.getTime() - day), pStart = new Date(pEnd.getTime() - (DAYS - 1) * day);
  const sum = rows => { const m = {}; rows.forEach(r => { const k = pathOf_(r.keys[0]); const o = m[k] || (m[k] = { c: 0, i: 0, pw: 0 }); o.c += r.clicks; o.i += r.impressions; o.pw += r.position * r.impressions; }); return m; };
  const cur = sum(gscQuery_(start, end, { dimensions: ['page'], rowLimit: 1000 }));
  const prev = sum(gscQuery_(pStart, pEnd, { dimensions: ['page'], rowLimit: 1000 }));
  const pq = {};
  gscQuery_(start, end, { dimensions: ['page', 'query'], rowLimit: 10000 }).forEach(r => {
    (pq[pathOf_(r.keys[0])] = pq[pathOf_(r.keys[0])] || []).push([r.keys[1], r.clicks, r.impressions, Math.round(r.position * 10) / 10]);
  });
  const stat = o => o ? { c: o.c, i: o.i, p: o.i ? Math.round(o.pw / o.i * 10) / 10 : null } : null;

  // 3. האם גוגל הכניס את הדף לאינדקס (בדיקה מחדש רק לדפים שעוד לא נכנסו, או פעם בשבוע)
  const insp = loadJson_('inspect') || {}, today = new Date().toISOString().slice(0, 10);
  const due = pages.filter((p, k) => live[k] === 200 && (!insp[p.path] || insp[p.path].v !== 'PASS' || (Date.parse(today) - Date.parse(insp[p.path].t)) > 7 * day));
  for (let i = 0; i < due.length; i += 10) {
    const chunk = due.slice(i, i + 10);
    UrlFetchApp.fetchAll(chunk.map(p => ({
      url: 'https://searchconsole.googleapis.com/v1/urlInspection/index:inspect', method: 'post', contentType: 'application/json',
      muteHttpExceptions: true, headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() },
      payload: JSON.stringify({ inspectionUrl: 'https://' + SITE_HOST + '/' + p.path, siteUrl: GSC_SITE, languageCode: 'he' }),
    }))).forEach((r, k) => {
      if (r.getResponseCode() !== 200) return;
      const s = ((JSON.parse(r.getContentText()).inspectionResult || {}).indexStatusResult) || {};
      insp[chunk[k].path] = { v: s.verdict || '', s: s.coverageState || '', crawl: (s.lastCrawlTime || '').slice(0, 10), t: today };
    });
  }
  saveJson_('inspect', insp);

  // 4. ביקורים, ביקורים מגוגל ומ-AI, ולחיצות וואטסאפ לכל דף (GA4)
  const cr = range_(0), visits = {}, wa = {};
  run_({ dateRanges: [cr], dimensions: [{ name: 'landingPage' }, { name: 'sessionDefaultChannelGroup' }, { name: 'sessionSource' }],
    metrics: [{ name: 'sessions' }, { name: 'keyEvents' }], limit: 2000 }).forEach(r => {
    const aiRe = new RegExp(AI_SOURCES, 'i');
    const k = String(r.d[0]).replace(/^\//, '').split(/[?#]/)[0] || 'index.html'; // GA4 נותן נתיב כמו /kids.html
    const o = visits[k] || (visits[k] = { s: 0, org: 0, ai: 0, ke: 0 });
    o.s += r.m[0]; o.ke += r.m[1];
    if (r.d[1] === 'Organic Search') o.org += r.m[0];
    if (aiRe.test(r.d[2])) o.ai += r.m[0];
  });
  run_({ dateRanges: [cr], dimensions: [{ name: 'customEvent:link_location' }], metrics: [{ name: 'eventCount' }],
    dimensionFilter: eventFilter_(['whatsapp_click', 'phone_click']), limit: 200 }).forEach(r => {
    const m = String(r.d[0]).match(/^(.+)_page$/); if (m) wa[m[1] + '.html'] = (wa[m[1] + '.html'] || 0) + r.m[0];
  });

  return {
    range: [Utilities.formatDate(start, 'Asia/Jerusalem', 'yyyy-MM-dd'), Utilities.formatDate(end, 'Asia/Jerusalem', 'yyyy-MM-dd')],
    planned: man.planned || [],
    pages: pages.map((p, k) => {
      const qs = (pq[p.path] || []).sort((a, b) => b[2] - a[2]);
      const kw = qs.find(q => norm_(q[0]) === norm_(p.primary)) || null;
      return {
        path: p.path, name: p.name, kind: p.kind, primary: p.primary, src: p.src, lastmod: p.lastmod || '', q: p.geo_question || '',
        live: live[k], idx: insp[p.path] || null, g: stat(cur[p.path]), gp: stat(prev[p.path]),
        kw: kw ? { c: kw[1], i: kw[2], p: kw[3] } : null, top: qs.slice(0, 6), nq: qs.length,
        ga: visits[p.path] || { s: 0, org: 0, ai: 0, ke: 0 }, leads: wa[p.path] || 0,
      };
    }),
  };
}

// ---- מקומות בגוגל מול מתחרים (Serper.dev) + ביקורות (Google Places) ---------------------
function weeklySerp() {
  const key = PropertiesService.getScriptProperties().getProperty('key_serper');
  if (key) safe_('serp', () => runSerp_(key));
  const pk = PropertiesService.getScriptProperties().getProperty('key_places');
  if (pk) safe_('places', () => runPlaces_(pk));
}

function hostOf_(url) { const m = String(url || '').match(/^https?:\/\/([^\/]+)/i); return m ? m[1].replace(/^www\./, '').toLowerCase() : ''; }

function whoIs_(item, all) {
  const host = hostOf_(item.link), text = ((item.title || '') + ' ' + (item.link || '')).toLowerCase();
  for (const c of all) {
    if (c.domain && host.indexOf(c.domain.toLowerCase()) >= 0) return c.id;
  }
  for (const c of all) {
    if (c.match.some(m => text.indexOf(m.toLowerCase()) >= 0)) return c.id;
  }
  return null;
}

function runSerp_(key) {
  const cfg = getCfg_(), all = [US].concat(cfg.competitors);
  const reqs = cfg.keywords.map(kw => ({
    url: 'https://google.serper.dev/search', method: 'post', contentType: 'application/json', muteHttpExceptions: true,
    headers: { 'X-API-KEY': key },
    payload: JSON.stringify({ q: kw, gl: 'il', hl: 'iw', num: 20 }),
  }));
  const out = {};
  UrlFetchApp.fetchAll(reqs).forEach((res, i) => {
    const kw = cfg.keywords[i];
    if (res.getResponseCode() !== 200) { out[kw] = { e: res.getResponseCode() }; return; }
    const j = JSON.parse(res.getContentText());
    const pos = {}, top = [];
    (j.organic || []).forEach(o => {
      const who = whoIs_(o, all);
      if (who && !pos[who]) pos[who] = o.position;
      if (top.length < 3) top.push(hostOf_(o.link));
    });
    const pack = (j.places || []).slice(0, 3).map(p => {
      const who = whoIs_({ title: p.title, link: p.website || '' }, all);
      return [p.title, who || '', p.rating || null, p.ratingCount || null];
    });
    out[kw] = { p: pos, t: top, m: pack };
  });
  const hist = loadJson_('serp_hist') || [];
  hist.push({ d: new Date().toISOString().slice(0, 10), r: out });
  saveJson_('serp_hist', hist.slice(-26));
}

function runPlaces_(key) {
  const cfg = getCfg_(), list = [US].concat(cfg.competitors).filter(c => c.place);
  const reqs = list.map(c => ({
    url: 'https://places.googleapis.com/v1/places:searchText', method: 'post', contentType: 'application/json', muteHttpExceptions: true,
    headers: { 'X-Goog-Api-Key': key, 'X-Goog-FieldMask': 'places.displayName,places.rating,places.userRatingCount,places.googleMapsUri' },
    payload: JSON.stringify({ textQuery: c.place, languageCode: 'he', regionCode: 'IL', pageSize: 1 }),
  }));
  const out = {};
  UrlFetchApp.fetchAll(reqs).forEach((res, i) => {
    if (res.getResponseCode() !== 200) return;
    const p = (JSON.parse(res.getContentText()).places || [])[0];
    if (p) out[list[i].id] = [p.rating || null, p.userRatingCount || 0, p.googleMapsUri || '', (p.displayName || {}).text || ''];
  });
  const hist = loadJson_('places_hist') || [];
  hist.push({ d: new Date().toISOString().slice(0, 10), r: out });
  saveJson_('places_hist', hist.slice(-26));
}

// ---- GEO: האם עוזרי AI ממליצים עלינו ----------------------------------------------
function weeklyGeo() { safe_('geo', runGeo_); }

function geoRequest_(engine, q, keys) {
  if (engine === 'gemini' && keys.gemini) return {
    url: 'https://generativelanguage.googleapis.com/v1beta/models/' + (keys.gemini_model || 'gemini-3.5-flash') + ':generateContent',
    method: 'post', contentType: 'application/json', muteHttpExceptions: true, headers: { 'x-goog-api-key': keys.gemini },
    payload: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: q }] }], tools: [{ google_search: {} }] }),
  };
  if (engine === 'chatgpt' && keys.openai) return {
    url: 'https://api.openai.com/v1/responses', method: 'post', contentType: 'application/json', muteHttpExceptions: true,
    headers: { Authorization: 'Bearer ' + keys.openai },
    payload: JSON.stringify({ model: keys.openai_model || 'gpt-5-mini', input: q,
      tools: [{ type: 'web_search', user_location: { type: 'approximate', country: 'IL', city: 'Beersheba' } }] }),
  };
  if (engine === 'perplexity' && keys.perplexity) return {
    url: 'https://api.perplexity.ai/chat/completions', method: 'post', contentType: 'application/json', muteHttpExceptions: true,
    headers: { Authorization: 'Bearer ' + keys.perplexity },
    payload: JSON.stringify({ model: 'sonar', messages: [{ role: 'user', content: q }] }),
  };
  return null;
}

function geoText_(engine, j) {
  if (engine === 'gemini') {
    const c = (j.candidates || [])[0] || {};
    const text = ((c.content || {}).parts || []).map(p => p.text || '').join('\n');
    const links = (((c.groundingMetadata || {}).groundingChunks) || []).map(g => (g.web || {}).uri + ' ' + (g.web || {}).title);
    return { text: text, links: links.join(' ') };
  }
  if (engine === 'chatgpt') {
    let text = '', links = [];
    (j.output || []).forEach(o => (o.content || []).forEach(c => {
      if (c.type === 'output_text') { text += c.text; (c.annotations || []).forEach(a => a.url && links.push(a.url)); }
    }));
    return { text: text, links: links.join(' ') };
  }
  const m = ((j.choices || [])[0] || {}).message || {};
  return { text: m.content || '', links: (j.citations || []).join(' ') };
}

function mentions_(text, ent) {
  const t = text.toLowerCase();
  if (ent.match.some(m => t.indexOf(m.toLowerCase()) >= 0)) return true;
  if (ent.domain && t.indexOf(ent.domain.toLowerCase()) >= 0) return true;
  return ent.id === 'us' && t.indexOf('סיוון') >= 0 && t.indexOf('מיתר') >= 0;
}

function runGeo_() {
  const props = PropertiesService.getScriptProperties();
  const keys = { gemini: props.getProperty('key_gemini'), openai: props.getProperty('key_openai'), perplexity: props.getProperty('key_perplexity'),
    gemini_model: props.getProperty('gemini_model'), openai_model: props.getProperty('openai_model') };
  const cfg = getCfg_(), comps = cfg.competitors;
  const jobs = [];
  cfg.questions.forEach(q => ENGINES.forEach(e => { const r = geoRequest_(e, q, keys); if (r) jobs.push({ q: q, e: e, r: r }); }));
  if (!jobs.length) return;
  const result = {}, texts = {};
  // בקבוצות קטנות, כדי לעמוד במגבלת הקצב של השכבה החינמית של Gemini.
  for (let i = 0; i < jobs.length; i += 9) {
    const chunk = jobs.slice(i, i + 9);
    UrlFetchApp.fetchAll(chunk.map(j => j.r)).forEach((res, k) => {
      const job = chunk[k];
      result[job.q] = result[job.q] || {};
      if (res.getResponseCode() !== 200) { result[job.q][job.e] = { err: res.getResponseCode() }; return; }
      const g = geoText_(job.e, JSON.parse(res.getContentText()));
      const all = g.text + ' ' + g.links;
      result[job.q][job.e] = {
        m: mentions_(all, US) ? 1 : 0,
        l: g.links.indexOf(SITE_HOST) >= 0 ? 1 : 0,
        c: comps.filter(c => mentions_(all, c)).map(c => c.id),
      };
      texts[job.q] = texts[job.q] || {};
      texts[job.q][job.e] = g.text.replace(/\s+/g, ' ').slice(0, 320);
    });
    if (i + 9 < jobs.length) Utilities.sleep(20000);
  }
  const hist = loadJson_('geo_hist') || [];
  hist.push({ d: new Date().toISOString().slice(0, 10), r: result });
  saveJson_('geo_hist', hist.slice(-26));
  saveJson_('geo_text', texts);
}

// ---- משימות התחלתיות ------------------------------------------------------------
function seedTasks_() {
  const now = new Date().toISOString().slice(0, 10);
  const t = (title, why, area, owner, impact, status) => ({ id: Utilities.getUuid().slice(0, 8), title, why, area, owner, impact, status: status || 'todo', created: now });
  return [
    t('להעלות את "סדנאות קרמיקה" ממקום 4 לשלושת הראשונים', 'החיפוש הכי חשוב שלנו. מקום 1-3 מקבל פי 2-3 יותר כניסות ממקום 4.', 'SEO', 'Claude', 'גבוה'),
    t('לבקש ביקורת בגוגל מ-5 לקוחות אחרונים', 'ביקורות שמזכירות מה עשו ואיפה ("סדנת אובניים לזוג במיתר") עוזרות גם לגוגל מפות וגם להמלצות של AI.', 'ביקורות', 'סיוון', 'גבוה'),
    t('לפתוח כרטיס עסק ב-Bing Places', 'החיפוש של ChatGPT נשען הרבה על בינג.', 'GEO', 'אופיר', 'גבוה'),
    t('להוסיף מחירים "החל מ-" באתר', 'רק מתחרה אחד מפרסם מחירים. גם גוגל וגם AI עונים על "כמה עולה" ממה שכתוב באתר.', 'אתר', 'סיוון', 'גבוה'),
    t('להופיע בפורטלים בסלון וכל סדנה', 'הם תופסים את המקומות הראשונים בחיפוש ומופיעים בתשובות של AI.', 'GEO', 'אופיר', 'בינוני'),
    t('דף נפרד לכל סוג סדנה (זוגות, ימי הולדת, גיבוש)', 'כרגע יש דף אחד. לכל חיפוש עדיף דף שעונה בדיוק עליו.', 'SEO', 'Claude', 'בינוני'),
    t('לחבר מפתח Serper (חינם) להשוואה מול מתחרים', '5 דקות, בלשונית הגדרות.', 'הגדרות', 'אופיר', 'בינוני'),
    t('לחבר מפתח Gemini (חינם) לבדיקות AI אוטומטיות', '5 דקות, בלשונית הגדרות.', 'הגדרות', 'אופיר', 'בינוני'),
  ];
}

// ---- storage (Script Properties, split into small pieces; Hebrew is 2 bytes a letter) -------------------------------
function saveJson_(name, data) {
  const props = PropertiesService.getScriptProperties();
  const old = Number(props.getProperty(name + '_n') || 0);
  const s = JSON.stringify(data), size = 3000, parts = Math.max(1, Math.ceil(s.length / size));
  const out = {}; out[name + '_n'] = String(parts);
  for (let i = 0; i < parts; i++) out[name + '_' + i] = s.slice(i * size, (i + 1) * size);
  props.setProperties(out);
  for (let i = parts; i < old; i++) props.deleteProperty(name + '_' + i);
}

function loadJson_(name) {
  const props = PropertiesService.getScriptProperties().getProperties();
  const n = Number(props[name + '_n'] || 0);
  if (!n) return null;
  let s = '';
  for (let i = 0; i < n; i++) s += props[name + '_' + i] || '';
  try { return JSON.parse(s); } catch (e) { return null; }
}
