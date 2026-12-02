const response = require('./engines/response');
function format(result, language) {
  const reply =
    typeof result === 'string'
      ? result
      : result?.reply || result?.response || '';

  if (!reply.trim()) {
    throw new Error('AI response is empty');
  }

  return {
    reply: reply.trim(),
    language: language?.language || 'en',
    mood: result?.mood || 'calm'
  };
}

module.exports = { format };
