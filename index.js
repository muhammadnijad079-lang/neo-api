const express = require('express');
const app = express();
app.use(express.json());
const PORT = process.env.PORT || 3000;

app.get('/', (req, res) => res.send('NEO Running - WHO NAME FIXED!'));

// Helper - Wikipedia Infobox-ൽ നിന്ന് Incumbent / പേര് എടുക്കും!
async function getNameFromWikipedia(title) {
  try {
    const url = `https://en.wikipedia.org/w/api.php?action=query&prop=revisions&rvprop=content&titles=${encodeURIComponent(title)}&format=json&formatversion=2&origin=*`;
    const res = await fetch(url);
    const data = await res.json();
    const text = data.query.pages[0].revisions[0].content || "";
    // incumbent = [[【entity-Narendra Modi¦canonical_name=Narendra Modi】]] എന്ന് കണ്ടുപിടിക്കും!
    const patterns = [
      /incumbent\s*=\s*\[\[([^\]|]+)/i,
      /officeholder\s*=\s*\[\[([^\]|]+)/i,
      /current\s*=\s*\[\[([^\]|]+)/i,
      /holder\s*=\s*\[\[([^\]|]+)/i,
    ];
    for (let p of patterns) {
      const m = text.match(p);
      if (m) return m[1].trim();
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

  const isWho = lower.startsWith('who is') || lower.includes('who is') || lower.includes('ആരാണ്');
  const wantLong = lower.includes('long') || lower.includes('detail') || lower.includes('explain');

  // WHO IS - ആരാണ്? -> Infobox-ൽ നിന്ന് പേര് മാത്രം!
  if (isWho) {
    try {
      // 1. ചോദ്യത്തിൽ നിന്ന് Title എടുക്കും: "Prime Minister of India"
      let title = msg.replace(/who is|who's|the|current|ആരാണ്|\?/gi, '').trim();
      // Title Capitalize ചെയ്യും: "prime minister of india" -> "Prime Minister of India"
      title = title.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
      
      const name = await getNameFromWikipedia(title);
      if (name) {
        // ✅ പേര് കിട്ടി! Short Paragraph അല്ല, പേര് തന്നെ!
        if (wantLong) {
          return res.json({ reply: `${title} is ${name}. Want more details? Ask 'what is ${title}'` });
        } else {
          return res.json({ reply: `${title} is ${name}.` });
        }
      }
    } catch (e) {}
  }

  // WHAT IS / മറ്റെല്ലാം - Definition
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

app.listen(PORT, () => console.log('NEO Running - WHO NAME!'));
