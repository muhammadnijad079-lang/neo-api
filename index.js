const express = require('express');
const app = express();
app.use(express.json());
const PORT = process.env.PORT || 3000;

app.get('/', (req, res) => res.send('NEO Running - SHORT + LONG LIVE!'));

function makeShort(text) {
  const sentences = text.split('. ');
  let short = sentences.slice(0, 2).join('. ');
  if (!short.endsWith('.')) short += '.';
  return short;
}

app.post('/api/neo-chat', async (req, res) => {
  const msg = (req.body.message || req.body.prompt || '').toString().trim();
  const lower = msg.toLowerCase();

  // 1. CALCULATION
  const isCalc = /^[0-9+\-*/().\s]+$/.test(msg) && /[+\-*/]/.test(msg);
  if (isCalc) {
    try {
      const result = Function('"use strict"; return (' + msg + ')')();
      return res.json({ reply: `${msg} = ${result}` });
    } catch (e) {}
  }

  // 2. SHORT ആണോ LONG ആണോ? - നീ ചോദിച്ചത് നോക്കും!
  const wantLong = lower.includes('long') || lower.includes('detail') || lower.includes('explain') || lower.includes('visthar') || lower.includes('വിശദ') || lower.includes('details') || lower.includes('full');
  const wantShort = lower.includes('short') || lower.includes('churuk') || lower.includes('brief') || lower.includes('ചുരുക്ക');

  // 3. LIVE - Live-ൽ നിന്ന് എടുക്കും!
  try {
    const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(msg)}&format=json&origin=*`;
    const searchRes = await fetch(searchUrl);
    const searchData = await searchRes.json();
    if (searchData.query && searchData.query.search.length > 0) {
      const title = searchData.query.search[0].title;
      const wikiUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`;
      const wikiRes = await fetch(wikiUrl);
      const data = await wikiRes.json();
      if (data.extract) {
        // LONG ചോദിച്ചാൽ LONG, SHORT ചോദിച്ചാൽ SHORT, ഒന്നും പറയാത്തെങ്കിൽ SHORT ആദ്യം!
        if (wantLong) {
          return res.json({ reply: data.extract, source: 'NEO-LIVE-LONG' });
        } else {
          // Default - SHORT ആദ്യം!
          return res.json({ reply: makeShort(data.extract) + "\n\nLong answer വേണമെങ്കിൽ 'long answer' എന്ന് ചോദിക്കൂ!", source: 'NEO-LIVE-SHORT' });
        }
      }
    }
  } catch (e) {}

  // DuckDuckGo Fallback - Live
  try {
    const ddgUrl = `https://api.duckduckgo.com/?q=${encodeURIComponent(msg)}&format=json&no_html=1&skip_disambig=1`;
    const ddgRes = await fetch(ddgUrl);
    const ddgData = await ddgRes.json();
    if (ddgData.AbstractText) {
      if (wantLong) return res.json({ reply: ddgData.AbstractText });
      else return res.json({ reply: makeShort(ddgData.AbstractText) });
    }
  } catch (e) {}

  return res.json({ reply: "NEO Live-ൽ തിരയുന്നു, വീണ്ടും ചോദിക്കൂ!" });
});

app.listen(PORT, () => console.log('NEO Running - SHORT + LONG!'));
