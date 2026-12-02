function createKnowledgeEngine({ tavily, wiki }) {
  async function search({ query }) {
    const q = String(query || '').trim();

    if (!q) return [];

    const results = await Promise.allSettled([
      tavily(q),
      wiki(q)
    ]);

    const knowledge = [];

    if (results[0].status === 'fulfilled' && results[0].value) {
      knowledge.push({
        source: 'Tavily',
        content: results[0].value
      });
    }

    if (results[1].status === 'fulfilled' && results[1].value) {
      knowledge.push({
        source: 'Wikipedia',
        content: results[1].value
      });
    }

    return knowledge;
  }

  return { search };
}

module.exports = { createKnowledgeEngine };
