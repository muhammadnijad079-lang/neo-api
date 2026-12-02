const CF_URL = 'https://api.cloudflare.com/client/v4/accounts';

async function generate({
  message,
  language,
  memories = [],
  knowledge = [],
  reasoning = {}
}) {
  const accountId = process.env.CF_ACCOUNT_ID;
  const token = process.env.CF_API_TOKEN;
  const model =
    process.env.CF_MODEL || '@cf/meta/llama-3.1-8b-instruct';

  if (!accountId || !token) {
    throw new Error('Cloudflare credentials are not configured');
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

  const url =
    `${CF_URL}/${accountId}/ai/run/${model}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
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

  if (!response.ok || !data.success) {
    throw new Error(
      data.errors?.[0]?.message ||
      `Cloudflare AI error: ${response.status}`
    );
  }

  const reply =
    data.result?.response ||
    data.result?.output_text;

  if (!reply || !reply.trim()) {
    throw new Error('AI model returned an empty response');
  }

  return {
    reply: reply.trim(),
    mood: 'calm'
  };
}

module.exports = { generate };
