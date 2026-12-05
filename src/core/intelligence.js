const { process: processLanguage } =
  require('./engines/language');

const { analyze } =
  require('./engines/reasoning');

const memory = require('./engines/memory');
const learning = require('./engines/learning');
const response = require('./engines/response');

// Smart conversation replies
function getGreeting(message, lang) {
  const text = message
    .toLowerCase()
    .trim()
    .replace(/[!?.,]+$/g, '');

  const ml = lang === 'ml';

  const replies = {
    hi: ml
      ? 'ഹായ്! 👋 എന്തൊക്കെയുണ്ട് വിശേഷം?'
      : 'Hi! 👋 What’s up?',

    hello: ml
      ? 'ഹലോ! ഇന്ന് എന്താണ് വിശേഷം?'
      : 'Hello! How can I help you today?',

    morning: ml
      ? 'സുപ്രഭാതം! ☀️ ഇന്ന് എന്താണ് പ്ലാൻ?'
      : 'Good morning! ☀️ What are your plans today?',

    evening: ml
      ? 'ശുഭസായാഹ്നം! ഇന്ന് ദിവസം എങ്ങനെയുണ്ടായിരുന്നു?'
      : 'Good evening! How was your day?',

    night: ml
      ? 'ശുഭരാത്രി! 🌙 നന്നായി വിശ്രമിക്കൂ.'
      : 'Good night! 🌙 Have a restful night.',

    how: ml
      ? 'ഞാൻ സഹായിക്കാൻ തയ്യാറാണ്! 😊 നിനക്ക് എങ്ങനെയുണ്ട്?'
      : 'I’m ready to help! How are you doing?',

    thanks: ml
      ? 'സന്തോഷം! 😊 വേറെ എന്തെങ്കിലും സഹായം വേണോ?'
      : 'You’re welcome! 😊 Anything else I can help with?',

    bye: ml
      ? 'ശരി, പിന്നെ കാണാം! നല്ലൊരു ദിവസം ആശംസിക്കുന്നു. 👋'
      : 'See you later! Have a great day. 👋'
  };

  if (/^(hi|hey|hii|hai)$/.test(text)) return replies.hi;

  if (/^(hello|helo)$/.test(text)) return replies.hello;

  if (/^(good morning|morning)$/.test(text)) return replies.morning;

  if (/^(good evening|evening)$/.test(text)) return replies.evening;

  if (/^(good night|night)$/.test(text)) return replies.night;

  if (/^(how are you|how r u|how are u)$/.test(text)) return replies.how;

  if (/^(thank you|thanks|thank u|thx)$/.test(text)) return replies.thanks;

  if (/^(bye|goodbye|see you)$/.test(text)) return replies.bye;

  if (/^(ഹായ്|ഹലോ)$/.test(text)) return replies.hi;

  if (/^(സുഖമാണോ|എങ്ങനെയുണ്ട്)$/.test(text)) return replies.how;

  if (/^(നന്ദി|വളരെ നന്ദി)$/.test(text)) return replies.thanks;

  return null;
}

async function runIntelligence(input, engines = {}) {
  const message = String(input.message || '').trim();

  if (!message) {
    throw new Error('Message cannot be empty');
  }

  const userId = input.userId || 'default-user';

  // 1. Language Engine
  const language = processLanguage(message);

  // 2. Smart Greeting Engine
  const greeting = getGreeting(message, language.language);

  if (greeting) {
    return {
      reply: greeting,
      lang: language.language,
      mood: 'friendly'
    };
  }

  // 3. Memory Engine
  const memories = await memory.retrieve({
    userId,
    query: message
  });

  // 4. Learning Engine
  const learningHistory = await learning.getLearningHistory({
    userId
  });

  // 5. Knowledge Engine
  const knowledge = engines.knowledge
    ? await engines.knowledge.search({ query: message })
    : [];

  // 6. Reasoning Engine
  const reasoning = await analyze({
    message,
    memories,
    knowledge
  });

  // 7. AI Model Engine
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

  // 8. Response Engine
  const formatted = response.format(result, language);

  return {
    reply: formatted.reply,
    lang: formatted.language,
    mood: formatted.mood
  };
}

module.exports = { runIntelligence };
