const express = require('express');
const app = express();
app.use(express.json());
const PORT = process.env.PORT || 3000;
const KEY = process.env.TAVILY_API_KEY;
const H = { 'User-Agent': 'NEO-AI/1.0' };

const cache = new Map();
const TTL = 3 * 60 * 60 * 1000;
const getC = k => { const v = cache.get(k); return v && Date.now() - v.t < TTL ? v.r : null; };
const setC = (k, r) => { if (cache.size > 5000) cache.clear(); cache.set(k, { r, t: Date.now() }); };

const getJson = async u => (await fetch(u, { headers: H })).json();

function pickCurrent(cl) {
  const v = cl.filter(c => c.mainsnak && c.mainsnak.datavalue);
  return v.find(c => c.rank === 'preferred')
    || v.find(c => !(c.qualifiers && c.qualifiers.P582))
    || v[v.length - 1];
}

async function holder(title) {
  try {
    const s = await getJson('https://www.wikidata.org/w/api.php?action=wbsearchentities&search='
      + encodeURIComponent(title) + '&language=en&limit=5&format=json');
    for (const it of (s.search || [])) {
      const e = await getJson('https://www.wikidata.org/wiki/Special:EntityData/' + it.id + '.json');
      const c = e.entities[it.id].claims || {};
      const list = c.P1308 || c.P6 || c.P35;
      if (!list) continue;
      const cl = pickCurrent(list);
      if (!cl) continue;
      const hid = cl.mainsnak.datavalue.value.id;
      const h = await getJson('https://www.wikidata.org/wiki/Special:EntityData/' + hid + '.json');
      return h.entities[hid].labels.en.value;
    }
  } catch (e) {}
  return null;
}

async function tavily(q) {
  const r = await fetch('https://api.tavily.com/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + KEY },
    body: JSON.stringify({ query: q, search_depth: 'basic', include_answer: 'basic', max_results: 3 })
  });
  return (await r.json()).answer || null;
}

async function wiki(q) {
  const s = await getJson('https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch='
    + encodeURIComponent(q) + '&format=json');
  if (!s.query || !s.query.search.length) return null;
  const w = await getJson('https://en.wikipedia.org/api/rest_v1/page/summary/'
    + encodeURIComponent(s.query.search[0].title));
  return w.extract || null;
}

const short = t => { const m = t.match(/[^.!?]+[.!?]+/g); return m ? m.slice(0, 2).join(' ').trim() : t; };

app.get('/', (req, res) => res.send('NEO Running - V17 ROBOT!'));

app.post('/api/neo-chat', async (req, res) => {
  const msg = (req.body.message || '').toString().trim().slice(0, 300);
  const lower = msg.toLowerCase();
  const reply = r => res.json({ reply: r });

  if (/^(hi|hello|hey|namaskaram|vanakkam)\b/.test(lower))
    return reply("Hi! I am NEO, your friendly robot. Ask me anything!");

  if (/^[0-9+\-*/().\s]+$/.test(msg) && /[+\-*/]/.test(msg)) {
    try { return reply(msg + ' = ' + Function('"use strict"; return (' + msg + ')')()); } catch (e) {}
  }

  if (/^(what('s| is) )?(the )?(current )?(time|date)( now| today)?\??$/.test(lower))
    return reply('It is ' + new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) + ' IST.');

  const key = lower.replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();
  const c = getC(key);
  if (c) return reply(c);

  if (/\bwho(?:'s| is)\b/i.test(msg)) {
    let t = msg.replace(/\bwho(?:'s| is)\b|\bthe\b|\bcurrent\b|\?/gi, '').trim();
    t = t.split(/\s+/).map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
    const n = await holder(t);
    if (n) { const r = 'The current ' + t + ' is ' + n + '.'; setC(key, r); return reply(r); }
  }

  try {
    let a = KEY ? await tavily(msg) : null;
    if (!a) a = await wiki(msg);
    if (a) { const r = short(a); setC(key, r); return reply(r); }
  } catch (e) { console.log(e.message); }

  return reply('Sorry, I did not get that. Please ask again!');
});
async function tr(text, from, to) {
  try {
    const j = await getJson('https://translate.googleapis.com/translate_a/single?client=gtx&sl='
      + from + '&tl=' + to + '&dt=t&q=' + encodeURIComponent(text));
    return j[0].map(x => x[0]).join('');
  } catch (e) {}
  try {
    const j = await getJson('https://api.mymemory.translated.net/get?q='
      + encodeURIComponent(text) + '&langpair=' + from + '|' + to);
    return j.responseData.translatedText;
  } catch (e) {}
  return text;
}

async function answerEn(msg) {
  const lower = msg.toLowerCase();

  if (/^(hi|hello|hey|namaskaram|vanakkam)\b/.test(lower))
    return 'Hi! I am NEO, your friendly robot. Ask me anything!';

  if (/^[0-9+\-*/().\s]+$/.test(msg) && /[+\-*/]/.test(msg)) {
    try { return msg + ' = ' + Function('"use strict"; return (' + msg + ')')(); } catch (e) {}
  }

  if (/^(what('s| is) )?(the )?(current )?(time|date)( now| today)?\??$/.test(lower))
    return 'It is ' + new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) + ' IST.';

  const key = lower.replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();
  const c = getC(key);
  if (c) return c;

  if (/\bwho(?:'s| is)\b/i.test(msg)) {
    let t = msg.replace(/\bwho(?:'s| is)\b|\bthe\b|\bcurrent\b|\?/gi, '').trim();
    t = t.split(/\s+/).map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
    const n = await holder(t);
    if (n) { const r = 'The current ' + t + ' is ' + n + '.'; setC(key, r); return r; }
  }

  try {
    let a = KEY ? await tavily(msg) : null;
    if (!a) a = await wiki(msg);
    if (a) { const r = short(a); setC(key, r); return r; }
  } catch (e) { console.log(e.message); }
  return null;
}

app.post('/api/neo-chat', async (req, res) => {
  const raw = (req.body.message || '').toString().trim().slice(0, 300);
  const ml = req.body.lang === 'ml';
  const q = ml ? await tr(raw, 'ml', 'en') : raw;
  let a = (await answerEn(q)) || 'Sorry, I did not get that. Please ask again!';
  if (ml) a = await tr(a, 'en', 'ml');
  res.json({ reply: a });
});

app.listen(PORT, () => console.log('NEO V17 Running!'));
