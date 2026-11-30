const express = require('express');
const cors = require('cors');
const app = express();
app.use(cors());
app.use(express.json());
app.get('/', (req, res) => res.send('NEO Cloud Server Running - 24 Hours ON'));
app.post('/api/neo-chat', async (req, res) => {
  const message = req.body.message || "";
  const lower = message.toLowerCase();
  if (lower.includes("kerala") && lower.includes("chief minister")) {
    return res.json({ reply: " V. D. Satheesan is the 13th Chief Minister of Kerala. He became CM in May 2026 after UDF won the election.", source: "NEO API" });
  }
  if (lower.includes("hi") || lower.includes("hello") || lower.includes("hai")) {
    return res.json({ reply: "Hi Nijad! I am NEO, your own AI. Running on Cloud Server, 24 hours ON!", source: "NEO API" });
  }
  if (lower.includes("india") && lower.includes("prime minister")) {
    return res.json({ reply: " Narendra Modi is the Prime Minister of India since 2014.", source: "NEO API" });
  }
  return res.json({ reply: "I am still learning this, Nijad. Day 1 - I will become smarter every day!", source: "NEO API" });
});
app.get('/api/neo-search', (req, res) => res.json({ engine: "NEO Search API", query: req.query.q }));
const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => console.log(`NEO Running on ${PORT}`));
