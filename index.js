const express = require('express');
const app = express();

app.use(express.json({ limit: '1mb' }));

const PORT = process.env.PORT || 3000;
const KEY = process.env.TAVILY_API_KEY;
const H = { 'User-Agent': 'NEO-AI/1.0' };

// NEO AI Engines
const { runIntelligence } =
  require('./src/core/intelligence');

const model =
  require('./src/core/engines/model');

 const memory =
  require('./src/core/engines/memory');

const {
  createKnowledgeEngine
} = require('./src/core/engines/knowledge');

// Cache
const cache = new Map();
const TTL = 3 * 60 * 60 * 1000;

const getC = k => {
  const v = cache.get(k);
  return v && Date.now() - v.t < TTL ? v.r : null;
};

const setC = (k, r) => {
  if (cache.size > 5000) cache.clear();
  cache.set(k, { r, t: Date.now() });
};

// HTTP JSON helper
const getJson = async url => {
  const response = await fetch(url, { headers: H });

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  return response.json();
};

// Tavily Search
async function tavily(query) {
  if (!KEY) return null;

  const response = await fetch(
    'https://api.tavily.com/search',
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + KEY
      },
      body: JSON.stringify({
        query,
        search_depth: 'basic',
        include_answer: true,
        max_results: 3
      })
    }
  );

  if (!response.ok) {
    throw new Error(`Tavily error: ${response.status}`);
  }

  const data = await response.json();
  return data.answer || null;
}

// Wikipedia Search
async function wiki(query) {
  const search = await getJson(
    'https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=' +
    encodeURIComponent(query) +
    '&format=json'
  );

  if (!search.query?.search?.length) return null;

  const page = await getJson(
    'https://en.wikipedia.org/api/rest_v1/page/summary/' +
    encodeURIComponent(search.query.search[0].title)
  );

  return page.extract || null;
}

// Knowledge Engine
const knowledgeEngine = createKnowledgeEngine({
  tavily,
  wiki
});

// Home Route
app.get('/', (req, res) => {
  res.send('NEO AI Intelligence Engine is Running!');
});

// Main NEO Chat API
app.post('/api/neo-chat', async (req, res) => {
  try {
    const message = String(req.body.message || '')
      .trim()
      .slice(0, 300);

    if (!message) {
      return res.status(400).json({
        success: false,
        error: 'Message cannot be empty'
      });
    }

    const userId = String(
      req.body.userId || 'default-user'
    ).slice(0, 100);

    const cacheKey = message.toLowerCase()
      .replace(/\s+/g, ' ')
      .trim();

    const cached = getC(cacheKey);

    if (cached) {
      return res.json({
        success: true,
        ...cached,
        cached: true
      });
    }

    const result = await runIntelligence(
      { message, userId },
      {
        model,
        knowledge: knowledgeEngine
      }
    );

    setC(cacheKey, result);

    return res.json({
      success: true,
      ...result,
      cached: false
    });

  } catch (error) {
    console.error('NEO Error:', error.message);

    return res.status(500).json({
      success: false,
      error: 'NEO AI could not process the request'
    });
  }
});

// Server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`NEO AI Intelligence Engine running on port ${PORT}`);
});
// Save Memory
app.post('/api/memory/save', async (req, res) => {
  try {
    const userId = String(req.body.userId || 'default-user').slice(0, 100);
    const content = String(req.body.content || '').trim().slice(0, 2000);

    const memoryItem = await memory.save({ userId, content });

    return res.json({ success: true, memory: memoryItem });
  } catch (error) {
    return res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// Retrieve Memory
app.post('/api/memory/list', async (req, res) => {
  try {
    const userId = String(req.body.userId || 'default-user').slice(0, 100);
    const query = String(req.body.query || '').trim();

    const memories = await memory.retrieve({ userId, query });

    return res.json({ success: true, memories });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: 'Could not retrieve memories'
    });
  }
});

// Clear All Memories
app.delete('/api/memory/clear', async (req, res) => {
  try {
    const userId = String(req.body.userId || 'default-user').slice(0, 100);

    const result = await memory.clear({ userId });

    return res.json(result);
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: 'Could not clear memories'
    });
  }
});
// Delete One Memory
app.delete('/api/memory/delete', async (req, res) => {
  try {
    const userId = String(req.body.userId || 'default-user').slice(0, 100);
    const memoryId = String(req.body.memoryId || '').trim();

    if (!memoryId) {
      return res.status(400).json({
        success: false,
        error: 'Memory ID is required'
      });
    }

    const result = await memory.remove({ userId, memoryId });

    return res.json(result);
  } catch (error) {
    return res.status(500).json({
      success: false,
      error: 'Could not delete memory'
    });
  }
});
