const express = require('express');
const app = express();
app.use(express.json());
const PORT = process.env.PORT || 3000;

app.get('/', (req, res) => res.send('NEO Running - WHO vs WHAT FIXED!'));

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

  const isWho = lower.startsWith('who is') || lower.startsWith('who are') || lower.includes('who is the') || lower.includes('ആരാണ്');
  const wantLong = lower.includes('long') || lower.includes('detail') || lower.includes('explain');

  // 2. WHO IS - ആരാണ്? -> പേര് മാത്രം! Live-ൽ നിന്ന്!
  if (isWho) {
    try {
      // DuckDuckGo - WHO ചോദ്യത്തിന് പേര് നന്നായി തരും!
      const ddgUrl = `https://api.duckduckgo.com/?q=${encodeURIComponent(msg)}&format=json&no_html=1&skip_disambig=1`;
      const ddgRes = await fetch(ddgUrl);
      const ddgData = await ddgRes.json();
      if (ddgData.AbstractText) {
        // Abstract-ൽ നിന്ന് ആദ്യത്തെ 1 വാചകം മാത്രം - അതിൽ പേര് ഉണ്ടാകും!
        const first = ddgData.AbstractText.split('. ')[0] + '.';
        return res.json({ reply: first + (wantLong ? "\n\n" + ddgData.AbstractText : "") });
      }
      // DuckDuckGo-യിൽ ഇല്ലെങ്കിൽ 【entity-Wikipedia¦canonical_name=Wikipedia】-യിൽ നിന്ന് പേര് എടുക്കും
      const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(msg)}&format=json&origin=*`;
      const sRes = await fetch(searchUrl);
      const sData = await sRes.json();
      if (sData.query && sData.query.search.length > 0) {
        // Search result-ന്റെ Snippet-ൽ നിന്ന് പേര് കിട്ടും!
        // ഉദാ: "【entity-Narendra Modi¦canonical_name=Narendra Modi】 is the Prime Minister..."
        // 【entity-Wikipedia¦canonical_name=Wikipedia】 Search-ന്റെ ആദ്യത്തെ Result-ന്റെ Title അല്ല, Snippet ആണ് നോക്കുന്നത്!
        // നേരിട്ട് 【entity-Wikidata¦canonical_name=Wikipedia】-യിൽ നിന്ന് എടുക്കാൻ ശ്രമിക്കും:
        const wikiUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(sData.query.search[0].title)}`;
        const wRes = await fetch(wikiUrl);
        const wData = await wRes.json();
        if (wData.extract) {
          // Extract-ൽ നിന്ന് "is ..." ഉള്ള വാചകം കണ്ടുപിടിക്കും
          const sentences = wData.extract.split('. ');
          // "【entity-Narendra Modi¦canonical_name=Narendra Modi】" പോലെ പേര് ഉള്ള വാചകം തിരയും
          for (let s of sentences) {
            if (s.includes('is the') && s.length < 150) {
              return res.json({ reply: s + '.' });
            }
          }
          return res.json({ reply: sentences.slice(0, 2).join('. ') + '.' });
        }
      }
    } catch (e) {}
  }

  // 3. WHAT IS / മറ്റെല്ലാം - Definition / Long / Short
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
        if (wantLong) return res.json({ reply: data.extract });
        else {
          const short = data.extract.split('. ').slice(0, 2).join('. ') + '.';
          return res.json({ reply: short });
        }
      }
    }
  } catch (e) {}

  return res.json({ reply: "NEO Live-ൽ തിരയുന്നു, വീണ്ടും ചോദിക്കൂ!" });
});

app.listen(PORT, () => console.log('NEO Running - WHO vs WHAT!'));
