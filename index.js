const express = require('express');
const app = express();
app.use(express.json());
const PORT = process.env.PORT || 3000;

app.get('/', (req, res) => {
  res.send('NEO Running - V13 GOOGLE STYLE CLEAN!');
});

app.post('/api/neo-chat', async (req, res) => {
  const msg = (req.body.message || '').toString().trim();
  const lower = msg.toLowerCase();

  if (/^[0-9+\-*/().\s]+$/.test(msg) && /[+\-*/]/.test(msg)) {
    try {
      const result = Function('"use strict"; return (' + msg + ')')();
      return res.json({ reply: msg + ' = ' + result });
    } catch (e) {}
  }

  const isWho = lower.includes('【entity-who¦canonical_name=WHO】 is') || lower.includes('【entity-who¦canonical_name=WHO】 are');
  const wantLong = lower.includes('long') || lower.includes('detail') || lower.includes('explain');

  // 【entity-WHO¦canonical_name=WHO】 IS - Google Style - DuckDuckGo ആദ്യം, 【entity-Wikipedia¦canonical_name=Wikipedia】 രണ്ടാമത്
  if (isWho) {
    try {
      const ddgUrl = 'https://api.duckduckgo.com/?q=' + encodeURIComponent(msg) + '&format=json&no_html=1&skip_disambig=1';
      const ddgRes = await fetch(ddgUrl);
      const ddgData = await ddgRes.json();
      if (ddgData.AbstractText) {
        const short = ddgData.AbstractText.split('. ').slice(0, 2).join('. ') + '.';
        return res.json({ reply: short });
      }
    } catch (e) {}
  }

  // എല്ലാ ചോദ്യത്തിനും - Live Search - Clean Answer!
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
        if (wantLong) {
          return res.json({ reply: wData.extract });
        }
        const clean = wData.extract.split('. ').slice(0, 2).join('. ') + '.';
        return res.json({ reply: clean });
      }
    }
  } catch (e) {}

  try {
    const ddgUrl2 = 'https://api.duckduckgo.com/?q=' + encodeURIComponent(msg) + '&format=json&no_html=1&skip_disambig=1';
    const ddgRes2 = await fetch(ddgUrl2);
    const ddgData2 = await ddgRes2.json();
    if (ddgData2.AbstractText) {
      return res.json({ reply: ddgData2.AbstractText.split('. ').slice(0, 2).join('. ') + '.' });
    }
  } catch (e) {}

  return res.json({ reply: 'NEO: I am learning this, please ask again in a moment!' });
});

app.listen(PORT, () => console.log('NEO V13 Running!'));
