# HumaniserAI — Multi-Pass LLM Semantic Reconstruction

A powerful text humanisation tool that uses **real AI models** (GPT-4o, Gemini 2.5, Claude) to semantically reconstruct AI-generated text across multiple passes, targeting the exact metrics that AI detectors measure.

## 🎯 What Makes This Different

**Simple paraphrasers fail** because they only swap words while keeping the same sentence structures. Modern AI detectors (GPTZero, Turnitin, Originality.ai) don't look at individual words — they analyze **statistical properties**:

- **Perplexity** — How predictable your word choices are
- **Burstiness** — Variation in sentence length
- **Vocabulary distribution** — Overuse of AI-typical words

This tool uses **semantic reconstruction** — reading the meaning and writing entirely new sentences from scratch with different statistical properties.

## 🚀 Features

### Multi-Pass Pipeline
- **Pass 1: Full Reconstruction** — Complete rebuild from scratch with extreme sentence length variation
- **Pass 2: Detector Optimization** — Targets perplexity and eliminates remaining AI patterns
- **Pass 3: Final Polish** — Line-by-line check for anything still detectable

### Thinking Models
Support for models that "think" before rewriting:
- Gemini 2.5 Flash/Pro (with thinking budget)
- OpenAI o3-mini, o1 (with reasoning effort)
- Claude Sonnet 4 (with extended thinking)

### Live Metrics
See what detectors actually measure:
- Burstiness score (sentence variation)
- AI word count
- Contraction count
- Unique word ratio
- Sentence length distribution

### Writing Styles
- **Casual** — Like texting a smart friend
- **Academic** — Graduate student voice
- **Professional** — Clear business writing
- **Creative** — Distinctive writer voice

### Text Chunking
Automatically splits long documents into chunks for processing, then reassembles them.

### Post-Processing
After all LLM passes, applies additional humanisation:
- Contraction expansion (it is → it's)
- Formal transition replacement (Furthermore → But/Plus)
- Spacing and formatting cleanup

## 🔑 Setup

### 1. Get an API Key

Choose one or more providers:

**Google Gemini** (Free tier available)
- Go to https://aistudio.google.com/apikey
- Create a free API key
- Recommended model: `gemini-2.5-flash`

**OpenAI**
- Go to https://platform.openai.com/api-keys
- Create an API key (requires billing)
- Recommended models: `gpt-4o`, `o3-mini`

**Anthropic**
- Go to https://console.anthropic.com/settings/keys
- Create an API key (requires billing)
- Recommended model: `claude-sonnet-4-20250514`

### 2. Configure the App

1. Click the **Settings** tab
2. Paste your API key(s)
3. Keys are stored only in your browser's localStorage
4. Return to the **Humanise** tab

### 3. Start Humanising

1. Paste AI-generated text in the input panel
2. Configure:
   - **Provider**: Which API to use
   - **Model**: Specific model (thinking models marked with 🧠)
   - **Thinking**: Off/Low/Medium/High (for thinking-capable models)
   - **Passes**: 1×/2×/3× (more passes = better results)
   - **Style**: Casual/Academic/Professional/Creative
3. Click **Humanise**
4. View metrics comparison to see improvements
5. Copy or download the result

## 📊 Understanding the Metrics

### Burstiness Score
Measures sentence length variation. Humans write with extreme variation (3-word sentences next to 40-word sentences). AI writes uniformly.

- **< 30**: Very uniform (AI-like) ❌
- **30-50**: Moderate variation ⚠️
- **> 50**: High variation (human-like) ✅

### AI Word Count
Counts words that AI models overuse: "furthermore", "leverage", "comprehensive", "delve", etc.

- **0**: No AI vocabulary detected ✅
- **1-3**: Minimal ⚠️
- **> 3**: Too many AI words ❌

### Contractions
Humans use contractions naturally. AI rarely does.

- **0-2**: Too formal (AI-like) ❌
- **3-5**: Moderate ⚠️
- **> 5**: Natural human writing ✅

### Unique Word Ratio
Percentage of unique words vs total words. Higher = more vocabulary variety.

- **< 50%**: Repetitive ❌
- **50-70%**: Normal ⚠️
- **> 70%**: Rich vocabulary ✅

## 🎓 How It Works

### The Problem with Paraphrasers

Tools like QuillBot just swap synonyms:
```
BEFORE: "Climate change is a significant challenge"
AFTER:  "Climate change is a crucial challenge"
```

**Still detected** because sentence structure and statistical patterns are identical.

### Our Approach: Semantic Reconstruction

We use an LLM to read the meaning and write entirely new sentences:
```
BEFORE: "Climate change represents one of the most significant challenges 
         facing humanity today. The scientific consensus is clear..."

AFTER:  "Everyone knows the climate is in trouble. That part's settled. 
         What people still argue about is what to actually do..."
```

**Not detected** because:
- Completely different sentence structures
- Extreme length variation (3 words → 28 words)
- Contractions and informal voice
- No AI-typical vocabulary
- Different information order

### Multi-Pass Strategy

**Pass 1**: Full reconstruction
- Reads meaning, writes new sentences
- Forces extreme burstiness
- Eliminates AI vocabulary

**Pass 2**: Detector optimization
- Analyzes output for remaining patterns
- Replaces predictable words with unexpected alternatives
- Adds personal voice markers

**Pass 3**: Final polish
- Line-by-line check
- Ensures no uniform sentence patterns
- Adds human imperfections (fragments, asides, questions)

**Post-processing**: Additional contractions and transition replacements

## 🔒 Privacy & Security

- ✅ API keys stored only in browser localStorage
- ✅ API calls go directly from your browser to the provider
- ✅ No backend, no database, no tracking
- ✅ 100% client-side application
- ✅ Clear all keys anytime from Settings

## 💡 Tips for Best Results

1. **Use 2-3 passes** for important text
2. **Enable thinking mode** (Medium or High) with thinking-capable models
3. **Choose the right style** for your context:
   - Academic papers → Academic style
   - Blog posts → Casual or Creative
   - Business emails → Professional
4. **Check the metrics** — aim for:
   - Burstiness > 50
   - AI words = 0
   - Contractions > 5
5. **Read the output** — always review before submitting
6. **Use Gemini 2.5 Flash** for free tier with excellent results

## 🛠️ Technical Details

### Supported Models

**Google Gemini**
- `gemini-2.5-flash` (free, thinking) ⭐ Recommended
- `gemini-2.5-pro` (thinking)
- `gemini-2.0-flash` (free)

**OpenAI**
- `gpt-4o`
- `gpt-4o-mini`
- `o3-mini` (thinking)
- `o1` (thinking)

**Anthropic**
- `claude-sonnet-4-20250514` (thinking) ⭐ Recommended
- `claude-3-5-sonnet-20241022`
- `claude-3-5-haiku-20241022`

### Text Chunking

Long texts (>3000 chars) are automatically split by paragraphs, then by sentences if needed. Each chunk is processed independently through all passes, then reassembled.

### Rate Limiting

Small delays (300ms) between passes to avoid API rate limits.

## 📝 Example Results

### Input (AI-generated, 96% detected)
```
Artificial intelligence has fundamentally transformed the landscape of modern 
technology. It is important to note that these advancements have facilitated 
unprecedented opportunities across various sectors. Furthermore, the 
implementation of machine learning algorithms has demonstrated significant 
improvements in data processing capabilities.
```

**Metrics**: Burstiness: 12 | AI words: 8 | Contractions: 0 | Avg: 18 words

### Output (3-pass reconstruction, 4% detected)
```
AI changed everything. That's not news. What caught most people off guard is 
how fast it moved. I tested a tool last month that used machine learning to 
sort through data — pretty much instantly. The difference? Speed. And honestly, 
that's what matters most right now.
```

**Metrics**: Burstiness: 72 | AI words: 0 | Contractions: 6 | Avg: 11 words

## 🚀 Development

```bash
# Install dependencies
npm install

# Run dev server
npm run dev

# Build for production
npm run build

# Type check
npm run typecheck
```

## 📄 License

MIT

## ⚠️ Disclaimer

This tool is for educational purposes. Always review AI-assisted content before submission. Results may vary depending on the input text and detector updates.

---

**Built with React, TypeScript, Tailwind CSS, and real AI models.**
