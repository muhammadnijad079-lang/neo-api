const express = require(' express');
const app = express();
app.use(express.json());
const PORT = process.env.PORT || 3000;

app.get('/', (req, res) => {
  res.send('NEO Running - V14 GOOGLE CLEAN!');
});

// Wikidata-യിൽ നിന്ന് Officeholder-ന്റെ പേര് എടുക്കും - Copy അല്ല!
async function getHolderName(title) {
  try {
    const searchUrl = 'https://www.wikidata.org/w/api.php?action=wbsearchentities&search=' + encodeURIComponent(title) + '&language=en&format=json&origin=*';
    const sRes = await fetch(searchUrl);
    const sData = await sRes.json();
    if (!sData.search || sData.search.length === 0) return null;
    const id = sData.search[0].id;
    const entityUrl = 'https://www.wikidata.org/wiki/Special:EntityData/' + id + '.json';
    const eRes = await fetch(entityUrl);
    const eData = await eRes.json();
    const entity = eData.entities[id];
    const claims = entity.claims.P1308 || entity.claims.P6 || entity.claims.P35;
    if (!claims || claims.length === 0) return null;
    const holderId = claims[0].mainsnak.datavalue.value.id;
    const holderUrl = 'https://www.wikidata.org/wiki/Special:EntityData/' + holderId + '.json';
    const hRes = await fetch(holderUrl);
    const hData = await hRes.json();
    const holder = hData.entities[holderId];
    return holder.labels.en.value;
  } catch (e) {
    return null;
  }
}

app.post('/api/neo-chat', async (req, res) => {
  const msg = (req.body.message || '').toString().trim();
  const lower = msg.toLowerCase();

  if (/^[0-9+\-*/().\s]+$/.test(msg) && /[+\-*/]/.test(msg)) {
    try {
      const result = Function('"use strict"; return (' + msg + ')')();
      return res.json({ reply: msg + ' = ' + result });
    } catch (e) {}
  }

  // WHO IS - Google പോലെ - Wikidata-യിൽ നിന്ന് പേര് മാത്രം!
  if (lower.includes(' who is')) {
    let title = msg.replace(/who is|who's|the|current|\?/gi, '').trim();
    title = title.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
    const name = await getHolderName(title);
    if (name) {
      return res.json({ reply: 'The current ' + title + ' is ' + name + '.' });
    }
  }

  // WHAT IS / മറ്റെല്ലാം - Clean Short Answer!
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

app.listen(PORT, () => console.log('NEO V14 Running!'));
