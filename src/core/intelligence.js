const { process: processLanguage } =
  require('./engines/language');

const { analyze } =
  require('./engines/reasoning');

const memory = require('./engines/memory');
const learning = require('./engines/learning');
const response = require('./engines/response');

async function runIntelligence(input, engines = {}) {
  const message = String(input.message || '').trim();

  if (!message) {
    throw new Error('Message cannot be empty');
  }

  const userId = input.userId || 'default-user';

  // 1. Language Engine
  const language = processLanguage(message);

  // 2. Memory Engine
  const memories = await memory.retrieve({
    userId,
    query: message
  });

  // 3. Learning Engine
  const learningHistory = await learning.getLearningHistory({
    userId
  });

  // 4. Knowledge Engine
  const knowledge = engines.knowledge
    ? await engines.knowledge.search({ query: message })
    : [];

  // 5. Reasoning Engine
  const reasoning = await analyze({
    message,
    memories,
    knowledge
  });

  // 6. AI Model Engine
  if (!engines.model || typeof engines.model.generate !== 'function') {
    throw new Error('NEO AI Model is not configured');
  }

  const result = await engines.model.generate({
    message,
    language: language.language,
    memories,
    knowledge,
    reasoning,
    learningHistory
  });

  // 7. Response Engine
  const formatted = response.format(result, language);

  return {
    reply: formatted.reply,
    lang: formatted.language,
    mood: formatted.mood
  };
}

module.exports = { runIntelligence };
