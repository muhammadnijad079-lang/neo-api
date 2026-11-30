const 【entity-express¦canonical_name=express】 = require('【entity-express¦canonical_name=express】');
const app = 【entity-express¦canonical_name=express】();
app.use(【entity-express¦canonical_name=express】.json());
const PORT = process.env.PORT || 3000;

app.get('/', (req, res) => {
  res.send('NEO Running - V12 CORRECT!');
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

  // WHO IS - Infobox-ൽ നിന്ന് പേര് എടുക്കും - Summary Copy അല്ല!
  if (lower.includes(' who is')) {
    try {
      let title = msg.replace(/who is|who's|the|current|\?/gi, '').trim();
      title = title.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
      const url = 'https://en.wikipedia.org/w/api.php?action=query&prop=revisions&rvprop=content&titles=' + encodeURIComponent(title) + '&format=json&formatversion=2&origin=*';
      const r = await fetch(url);
      const d = await r.json();
      const text = d.query.pages[0].revisions[0].content || '';
      const m = text.match(/incumbent\s*=\s*\[\[([^\]|]+)/i) || text.match(/founders?\s*=\s*([^\n]+)/i);
      if (m) {
        let name = m[1].replace(/\[\[|\]\]/g, '').trim();
        return res.json({ reply: 'The current ' + title + ' is ' + name + '.' });
      }
    } catch (e) {}
  }

  // WHAT IS / മറ്റെല്ലാം - Live Search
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
        return res.json({ reply: wData.extract.split('. ').slice(0, 2).join('. ') + '.' });
      }
    }
  } catch (e) {}

  return res.json({ reply: 'NEO: Please ask again!' });
});

app.listen(PORT, () => console.log('NEO V12 Running!'));
