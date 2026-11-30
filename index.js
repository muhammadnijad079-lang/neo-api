const 【entity-express¦canonical_name=express】 = require('【entity-express¦canonical_name=express】');
const app = 【entity-express¦canonical_name=express】();
app.use(【entity-express¦canonical_name=express】.json());
const PORT = process.env.PORT || 3000;
app.get('/', (req, res) => res.send('NEO Running - V5 FINAL!'));

async function getInfoboxValue(title, keys) {
  try {
    const url = `https://en.wikipedia.org/w/api.php?action=query&prop=revisions&rvprop=content&titles=${encodeURIComponent(title)}&format=json&formatversion=2&origin=*`;
    const r = await fetch(url);
    const d = await r.json();
    const text = d.query.pages[0].revisions[0].content || "";
    for (let k of keys) {
      const re = new RegExp(k + "\\s*=\\s*([^\\n\\|]+)", "i");
      const m = text.match(re);
      if (m) return m[1].replace(/\[\[|\]\]/g, '').replace(/<[^>]+>/g, '').trim();
    }
    return null;
  } catch (e) { return null; }
}

app.post('/api/neo-chat', async (req, res) => {
  const msg = (req.body.message || '').toString().trim();
  const lower = msg.toLowerCase();

  if (/^[0-9+\-*/().\s]+$/.test(msg) && /[+\-*/]/.test(msg)) {
    try {
      const result = Function('"use strict"; return (' + msg + ')')();
      return res.json({ reply: `${msg} = ${result}` });
    } catch (e) {}
  }

  // WHO IS - Infobox-ൽ നിന്ന് പേര് മാത്രം!
  if (lower.includes('who is')) {
    // Prime Minister
    if (lower.includes('prime minister') && lower.includes('india')) {
      const name = await getInfoboxValue('Prime Minister of India', ['incumbent']);
      if (name) return res.json({ reply: `The current Prime Minister of India is ${name}.` });
    }
    // Founder of Google
    if (lower.includes('founder') && lower.includes('google')) {
      const founders = await getInfoboxValue('Google', ['founders', 'founder']);
      if (founders) return res.json({ reply: `The founders of Google are ${founders}.` });
    }
    // President of India
    if (lower.includes('president') && lower.includes('india')) {
      const name = await getInfoboxValue('President of India', ['incumbent']);
      if (name) return res.json({ reply: `The current President of India is ${name}.` });
    }
    // Russia President
    if (lower.includes('russia')) {
      const name = await getInfoboxValue('President of Russia', ['incumbent']);
      if (name) return res.json({ reply: `The current President of Russia is ${name}.` });
    }
  }

  // WHAT IS / മറ്റെല്ലാം - Short 2 വാചകം മാത്രം!
  try {
    const sUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(msg)}&format=json&origin=*`;
    const sRes = await fetch(sUrl);
    const sData = await sRes.json();
    if (sData.query && sData.query.search.length > 0) {
      const title = sData.query.search[0].title;
      const wUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`;
      const wRes = await fetch(wUrl);
      const wData = await wRes.json();
      if (wData.extract) return res.json({ reply: wData.extract.split('. ').slice(0, 2).join('. ') + '.' });
    }
  } catch (e) {}

  return res.json({ reply: "NEO: വീണ്ടും ചോദിക്കൂ!" });
});

app.listen(PORT, () => console.log('NEO V5 Running!'));
