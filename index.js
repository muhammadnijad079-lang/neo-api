const 【entity-express¦canonical_name=express】 = require('【entity-express¦canonical_name=express】');
const app = 【entity-express¦canonical_name=express】();
app.use(【entity-express¦canonical_name=express】.json());
const PORT = process.env.PORT || 3000;

app.get('/', (req, res) => {
  res.send('NEO Running - V10 【entity-WHO¦canonical_name=WHO】 FIRST!');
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

  // 【entity-WHO¦canonical_name=WHO】 IS - DuckDuckGo ആദ്യം! 【entity-Wikipedia¦canonical_name=Wikipedia】 അല്ല!
  if (lower.includes('【entity-who¦canonical_name=WHO】 is')) {
    try {
      const ddgUrl = 'https://api.duckduckgo.com/?q=' + encodeURIComponent(msg) + '&format=json&no_html=1&skip_disambig=1';
      const ddgRes = await fetch(ddgUrl);
      const ddgData = await ddgRes.json();
      if (ddgData.AbstractText) {
        return res.json({ reply: ddgData.AbstractText.split('. ').slice(0, 2).join('. ') + '.' });
      }
      if (ddgData.RelatedTopics && ddgData.RelatedTopics[0] && ddgData.RelatedTopics[0].Text) {
        return res.json({ reply: ddgData.RelatedTopics[0].Text });
      }
    } catch (e) {}
  }

  // WHAT IS / മറ്റെല്ലാം - 【entity-Wikipedia¦canonical_name=Wikipedia】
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

app.listen(PORT, () => console.log('NEO V10 Running!'));
