/**
 * NEO AI - Memory Engine
 * Initial in-memory storage system.
 */

const memoryStore = new Map();

const MAX_MEMORIES_PER_USER = 100;

function getUserId(userId) {
  return String(userId || 'default-user');
}

// Save a memory
async function save({ userId, content }) {
  const id = getUserId(userId);
  const text = String(content || '').trim();

  if (!text) {
    throw new Error('Memory content cannot be empty');
  }

  if (!memoryStore.has(id)) {
    memoryStore.set(id, []);
  }

  const memories = memoryStore.get(id);

  const memory = {
    id: Date.now().toString(),
    content: text,
    createdAt: new Date().toISOString()
  };

  memories.push(memory);

  if (memories.length > MAX_MEMORIES_PER_USER) {
    memories.shift();
  }

  return memory;
}

// Retrieve memories
async function retrieve({ userId, query }) {
  const id = getUserId(userId);
  const memories = memoryStore.get(id) || [];

  const search = String(query || '').toLowerCase().trim();

  if (!search) {
    return memories;
  }

  const words = search.split(/\s+/);

  return memories.filter(memory =>
    words.some(word =>
      word.length > 2 &&
      memory.content.toLowerCase().includes(word)
    )
  );
}

// Delete all memories for a user
async function clear({ userId }) {
  const id = getUserId(userId);
  memoryStore.delete(id);

  return { success: true };
}
// Delete one memory by ID
async function remove({ userId, memoryId }) {
  const id = getUserId(userId);
  const memories = memoryStore.get(id) || [];

  const updated = memories.filter(
    item => item.id !== String(memoryId)
  );

  const deleted = updated.length < memories.length;

  memoryStore.set(id, updated);

  return { success: true, deleted };
}
module.exports = { save, retrieve, clear, remove };
