const learningStore = new Map();

function getUserId(userId) {
  return String(userId || 'default-user');
}

// Save user feedback and corrections
async function learn({
  userId,
  question,
  aiAnswer,
  feedback,
  correction
}) {
  const id = getUserId(userId);

  if (!learningStore.has(id)) {
    learningStore.set(id, []);
  }

  const record = {
    id: Date.now().toString(),
    question: String(question || '').trim(),
    aiAnswer: String(aiAnswer || '').trim(),
    feedback: String(feedback || '').trim(),
    correction: String(correction || '').trim(),
    createdAt: new Date().toISOString()
  };

  if (!record.question || !record.feedback) {
    throw new Error('Question and feedback are required');
  }

  const history = learningStore.get(id);

  history.push(record);

  if (history.length > 500) {
    history.shift();
  }

  return record;
}

// Retrieve learning history
async function getLearningHistory({ userId }) {
  const id = getUserId(userId);

  return learningStore.get(id) || [];
}

// Clear learning history
async function clearLearningHistory({ userId }) {
  const id = getUserId(userId);

  learningStore.delete(id);

  return { success: true };
}

module.exports = {
  learn,
  getLearningHistory,
  clearLearningHistory
};
