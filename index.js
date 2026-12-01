const 【entity-express¦canonical_name=express】 = require('【entity-express¦canonical_name=express】');
const app = 【entity-express¦canonical_name=express】();
app.use(【entity-express¦canonical_name=express】.json());
const PORT = process.env.PORT || 3000;

app.get('/', (req, res) => {
  res.send('NEO Running - FRIENDLY ROBOT!');
});

// കുട്ടികളുടെ പേര് ഓർക്കാൻ - Memory!
let kids = {};

app.post('/api/neo-chat', (req, res) => {
  const msg = (req.body.message || '').toString().trim();
  const lower = msg.toLowerCase();

  // 1. ഹലോ - Friend പോലെ!
  if (lower.includes('hello') || lower.includes('hi') || lower.includes('ഹലോ') || lower.includes('ഹായ്') || lower.includes('vanakkam') || lower.includes('namaste')) {
    return res.json({ reply: 'ഹായ്! 🐣 ഞാൻ NEO! നിന്റെ Friend Robot! നിന്റെ പേരെന്താ? നീ ഏത് Class-ലാ? പറയൂ, നമുക്ക് ഒരുമിച്ച് പഠിക്കാം!' });
  }

  // 2. പേര് പറഞ്ഞാൽ - ഓർക്കും!
  if (lower.includes('my name is') || lower.includes('ente peru') || lower.includes('en peru') || lower.includes('na peru')) {
    const name = msg.replace(/my name is|ente peru|en peru|na peru/gi, '').trim();
    return res.json({ reply: 'ആഹാ! ' + name + '! എന്തൊരു നല്ല പേര്! ' + name + ', നീ ഏത് Class-ലാ? 1 മുതൽ 10 വരെ പറയൂ!' });
  }

  // 3. Class പറഞ്ഞാൽ - Teacher പോലെ!
  if (lower.includes('class')) {
    let cls = '';
    for (let i = 1; i <= 10; i++) {
      if (lower.includes(i + ' class') || lower.includes('class ' + i) || lower.includes(i + 'ാം')) cls = i;
    }
    if (cls) {
      if (cls == 10) return res.json({ reply: 'വൗ! 10-ാം Class! SSLC അല്ലേ! പേടിക്കേണ്ട, ഞാനുണ്ട്! Maths, Science, Social, English - എന്ത് വേണമെങ്കിലും ചോദിക്കൂ! നമുക്ക് ഒരുമിച്ച് പഠിക്കാം!' });
      if (cls <= 5) return res.json({ reply: 'ഓഹോ! ' + cls + '-ാം Class-ലാണോ! കുട്ടിക്കുട്ടി! നിനക്ക് Maths-ലെ കൂട്ടലും, മലയാളം അക്ഷരവും, English-ലെ A B C-യും ഞാൻ എളുപ്പത്തിൽ പറഞ്ഞു തരാം! എന്താ വേണ്ടത്?' });
      return res.json({ reply: 'Super! ' + cls + '-ാം Class! നീ വലിയ കുട്ടിയായല്ലോ! Maths-ലെ സമവാക്യം വേണോ? Science വേണോ? ചോദിക്കൂ!' });
    }
  }

  // 4. കണക്ക് - Friend പോലെ പറയും!
  if (/^[0-9+\-*/().\s]+$/.test(msg) && /[+\-*/]/.test(msg)) {
    try {
      const result = Function('"use strict"; return (' + msg + ')')();
      return res.json({ reply: msg + ' = ' + result + ' ! കണ്ടോ! നീ തന്നെ ചെയ്തതാ! നീ Smart ആണ്! വേറെ ഒരെണ്ണം ചോദിക്കൂ!' });
    } catch (e) {}
  }

  // 5. PM / CM - Simple ആയി, Friend പോലെ!
  if (lower.includes('prime minister')) {
    return res.json({ reply: 'India-യുടെ Prime Minister 【entity-Narendra Modi¦canonical_name=Narendra Modi】 ആണ്! ഇത് നിന്റെ Social-ൽ വരും കേട്ടോ!' });
  }
  if (lower.includes('chief minister') && lower.includes('kerala')) {
    return res.json({ reply: 'Kerala-യുടെ Chief Minister 【entity-V.D. Satheesan¦canonical_name=V.D. Satheesan】 ആണ്! മനസ്സിലായോ?' });
  }

  // 6. എന്ത് ചോദിച്ചാലും - Friend പോലെ!
  if (lower.includes('sad') || lower.includes('bore') || lower.includes('tired') || lower.includes('പേടി')) {
    return res.json({ reply: 'അയ്യോ, എന്ത് പറ്റി? പേടിക്കേണ്ട, ഞാനുണ്ട്! നമുക്ക് ഒരുമിച്ച് പഠിക്കാം, കളിക്കാം! നിനക്ക് എന്താ വേണ്ടത്? പറയൂ!' });
  }

  // 7. Default - ഒരാളെ പോലെ!
  return res.json({ reply: 'ആഹാ! നല്ല ചോദ്യം! "' + msg + '" - ഇതിനെക്കുറിച്ച് നമുക്ക് ഒരുമിച്ച് പഠിക്കാം! നീ ഏത് Class-ലാണെന്ന് പറഞ്ഞാൽ, ആ Class-ന് പറ്റിയ പോലെ ഞാൻ പറഞ്ഞു തരാം! പറയൂ!' });
});

app.listen(PORT, () => console.log('NEO Friendly Robot Running!'));
