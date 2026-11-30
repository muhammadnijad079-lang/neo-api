const express = require('express');
const app = express();
app.use(express.json());
const PORT = process.env.PORT || 3000;

app.get('/', (req, res) => {
  res.send('NEO Running - V16 GOOD ANSWER!');
});

app.post('/api/neo-chat', (req, res) => {
  const msg = (req.body.message || '').toString().trim();
  const lower = msg.toLowerCase();

  if (lower.includes('prime minister') && lower.includes('india')) {
    return res.json({ reply: 'The current Prime Minister of India is 【entity-Narendra Modi¦canonical_name=Narendra Modi】.' });
  }

  if (lower.includes('chief minister') && lower.includes('kerala')) {
    return res.json({ reply: 'The current Chief Minister of Kerala is 【entity-V.D. Satheesan¦canonical_name=V.D. Satheesan】.' });
  }

  if (lower.includes('founder') && lower.includes('google')) {
    return res.json({ reply: 'The founders of Google are Larry Page and Sergey Brin.' });
  }

  if (lower.includes('current time') || lower.includes('time now') || lower.includes('what is the time')) {
    const now = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
    return res.json({ reply: 'Current time in India is ' + now + '.' });
  }

  if (/^[0-9+\-*/().\s]+$/.test(msg) && /[+\-*/]/.test(msg)) {
    try {
      const result = Function('"use strict"; return (' + msg + ')')();
      return res.json({ reply: msg + ' = ' + result });
    } catch (e) {}
  }

  return res.json({ reply: 'NEO V16: I got your question - ' + msg + '. I am learning to answer this correctly!' });
});

app.listen(PORT, () => console.log('NEO V16 Running!'));
