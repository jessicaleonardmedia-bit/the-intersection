// Reach: the numbers for the crew reach page.
// Website visitors come from Umami Cloud: either its API, with a key kept in Netlify
// settings (UMAMI_API_KEY and UMAMI_WEBSITE_ID, needs Umami's paid plan), or, on the
// free plan, Umami's own share view, with its link kept in Netlify as UMAMI_SHARE_URL. Social numbers come from the weekly
// snapshot form: its Sheet has a "Reach feed" tab, published as CSV, holding only the
// week and the number columns (no comments or notes), and its address is kept in
// Netlify settings (SNAPSHOT_CSV_URL). Only logged-in crew with a role can see it.
// Either source can be missing or down: the page shows what it has.

const ALLOWED_ROLES = ['Executive Producer', 'Content Admin', 'Volunteer'];
const TZ = 'Australia/Melbourne';
const WEEKS = 12;
const DAY = 24 * 60 * 60 * 1000;

const PLATFORMS = [
  { name: 'Instagram', audience: 'Instagram followers', reach: 'Instagram accounts reached this week', reachLabel: 'Accounts reached', engagement: 'Instagram engagement this week' },
  { name: 'Facebook', audience: 'Facebook followers', reach: 'Facebook reach this week', reachLabel: 'Reach', engagement: 'Facebook engagement this week' },
  { name: 'LinkedIn', audience: 'LinkedIn followers', reach: 'LinkedIn impressions this week', reachLabel: 'Impressions', engagement: 'LinkedIn engagement this week' },
  { name: 'YouTube', audience: 'YouTube subscribers', audienceLabel: 'Subscribers', reach: 'YouTube views this week', reachLabel: 'Views', engagement: 'YouTube engagement this week' },
];

function reply(status, body) {
  return {
    statusCode: status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'private, no-store' },
    body: JSON.stringify(body),
  };
}

// ---------- Website (Umami) ----------

// Monday 00:00 in Melbourne for the week holding `date`, as a UTC millisecond time.
function melbourneParts(ms) {
  const f = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  const p = Object.fromEntries(f.formatToParts(new Date(ms)).map((x) => [x.type, x.value]));
  return p;
}
function melbourneMidnight(ymd) {
  // Find the UTC time that is 00:00 on ymd in Melbourne (handles daylight saving).
  const guess = Date.parse(ymd + 'T00:00:00Z');
  for (const offsetHours of [11, 10]) {
    const t = guess - offsetHours * 3600 * 1000;
    const p = melbourneParts(t);
    if (`${p.year}-${p.month}-${p.day}` === ymd && p.hour === '00' && p.minute === '00') return t;
  }
  return guess - 10 * 3600 * 1000;
}
function addDays(ymd, n) {
  const d = new Date(ymd + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
function thisMonday(now) {
  const p = melbourneParts(now);
  const ymd = `${p.year}-${p.month}-${p.day}`;
  const back = { Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4, Sat: 5, Sun: 6 }[p.weekday];
  return addDays(ymd, -back);
}

async function umami(path, params, key) {
  const qs = new URLSearchParams(params).toString();
  const res = await fetch(`https://api.umami.is/v1${path}?${qs}`, {
    headers: { Authorization: `Bearer ${key}`, 'x-umami-api-key': key, Accept: 'application/json' },
  });
  if (!res.ok) throw new Error(`Umami ${path} said ${res.status}: ${(await res.text()).slice(0, 200)}`);
  return res.json();
}

async function websiteNumbers(now) {
  const key = process.env.UMAMI_API_KEY;
  const site = process.env.UMAMI_WEBSITE_ID;
  if (!key || !site) {
    // Umami's free plan has no API. Instead, a producer can make a share link in Umami
    // (website settings, Share) and keep it in Netlify as UMAMI_SHARE_URL. The page then
    // shows Umami's own stats view for crew, and the link stays out of the public code.
    const share = String(process.env.UMAMI_SHARE_URL || '').trim();
    if (/^https:\/\/cloud\.umami\.is\/(analytics\/[a-z]+\/)?share\//.test(share)) return { shareUrl: share };
    return { error: 'settings' };
  }

  const monday = thisMonday(now);
  const sevenAgo = now - 7 * DAY;
  const base = `/websites/${site}`;
  try {
    // Last 7 days, compared with the 7 days before.
    const lastWeek = await umami(`${base}/stats`, { startAt: sevenAgo, endAt: now, compare: 'prev', timezone: TZ }, key);

    // Visitors per finished week, Monday to Sunday, oldest first. This week so far is last.
    const weeks = [];
    for (let i = WEEKS - 1; i >= 0; i--) {
      const start = addDays(monday, -7 * i);
      const startAt = melbourneMidnight(start);
      const endAt = i === 0 ? now : melbourneMidnight(addDays(start, 7)) - 1;
      weeks.push({ week: start, startAt, endAt, soFar: i === 0 });
    }
    const weekStats = await Promise.all(weeks.map((w) =>
      umami(`${base}/stats`, { startAt: w.startAt, endAt: w.endAt, timezone: TZ }, key)));

    const thirty = { startAt: now - 30 * DAY, endAt: now, timezone: TZ, limit: 8 };
    const [pages, referrers] = await Promise.all([
      umami(`${base}/metrics`, { ...thirty, type: 'path' }, key),
      umami(`${base}/metrics`, { ...thirty, type: 'referrer' }, key),
    ]);

    const val = (o, k) => (o && typeof o[k] === 'object' && o[k] !== null ? Number(o[k].value) : Number(o && o[k])) || 0;
    const prev = (o, k) => {
      if (o && o.comparison) return Number(o.comparison[k]) || 0;
      if (o && typeof o[k] === 'object' && o[k] !== null) return Number(o[k].prev) || 0;
      return null;
    };

    // Leave out weeks before tracking started (nothing recorded yet), but keep this week.
    let rows = weeks.map((w, i) => ({ week: w.week, soFar: w.soFar, visitors: val(weekStats[i], 'visitors'), views: val(weekStats[i], 'pageviews') }));
    while (rows.length > 1 && rows[0].visitors === 0 && rows[0].views === 0) rows = rows.slice(1);

    return {
      last7: {
        visitors: val(lastWeek, 'visitors'),
        visitorsBefore: prev(lastWeek, 'visitors'),
        views: val(lastWeek, 'pageviews'),
        viewsBefore: prev(lastWeek, 'pageviews'),
      },
      weeks: rows,
      topPages: (pages || []).map((r) => ({ name: r.x || '/', count: Number(r.y) || 0 })),
      topReferrers: (referrers || []).map((r) => ({ name: r.x || 'Direct or unknown', count: Number(r.y) || 0 })),
    };
  } catch (e) {
    console.error(e.message);
    return { error: 'umami' };
  }
}

// ---------- Socials (weekly snapshot Sheet, published CSV) ----------

function parseCsv(text) {
  const rows = [];
  let row = [], cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); rows.push(row); row = []; cell = '';
    } else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((c) => c.trim() !== ''));
}

function toNumber(s) {
  if (s == null) return null;
  const clean = String(s).replace(/[,\s]/g, '');
  if (clean === '') return null;
  const n = Number(clean);
  return Number.isFinite(n) ? n : null;
}

// The feed tab writes the week as yyyy-mm-dd. Fall back to d/m/yyyy if someone changes it.
function toWeek(s) {
  const t = String(s || '').trim();
  let m = t.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  m = t.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (m) return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  return '';
}

function safeLink(s) {
  try {
    const u = new URL(String(s || '').trim());
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.href : '';
  } catch (e) { return ''; }
}

async function socialNumbers() {
  const url = process.env.SNAPSHOT_CSV_URL;
  if (!url) return { error: 'settings' };
  try {
    const res = await fetch(url, { redirect: 'follow' });
    if (!res.ok) throw new Error(`Sheet said ${res.status}`);
    const rows = parseCsv(await res.text());
    if (rows.length < 2) return { weeks: [] };
    const head = rows[0].map((h) => h.trim().toLowerCase());
    const col = (name) => head.indexOf(name.toLowerCase());
    const weekCol = col('Which week is this for?');
    if (weekCol === -1) throw new Error('No week column in the feed');

    // One row per week: if a week was filled in twice, the later row wins.
    const byWeek = new Map();
    for (const r of rows.slice(1)) {
      const week = toWeek(r[weekCol]);
      if (!week) continue;
      const entry = { week, platforms: {} };
      for (const p of PLATFORMS) {
        entry.platforms[p.name] = {
          audience: toNumber(r[col(p.audience)]),
          reach: toNumber(r[col(p.reach)]),
          engagement: toNumber(r[col(p.engagement)]),
        };
      }
      entry.bestPost = safeLink(r[col('Best post of the week')]);
      entry.websitePick = safeLink(r[col('Post to feature on the website')]);
      entry.websitePickReady = (r[col('Is it ready to go on the website?')] || '').trim();
      byWeek.set(week, entry);
    }
    const weeks = [...byWeek.values()].sort((a, b) => a.week.localeCompare(b.week)).slice(-WEEKS);
    return {
      platforms: PLATFORMS.map((p) => ({ name: p.name, audienceLabel: p.audienceLabel || 'Followers', reachLabel: p.reachLabel })),
      weeks,
    };
  } catch (e) {
    console.error(e.message);
    return { error: 'sheet' };
  }
}

exports.handler = async (event, context) => {
  const user = context.clientContext && context.clientContext.user;
  if (!user) return reply(401, { error: 'login' });

  const roles = (user.app_metadata && user.app_metadata.roles) || [];
  if (!roles.some((r) => ALLOWED_ROLES.includes(r))) return reply(403, { error: 'role' });

  const now = Date.now();
  const [website, socials] = await Promise.all([websiteNumbers(now), socialNumbers()]);
  return reply(200, { updated: new Date(now).toISOString(), website, socials });
};

