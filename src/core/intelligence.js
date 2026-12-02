const { process: processLanguage } =
  require('./engines/language');

const { analyze } =
  require('./engines/reasoning');

const memory = require('./engines/memory');

const { createKnowledgeEngine } =
  require('./engines/knowledge');

const learning =
  require('./engines/learning');

const response =
  require('./engines/response');

async function runIntelligence(input, engines = {}) {
  const message = String(input.message || '').trim();

  if (!message) {
    throw new Error('Message cannot be empty');
  }

  const userId = input.userId || null;

  // 1. Language Engine
  const language = await processLanguage(message);

  const normalizedText =
    language.normalizedText || language.originalText || message;

  // 2. Memory Engine
  const memories = await memory.retrieve({
    userId,
    query: normalizedText
  });

  // 3. Knowledge Engine
  const knowledgeEngine =
    engines.knowledge || null;

  const knowledge = knowledgeEngine
    ? await knowledgeEngine.search({ query: normalizedText })
    : [];

  // 4. Reasoning Engine
  const reasoning = await analyze({
    message: normalizedText,
    memories,
    knowledge
  });

  // 5. AI Model Engine
  const model = engines.model;

  if (!model || typeof model.generate !== 'function') {
    throw new Error('NEO AI Model is not configured yet');
  }

  const result = await model.generate({
    message: normalizedText,
    language: language.language,
    memories,
    knowledge,
    reasoning
  });

  // 6. Response Engine
  const formatted = response.format(result, language);

  return {
    reply: formatted.reply,
    lang: formatted.language,
    mood: formatted.mood
  };
}

module.exports = { runIntelligence };
