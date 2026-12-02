/**
 * NEO AI - Language Engine
 * Detects the user's language.
 */

function detectLanguage(message) {
  const text = String(message || '');

  if (/[\u0D00-\u0D7F]/.test(text)) return 'ml';
  if (/[\u0B80-\u0BFF]/.test(text)) return 'ta';
  if (/[\u0C00-\u0C7F]/.test(text)) return 'te';
  if (/[\u0C80-\u0CFF]/.test(text)) return 'kn';
  if (/[\u0900-\u097F]/.test(text)) return 'hi';

  return 'en';
}

function process(message) {
  const text = String(message || '').trim();

  return {
    originalText: text,
    language: detectLanguage(text)
  };
}

module.exports = {
  detectLanguage,
  process
};
