const 【entity-express¦canonical_name=express】 = require('【entity-express¦canonical_name=express】');
const app = 【entity-express¦canonical_name=express】();
app.use(【entity-express¦canonical_name=express】.json());
const PORT = process.env.PORT || 3000;

app.get('/', (req, res) => res.send('NEO Running - V6 CLEAN!'));

app.post('/api/neo-chat', async (req, res) => {
  const msg = (req.body.message || '').toString().trim();
  const lower = msg.toLowerCase();

  if (/^[0-9+\-*/().\s]+$/.test(msg) && /[+\-*/]/.test(msg)) {
    try {
      const result = Function('"use strict"; return (' + msg + ')')();
      return res.json({ reply: msg + ' = ' + result });
    } catch (e) {}
  }

  if (lower.includes('prime minister') && lower.includes('india') && lower.includes('who')) {
    return res.json({ reply: 'The current Prime Minister of India is 【entity-Narendra Modi¦canonical_name=Narendra Modi】.' });
  }

  if (lower.includes('founder') && lower.includes('google')) {
    return res.json({ reply: 'The founders of Google are Larry Page and Sergey Brin.' });
  }

  if (lower.includes('president') && lower.includes('india') && lower.includes('who')) {
    return res.json({ reply: 'The current President of India is Droupadi Murmu.' });
  }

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

app.listen(PORT, () => console.log('NEO V6 Running!'));
