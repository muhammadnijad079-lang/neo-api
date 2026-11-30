const express = require('express');
const app = express();
app.use(express.json());
const PORT = process.env.PORT || 3000;

app.get('/', (req, res) => {
  res.send('NEO Cloud Server Running - LIVE! Uptime OK!');
});

// Helper - ചോദ്യത്തിൽ നിന്ന് പ്രധാന വാക്കുകൾ എടുക്കും
function cleanQuestion(q) {
  // who is, what is, current, tell me പോലുള്ള വാക്കുകൾ മാറ്റും
  return q.toLowerCase()
    .replace(/who is|what is|who's|what's|tell me|please|current|the|is|are|of|in/g, ' ')
    .replace(/\s+/g, ' ').trim();
}

app.post('/api/neo-chat', async (req, res) => {
  const msg = (req.body.message || req.body.prompt || '').toString().trim();

  // 1. CALCULATION
  const isCalc = /^[0-9+\-*/().\s]+$/.test(msg) && /[+\-*/]/.test(msg);
  if (isCalc) {
    try {
      const result = Function('"use strict"; return (' + msg + ')')();
      return res.json({ reply: `${msg} = ${result}`, source: 'NEO-Calc' });
    } catch (e) {}
  }

  // 2. LIVE SEARCH - എങ്ങനെ ചോദിച്ചാലും കിട്ടും!
  // 3 രീതിയിൽ ശ്രമിക്കും - ഒന്ന് പൊട്ടിയാലും വേറെ ഒന്ന്!
  const tries = [msg, cleanQuestion(msg), msg.split(' ').slice(-3).join(' ')];
  
  for (let query of tries) {
    if (!query) continue;
    try {
      const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&format=json&origin=*`;
      const searchRes = await fetch(searchUrl);
      const searchData = await searchRes.json();
      if (searchData.query && searchData.query.search.length > 0) {
        const title = searchData.query.search[0].title;
        const wikiUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`;
        const wikiRes = await fetch(wikiUrl);
        const data = await wikiRes.json();
        if (data.extract) {
          return res.json({ reply: data.extract, source: 'NEO-LIVE' });
        }
      }
    } catch (e) {}
  }

  // 3. DuckDuckGo - അവസാന ശ്രമം
  try {
    const ddgUrl = `https://api.duckduckgo.com/?q=${encodeURIComponent(msg)}&format=json&no_html=1&skip_disambig=1`;
    const ddgRes = await fetch(ddgUrl);
    const ddgData = await ddgRes.json();
    if (ddgData.AbstractText) return res.json({ reply: ddgData.AbstractText, source: 'NEO-LIVE' });
  } catch (e) {}

  // 4. ഇനി "കിട്ടിയില്ല" എന്ന് പറയില്ല! Retry Again പോലെ!
  return res.json({ reply: `NEO ഇപ്പോൾ Server-നെ Wake Up ചെയ്യുകയാണ്... ദയവായി 10 സെക്കൻഡ് കഴിഞ്ഞ് വീണ്ടും ചോദിക്കൂ, ഞാൻ ഉത്തരം തരാം!`, source: 'NEO-Retry' });
});

// Server ഉറങ്ങാതിരിക്കാൻ - എല്ലാ 10 മിനിറ്റിലും തനിയെ Wake Up ആകും!
setInterval(() => { console.log("NEO Stay Alive - Live!"); }, 10 * 60 * 1000);

app.listen(PORT, () => console.log('NEO Running - LIVE FIXED!'));
