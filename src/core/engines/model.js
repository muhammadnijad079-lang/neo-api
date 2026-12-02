const HF_URL = 'https://router.huggingface.co/v1/chat/completions';

async function generate({
  message,
  language,
  memories = [],
  knowledge = [],
  reasoning = {}
}) {
  const token = process.env.HF_TOKEN;
  const model = process.env.HF_MODEL;

  if (!token) {
    throw new Error('HF_TOKEN is not configured');
  }

  if (!model) {
    throw new Error('HF_MODEL is not configured');
  }

  const context = [
    ...memories.map(m => `Memory: ${m.content}`),
    ...knowledge.map(k => `Source: ${k.source}\n${k.content}`)
  ].join('\n\n');

  const systemPrompt = `
You are NEO, a helpful AI assistant.
Reply in the user's language: ${language || 'English'}.
Give clear, accurate and useful answers.
Do not invent facts.
Use the provided context only when relevant.
If you are unsure, say so.
`;

  const response = await fetch(HF_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: systemPrompt },
        {
          role: 'user',
          content:
            `Context:\n${context}\n\n` +
            `Question: ${message}\n\n` +
            `Reasoning information: ${JSON.stringify(reasoning)}`
        }
      ],
      max_tokens: 500,
      temperature: 0.7
    })
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.error?.message || `AI provider error: ${response.status}`
    );
  }

  const reply = data.choices?.[0]?.message?.content;

  if (!reply || !reply.trim()) {
    throw new Error('AI model returned an empty response');
  }

  return {
    reply: reply.trim(),
    mood: 'calm'
  };
}

module.exports = { generate };
