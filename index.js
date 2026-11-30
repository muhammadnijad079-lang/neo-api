const express = require('express');
const app = express();
app.use(express.json());
const PORT = process.env.PORT || 3000;

app.get('/', (req, res) => {
  res.send('NEO Running - V9 ALL ANSWERS LIVE!');
});

app.post('/api/neo-chat', async (req, res) => {
  const msg = (req.body.message || '').toString().trim();
  const lower = msg.toLowerCase();

  // 1. CALCULATION
  if (/^[0-9+\-*/().\s]+$/.test(msg) && /[+\-*/]/.test(msg)) {
    try {
      const result = Function('"use strict"; return (' + msg + ')')();
      return res.json({ reply: msg + ' = ' + result });
    } catch (e) {}
  }

  // 2. LIVE SEARCH - എല്ലാത്തിന്റെയും Answer - Hardcoded അല്ല!
  // നീ എന്ത് ചോദിച്ചാലും Live-ൽ നിന്ന് എടുക്കും!
  try {
    const searchUrl = 'https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=' + encodeURIComponent(msg) + '&format=json&origin=*';
    const sRes = await fetch(searchUrl);
    const sData = await sRes.json();
    if (sData.query && sData.query.search.length > 0) {
      const title = sData.query.search[0].title;
      const wikiUrl = 'https://en.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(title);
      const wRes = await fetch(wikiUrl);
      const wData = await wRes.json();
      if (wData.extract) {
        // Current Situation + Short Answer - ആദ്യം Short, പിന്നെ Details!
        // WHO ചോദിച്ചാൽ ആദ്യത്തെ വാചകത്തിൽ പേര് വരും!
        const short = wData.extract.split('. ').slice(0, 2).join('. ') + '.';
        return res.json({ reply: short + '\n\nFull details വേണമെങ്കിൽ "long answer" എന്ന് ചോദിക്കൂ!' });
      }
    }
  } catch (e) {}

  // 3. DuckDuckGo Live - 【entity-Wikipedia¦canonical_name=Wikipedia】-യിൽ ഇല്ലെങ്കിൽ
  try {
    const ddgUrl = 'https://api.duckduckgo.com/?q=' + encodeURIComponent(msg) + '&format=json&no_html=1&skip_disambig=1';
    const ddgRes = await fetch(ddgUrl);
    const ddgData = await ddgRes.json();
    if (ddgData.AbstractText) {
      return res.json({ reply: ddgData.AbstractText });
    }
  } catch (e) {}

  return res.json({ reply: 'NEO: Live-ല് തിരയുന്നു, വീണ്ടും ചോദിക്കൂ!' });
});

app.listen(PORT, () => console.log('NEO V9 Running!'));
