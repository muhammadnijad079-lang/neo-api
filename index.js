const express = require('express');
const app = express();
app.use(express.json());
const PORT = process.env.PORT || 3000;

app.get('/', (req, res) => {
  res.send('NEO Cloud Server Running - LIVE!');
});

// === NEO CHAT - LIVE ANSWER - എഴുതി വച്ചത് അല്ല! ===
app.post('/api/neo-chat', async (req, res) => {
  const msg = (req.body.message || req.body.prompt || '').toString().trim();

  // 1. CALCULATION - 111111+1 = 111112 - ഇത് മാത്രം നമ്മുടെ Logic
  const isCalc = /^[0-9+\-*/().\s]+$/.test(msg) && /[+\-*/]/.test(msg);
  if (isCalc) {
    try {
      const result = Function('"use strict"; return (' + msg + ')')();
      return res.json({ reply: `${msg} = ${result}`, source: 'NEO-Calc' });
    } catch (e) {}
  }

  // 2. LIVE SEARCH - ഇവിടെയാണ് Live Update!
  // നീ ചോദിക്കുന്ന സമയത്ത് തന്നെ NEO Live-ൽ പോയി നോക്കും!
  try {
    // 【entity-Wikipedia¦canonical_name=Wikipedia】 Live-ൽ നിന്ന് ഇപ്പോഴത്തെ ശരിയായ ഉത്തരം എടുക്കും
    const wikiUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(msg)}`;
    const wikiRes = await fetch(wikiUrl);
    if (wikiRes.ok) {
      const data = await wikiRes.json();
      if (data.extract) {
        // Live Answer കിട്ടി! എഴുതി വച്ചത് അല്ല, ഇപ്പോഴത്തെ Live Answer!
        return res.json({ reply: data.extract, source: 'NEO-LIVE' });
      }
    }
  } catch (e) {}

  // 3. 【entity-Wikipedia¦canonical_name=Wikipedia】-യിൽ ഇല്ലെങ്കിൽ DuckDuckGo Live-ൽ നോക്കും
  try {
    const ddgUrl = `https://api.duckduckgo.com/?q=${encodeURIComponent(msg)}&format=json&no_html=1&skip_disambig=1`;
    const ddgRes = await fetch(ddgUrl);
    const ddgData = await ddgRes.json();
    if (ddgData.AbstractText) {
      return res.json({ reply: ddgData.AbstractText, source: 'NEO-LIVE-DDG' });
    }
  } catch (e) {}

  return res.json({ reply: `NEO: "${msg}" - Live-ൽ ഇതുവരെ കിട്ടിയില്ല, വീണ്ടും ചോദിക്കൂ!` });
});

app.listen(PORT, () => console.log('NEO Running - LIVE!'));
