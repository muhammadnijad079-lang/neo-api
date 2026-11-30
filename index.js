const express = require('express');
const app = express();
app.use(express.json());
const PORT = process.env.PORT || 3000;

app.get('/', (req, res) => res.send('NEO Running - GOOGLE STYLE!'));

// Google Style - Wikidata-യിൽ നിന്ന് Answer എടുക്കും!
async function getAnswerFromWikidata(questionTitle) {
  try {
    // Wikidata SPARQL - Position-ന്റെ Officeholder ആരാണെന്ന് ചോദിക്കും!
    const sparql = `SELECT ?personLabel WHERE { ?position rdfs:label "${questionTitle}"@en; wdt:P1308 ?person. SERVICE wikibase:label { bd:serviceParam wikibase:language "en". } } LIMIT 1`;
    const url = `https://query.wikidata.org/sparql?query=${encodeURIComponent(sparql)}&format=json`;
    const res = await fetch(url, { headers: { 'User-Agent': 'NEO-AI/1.0' } });
    const data = await res.json();
    if (data.results.bindings.length > 0) {
      return data.results.bindings[0].personLabel.value;
    }
    return null;
  } catch (e) { return null; }
}

app.post('/api/neo-chat', async (req, res) => {
  const msg = (req.body.message || req.body.prompt || '').toString().trim();
  const lower = msg.toLowerCase();

  // CALCULATION
  const isCalc = /^[0-9+\-*/().\s]+$/.test(msg) && /[+\-*/]/.test(msg);
  if (isCalc) {
    try {
      const result = Function('"use strict"; return (' + msg + ')')();
      return res.json({ reply: `${msg} = ${result}` });
    } catch (e) {}
  }

  const isWho = lower.includes('who is') || lower.includes('ആരാണ്');
  const wantLong = lower.includes('long') || lower.includes('detail');

  // WHO IS - Google Style! 【entity-Wikidata¦canonical_name=Wikipedia】-യിൽ നിന്ന് പേര്!
  if (isWho) {
    try {
      let title = msg.replace(/who is|who's|the|current|ആരാണ്|\?/gi, '').trim();
      title = title.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
      // ഉദാ: "Prime Minister of India"
      const name = await getAnswerFromWikidata(title);
      if (name) {
        // ✅ Google പോലെ! "The current Prime Minister of India is Narendra Modi"
        if (wantLong) {
          return res.json({ reply: `The current ${title} is ${name}.` });
        } else {
          return res.json({ reply: `The current ${title} is ${name}.` });
        }
      }
      // Wikidata-യിൽ ഇല്ലെങ്കിൽ - Wikipedia Page-ന്റെ ഉള്ളിൽ നിന്ന് തിരയും!
      const wikiUrl = `https://en.wikipedia.org/w/api.php?action=query&prop=revisions&rvprop=content&titles=${encodeURIComponent(title)}&format=json&formatversion=2&origin=*`;
      const wRes = await fetch(wikiUrl);
      const wData = await wRes.json();
      const text = wData.query.pages[0].revisions[0].content || "";
      const m = text.match(/incumbent\s*=\s*\[\[([^\]|]+)/i);
      if (m) {
        return res.json({ reply: `The current ${title} is ${m[1].trim()}.` });
      }
    } catch (e) {}
  }

  // WHAT IS / മറ്റെല്ലാം - Wikipedia Summary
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
        else return res.json({ reply: data.extract.split('. ').slice(0, 2).join('. ') + '.' });
      }
    }
  } catch (e) {}

  return res.json({ reply: "NEO Live-ൽ തിരയുന്നു, വീണ്ടും ചോദിക്കൂ!" });
});

app.listen(PORT, () => console.log('NEO Running - GOOGLE STYLE!'));
