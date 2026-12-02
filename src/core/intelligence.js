/**
 * NEO AI - Intelligence Engine
 * Main coordinator for all NEO AI engines.
 */

async function runIntelligence(input, engines = {}) {
  const message = String(input.message || '').trim();

  if (!message) {
    throw new Error('Message cannot be empty');
  }

  // 1. Language Engine
  const language = engines.language
    ? await engines.language.process(message)
    : {
        originalText: message,
        normalizedText: message,
        language: 'auto'
      };

  // 2. Memory Engine
  const memories = engines.memory
    ? await engines.memory.retrieve({
        userId: input.userId || null,
        query: language.normalizedText
      })
    : [];

  // 3. Knowledge Engine
  const knowledge = engines.knowledge
    ? await engines.knowledge.search({
        query: language.normalizedText
      })
    : [];

  // 4. Reasoning Engine
  const reasoning = engines.reasoning
    ? await engines.reasoning.analyze({
        message: language.normalizedText,
        memories,
        knowledge
      })
    : null;

  // 5. AI Model
  if (!engines.model || !engines.model.generate) {
    throw new Error('NEO AI Model is not configured yet');
  }

  const result = await engines.model.generate({
    message: language.normalizedText,
    language: language.language,
    memories,
    knowledge,
    reasoning
  });

  // 6. Response Engine
  const response = engines.response
    ? await engines.response.format(result, language)
    : result;

  return {
    reply: response.reply || String(response),
    lang: language.language,
    mood: response.mood || 'calm'
  };
}

module.exports = { runIntelligence };
