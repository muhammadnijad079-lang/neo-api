
/**
 * NEO AI - Reasoning Engine
 * Analyzes user requests and prepares context.
 */

async function analyze({ message, memories = [], knowledge = [] }) {
  const text = String(message || '').trim();
  const lower = text.toLowerCase();

  if (!text) {
    throw new Error('Reasoning requires a message');
  }

  let intent = 'general';

  if (/\b(what|who|when|where|why|how)\b/.test(lower)) {
    intent = 'question';
  } else if (/\b(translate|meaning|language)\b/.test(lower)) {
    intent = 'translation';
  } else if (/\b(calculate|solve|math|equation)\b/.test(lower)) {
    intent = 'calculation';
  } else if (/\b(explain|teach|learn)\b/.test(lower)) {
    intent = 'learning';
  }

  const requiresKnowledge =
    intent === 'question' ||
    /\b(latest|current|today|news|price)\b/.test(lower);

  return {
    intent,
    requiresKnowledge,
    requiresMemory: memories.length > 0,
    hasKnowledge: knowledge.length > 0,
    instructions:
      'Understand the request, use relevant context, and provide an accurate answer.',
    context: {
      memoryCount: memories.length,
      knowledgeCount: knowledge.length
    }
  };
}

module.exports = { analyze };
