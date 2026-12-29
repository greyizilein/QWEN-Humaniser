// LLM-Powered Humanisation Engine
// Uses real AI models for semantic reconstruction + post-processing

export type Provider = 'openai' | 'gemini' | 'anthropic';
export type ThinkingMode = 'off' | 'low' | 'medium' | 'high';
export type HumaniseStyle = 'casual' | 'academic' | 'professional' | 'creative';
export type PassMode = 'single' | 'double' | 'triple';

export interface EngineConfig {
  provider: Provider;
  apiKey: string;
  model: string;
  thinking: ThinkingMode;
  style: HumaniseStyle;
  passMode: PassMode;
}

export interface HumaniseResult {
  output: string;
  thinking?: string;
  model: string;
  provider: Provider;
  duration: number;
  passes: number;
  chunks: number;
}

export interface TextMetrics {
  avgSentenceLength: number;
  sentenceLengthStdDev: number;
  burstinessScore: number;
  uniqueWordRatio: number;
  contractionCount: number;
  aiWordCount: number;
  shortSentences: number;
  longSentences: number;
  fragments: number;
}

// Models available per provider
export const MODELS: Record<Provider, { id: string; name: string; supportsThinking: boolean; free?: boolean; maxTokens?: number }[]> = {
  openai: [
    { id: 'gpt-4o', name: 'GPT-4o', supportsThinking: false },
    { id: 'gpt-4o-mini', name: 'GPT-4o Mini', supportsThinking: false },
    { id: 'o3-mini', name: 'o3-mini (Thinking)', supportsThinking: true },
    { id: 'o1', name: 'o1 (Thinking)', supportsThinking: true },
  ],
  gemini: [
    { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash', supportsThinking: true, free: true },
    { id: 'gemini-2.5-pro', name: 'Gemini 2.5 Pro', supportsThinking: true },
    { id: 'gemini-2.0-flash', name: 'Gemini 2.0 Flash', supportsThinking: false, free: true },
  ],
  anthropic: [
    { id: 'claude-sonnet-4-20250514', name: 'Claude Sonnet 4', supportsThinking: true },
    { id: 'claude-3-5-sonnet-20241022', name: 'Claude 3.5 Sonnet', supportsThinking: false },
    { id: 'claude-3-5-haiku-20241022', name: 'Claude 3.5 Haiku', supportsThinking: false },
  ],
};

// AI-typical words that detectors flag — used for post-processing and analysis
const AI_WORDS = new Set([
  'utilize', 'utilizing', 'utilized', 'facilitate', 'facilitating', 'facilitated',
  'implement', 'implementing', 'implemented', 'comprehensive', 'furthermore',
  'additionally', 'consequently', 'nevertheless', 'nonetheless', 'subsequently',
  'predominantly', 'significantly', 'substantially', 'approximately', 'demonstrate',
  'demonstrates', 'demonstrated', 'encompasses', 'encompass', 'leverage', 'leveraging',
  'paradigm', 'synergy', 'holistic', 'robust', 'streamline', 'streamlined', 'optimize',
  'optimizing', 'innovative', 'cutting-edge', 'groundbreaking', 'seamless', 'seamlessly',
  'meticulous', 'meticulously', 'pivotal', 'intricate', 'multifaceted', 'nuanced',
  'profound', 'fundamental', 'inherent', 'intrinsic', 'paramount', 'indispensable',
  'delve', 'delving', 'delved', 'navigate', 'navigating', 'tapestry', 'landscape',
  'realm', 'endeavor', 'commence', 'terminate', 'ascertain', 'pertaining', 'myriad',
  'plethora', 'embark', 'foster', 'cultivate', 'bolster', 'ameliorate', 'exacerbate',
  'mitigate', 'elucidate', 'corroborate', 'juxtaposition', 'whilst', 'amongst',
  'hence', 'thus', 'whereby', 'therein', 'notwithstanding', 'aforementioned',
  'moreover', 'therefore', 'however', 'although', 'whereas',
]);

// ============================================================
// SYSTEM PROMPTS — Multi-pass with different focus each pass
// ============================================================

function buildPass1Prompt(style: HumaniseStyle): string {
  const styleInstructions: Record<HumaniseStyle, string> = {
    casual: `Write like a smart friend explaining something over coffee. Very informal. Use slang occasionally. Be direct and opinionated.`,
    academic: `Write like a knowledgeable grad student who actually understands the material. Not robotic — someone who's engaged with the topic.`,
    professional: `Write like an experienced professional who communicates clearly. Direct, no fluff, respects the reader's time.`,
    creative: `Write like a skilled writer with a distinctive voice. Vivid language, unexpected metaphors, rhythmic prose.`,
  };

  return `You are performing PASS 1 of a multi-pass semantic reconstruction. Your job in this pass is to COMPLETELY REBUILD the text from scratch.

CRITICAL DETECTOR-BYPASS RULES:

1. BURSTINESS — This is the #1 thing detectors check:
   - You MUST have extreme sentence length variation
   - Include sentences of 3-5 words: "That's the thing." "Not really." "Here's why."
   - Include sentences of 8-15 words: normal explanatory
   - Include sentences of 25-40 words: complex with clauses
   - Include 1-2 word fragments: "Which matters." "Big mistake." "Not ideal."
   - NO two consecutive sentences should be similar in length

2. KILL ALL AI VOCABULARY — Never use any of these:
   furthermore, moreover, additionally, consequently, nevertheless, nonetheless,
   subsequently, significantly, substantially, approximately, demonstrate, encompass,
   leverage, paradigm, synergy, holistic, robust, streamline, optimize, innovative,
   cutting-edge, groundbreaking, seamless, meticulous, pivotal, intricate, multifaceted,
   nuanced, profound, fundamental, inherent, intrinsic, paramount, indispensable,
   delve, navigate, tapestry, landscape, realm, endeavor, commence, foster, cultivate,
   bolster, mitigate, elucidate, whilst, amongst, hence, thus, whereby

3. STRUCTURE — Rearrange the information order. Don't follow the original flow.
   - Lead with a conclusion or surprising fact sometimes
   - Merge some points, split others
   - Use different paragraph lengths (1 sentence to 5 sentences)

4. VOICE: ${styleInstructions[style]}

5. NATURAL IMPERFECTIONS:
   - Use contractions (it's, don't, they've, wouldn't, here's)
   - Start some sentences with And, But, So, Because, Look
   - Use parenthetical asides — like this — naturally
   - Include "kind of", "pretty much", "honestly", "basically" where natural
   - Use em-dashes for emphasis
   - Ask a rhetorical question occasionally

OUTPUT: Return ONLY the reconstructed text. No commentary. No "Here's the text:". Same factual content, completely different form.`;
}

function buildPass2Prompt(style: HumaniseStyle): string {
  return `You are performing PASS 2 of a multi-pass humanisation. You are given text that has already been rewritten once. Your job is to make it EVEN MORE HUMAN by targeting what detectors specifically measure.

ANALYSIS CHECKLIST — Fix anything that still feels AI-generated:

1. SENTENCE RHYTHM: Read through and check if sentence lengths are still too uniform. If you see 3+ sentences in a row that are similar length (within 5 words of each other), BREAK THE PATTERN:
   - Chop one into a fragment
   - Extend another with a clause or aside
   - Insert a very short punchy sentence

2. WORD PREDICTABILITY (Perplexity): Find places where the word choice is too obvious/expected. Replace with less predictable alternatives:
   - "important" → "big deal", "matters a lot", "you can't ignore"
   - "significant" → "noticeable", "pretty major", "real"
   - "challenge" → "headache", "tough situation", "problem"
   - "approach" → "way of handling it", "angle", "move"
   - "solution" → "fix", "way out", "answer"
   - "impact" → "effect", "difference it makes", "what it does"

3. TRANSITION WORDS: If you still see formal transitions between sentences (However, Therefore, Thus, Moreover, In addition), replace them:
   - "However" → "But", "Though", "That said", "The thing is"
   - "Therefore" → "So", "Which means", "That's why"
   - "In addition" → "Plus", "Also", "On top of that"
   - "For example" → "Like", "Say", "Take ___ for instance"

4. PARAGRAPH FLOW: Humans don't write in perfectly structured paragraphs. Mix it up:
   - Some paragraphs should be just 1 sentence
   - Some should be 4-5 sentences
   - Occasionally start a paragraph mid-thought

5. PERSONAL TOUCH: Add 1-2 moments of:
   - Mild opinion/hedging: "I'd argue that...", "It seems like...", "Honestly..."
   - Specificity: Replace vague statements with more concrete ones
   - Conversational markers: "The thing is...", "Here's what I mean...", "Think of it this way..."

${style === 'casual' ? '6. TONE CHECK: Make sure it sounds like someone actually TALKING, not writing an essay. Add more contractions. More fragments. More directness.' : ''}
${style === 'academic' ? '6. TONE CHECK: Should sound like a smart person writing naturally, not trying to impress. Keep some formality but lose the stiffness.' : ''}
${style === 'professional' ? '6. TONE CHECK: Clear and direct. No corporate buzzwords. Write like you respect the reader.' : ''}
${style === 'creative' ? '6. TONE CHECK: Add more personality. More unexpected word choices. More rhythm variation.' : ''}

OUTPUT: Return ONLY the improved text. No commentary.`;
}

function buildPass3Prompt(): string {
  return `You are performing the FINAL PASS of humanisation. This text has been through 2 rounds already. Your job is the FINAL POLISH — catch anything that still reads as AI-generated.

DO A LINE-BY-LINE CHECK:

1. Read every sentence. If ANY sentence could have been written by ChatGPT, REWRITE IT completely.
   - AI writes: subject-verb-object in predictable patterns
   - Humans write: inverted syntax, questions, fragments, tangents

2. COUNT your sentence lengths. You need at LEAST:
   - 2 sentences under 6 words
   - 2 sentences over 25 words  
   - At least 1 fragment (incomplete sentence)
   - No 3 consecutive sentences within 5 words of each other in length

3. Check for these DEAD GIVEAWAYS and eliminate them:
   - Starting 3+ paragraphs the same way
   - Using "not only... but also" pattern
   - Using "X is not just Y, it's Z" pattern
   - Using "plays a key/crucial/vital role"
   - Using "in today's world/digital age"
   - Ending paragraphs with summary/conclusion sentences
   - Perfect parallel structure in lists

4. Add at least ONE of these human markers if not present:
   - A personal aside: "I think", "From what I've seen", "In my experience"
   - An informal intensifier: "really", "pretty", "quite", "honestly"
   - A conversational connector: "Look,", "The thing is,", "Here's the deal—"
   - An em-dash used for emphasis (not just commas)

5. FINAL SANITY CHECK: Read the whole thing. Does it sound like a REAL PERSON wrote it? If any part sounds like a textbook, Wikipedia, or corporate report — rewrite that part.

OUTPUT: Return ONLY the final polished text. No commentary. No introduction.`;
}

// Post-processing: additional humanisation applied after LLM output
function postProcess(text: string, style: HumaniseStyle): string {
  let result = text;

  // Apply contractions (humans use these, AI rarely does)
  const contractionMap: [RegExp, string][] = [
    [/\bIt is\b/g, "It's"],
    [/\bit is\b/g, "it's"],
    [/\bIt has\b/g, "It's"],
    [/\bit has\b/g, "it's"],
    [/\bThey are\b/g, "They're"],
    [/\bthey are\b/g, "they're"],
    [/\bThey have\b/g, "They've"],
    [/\bthey have\b/g, "they've"],
    [/\bWe are\b/g, "We're"],
    [/\bwe are\b/g, "we're"],
    [/\bWe have\b/g, "We've"],
    [/\bwe have\b/g, "we've"],
    [/\bYou are\b/g, "You're"],
    [/\byou are\b/g, "you're"],
    [/\bYou have\b/g, "You've"],
    [/\byou have\b/g, "you've"],
    [/\bI am\b/g, "I'm"],
    [/\bI will\b/g, "I'll"],
    [/\bI would\b/g, "I'd"],
    [/\bI have\b/g, "I've"],
    [/\bDo not\b/g, "Don't"],
    [/\bdo not\b/g, "don't"],
    [/\bDoes not\b/g, "Doesn't"],
    [/\bdoes not\b/g, "doesn't"],
    [/\bDid not\b/g, "Didn't"],
    [/\bdid not\b/g, "didn't"],
    [/\bIs not\b/g, "Isn't"],
    [/\bis not\b/g, "isn't"],
    [/\bAre not\b/g, "Aren't"],
    [/\bare not\b/g, "aren't"],
    [/\bWas not\b/g, "Wasn't"],
    [/\bwas not\b/g, "wasn't"],
    [/\bWere not\b/g, "Weren't"],
    [/\bwere not\b/g, "weren't"],
    [/\bWill not\b/g, "Won't"],
    [/\bwill not\b/g, "won't"],
    [/\bWould not\b/g, "Wouldn't"],
    [/\bwould not\b/g, "wouldn't"],
    [/\bCould not\b/g, "Couldn't"],
    [/\bcould not\b/g, "couldn't"],
    [/\bShould not\b/g, "Shouldn't"],
    [/\bshould not\b/g, "shouldn't"],
    [/\bCannot\b/g, "Can't"],
    [/\bcannot\b/g, "can't"],
    [/\bCan not\b/g, "Can't"],
    [/\bcan not\b/g, "can't"],
    [/\bHave not\b/g, "Haven't"],
    [/\bhave not\b/g, "haven't"],
    [/\bHas not\b/g, "Hasn't"],
    [/\bhas not\b/g, "hasn't"],
    [/\bHad not\b/g, "Hadn't"],
    [/\bhad not\b/g, "hadn't"],
    [/\bThat is\b/g, "That's"],
    [/\bthat is\b/g, "that's"],
    [/\bThere is\b/g, "There's"],
    [/\bthere is\b/g, "there's"],
    [/\bWho is\b/g, "Who's"],
    [/\bwho is\b/g, "who's"],
    [/\bWhat is\b/g, "What's"],
    [/\bwhat is\b/g, "what's"],
    [/\bLet us\b/g, "Let's"],
    [/\blet us\b/g, "let's"],
  ];

  for (const [pattern, replacement] of contractionMap) {
    result = result.replace(pattern, replacement);
  }

  // Replace remaining formal transitions that LLM might have missed
  const transitionReplacements: [RegExp, string[]][] = [
    [/\bFurthermore,?\s*/gi, ['But ', 'Plus, ', 'Also, ', 'And ']],
    [/\bMoreover,?\s*/gi, ['Plus, ', 'Also, ', 'What\'s more, ', 'And ']],
    [/\bAdditionally,?\s*/gi, ['Also, ', 'Plus, ', 'On top of that, ', 'And ']],
    [/\bConsequently,?\s*/gi, ['So ', 'Because of this, ', 'That means ', 'Which is why ']],
    [/\bNevertheless,?\s*/gi, ['Still, ', 'Even so, ', 'But ', 'That said, ']],
    [/\bNonetheless,?\s*/gi, ['Still, ', 'Even so, ', 'But ']],
    [/\bSubsequently,?\s*/gi, ['Later, ', 'After that, ', 'Then ']],
    [/\bTherefore,?\s*/gi, ['So, ', 'Which means, ', 'That\'s why ']],
    [/\bHowever,?\s*/gi, ['But ', 'Though, ', 'That said, ', 'Still, ']],
    [/\bIn conclusion,?\s*/gi, ['So basically, ', 'To wrap up, ', 'All in all, ', 'In short, ']],
    [/\bIt is important to note that\s*/gi, ['Keep in mind, ', 'Worth noting: ', 'Remember that ']],
    [/\bIt is worth noting that\s*/gi, ['Worth mentioning, ', 'Note that ', 'Keep in mind, ']],
    [/\bIn today's (?:digital )?(?:world|age),?\s*/gi, ['These days, ', 'Nowadays, ', 'Now, ']],
    [/\bA myriad of\s*/gi, ['Lots of ', 'Tons of ', 'Many ', 'Plenty of ']],
    [/\bA plethora of\s*/gi, ['Lots of ', 'Plenty of ', 'A bunch of ']],
  ];

  for (const [pattern, alternatives] of transitionReplacements) {
    result = result.replace(pattern, () => {
      return alternatives[Math.floor(Math.random() * alternatives.length)];
    });
  }

  // Clean up any double spaces, spacing around punctuation
  result = result
    .replace(/\s+/g, ' ')
    .replace(/\s+([,.!?])/g, '$1')
    .replace(/\.{4,}/g, '...')
    .trim();

  return result;
}

// ============================================================
// TEXT ANALYSIS — Calculate metrics that detectors use
// ============================================================

export function analyzeText(text: string): TextMetrics {
  if (!text.trim()) {
    return {
      avgSentenceLength: 0,
      sentenceLengthStdDev: 0,
      burstinessScore: 0,
      uniqueWordRatio: 0,
      contractionCount: 0,
      aiWordCount: 0,
      shortSentences: 0,
      longSentences: 0,
      fragments: 0,
    };
  }

  // Split into sentences
  const sentences = text
    .split(/(?<=[.!?])\s+/)
    .map(s => s.trim())
    .filter(s => s.length > 0);

  // Sentence lengths (word count)
  const sentenceLengths = sentences.map(s => s.split(/\s+/).length);
  const avgSentenceLength = sentenceLengths.length > 0
    ? sentenceLengths.reduce((a, b) => a + b, 0) / sentenceLengths.length
    : 0;

  // Standard deviation of sentence lengths (burstiness proxy)
  const variance = sentenceLengths.length > 0
    ? sentenceLengths.reduce((sum, len) => sum + Math.pow(len - avgSentenceLength, 2), 0) / sentenceLengths.length
    : 0;
  const sentenceLengthStdDev = Math.sqrt(variance);

  // Burstiness score: coefficient of variation (higher = more human)
  const burstinessScore = avgSentenceLength > 0
    ? Math.round((sentenceLengthStdDev / avgSentenceLength) * 100)
    : 0;

  // Word analysis
  const words = text.toLowerCase().split(/\s+/).filter(w => w.length > 0);
  const uniqueWords = new Set(words.map(w => w.replace(/[^a-z']/g, '')));
  const uniqueWordRatio = words.length > 0
    ? Math.round((uniqueWords.size / words.length) * 100)
    : 0;

  // Count contractions
  const contractionCount = (text.match(/\b\w+'\w+\b/g) || []).length;

  // Count AI-typical words
  const cleanWords = words.map(w => w.replace(/[^a-z]/g, ''));
  const aiWordCount = cleanWords.filter(w => AI_WORDS.has(w)).length;

  // Sentence type counts
  const shortSentences = sentenceLengths.filter(l => l <= 6).length;
  const longSentences = sentenceLengths.filter(l => l >= 25).length;
  const fragments = sentences.filter(s => !s.match(/[.!?]$/)).length;

  return {
    avgSentenceLength: Math.round(avgSentenceLength * 10) / 10,
    sentenceLengthStdDev: Math.round(sentenceLengthStdDev * 10) / 10,
    burstinessScore,
    uniqueWordRatio,
    contractionCount,
    aiWordCount,
    shortSentences,
    longSentences,
    fragments,
  };
}

// ============================================================
// TEXT CHUNKING — Split long text for processing
// ============================================================

function chunkText(text: string, maxChars: number = 3000): string[] {
  if (text.length <= maxChars) return [text];

  const chunks: string[] = [];
  const paragraphs = text.split(/\n\n+/);
  let currentChunk = '';

  for (const para of paragraphs) {
    if (currentChunk.length + para.length + 2 > maxChars && currentChunk.length > 0) {
      chunks.push(currentChunk.trim());
      currentChunk = '';
    }
    currentChunk += (currentChunk ? '\n\n' : '') + para;
  }

  if (currentChunk.trim()) {
    chunks.push(currentChunk.trim());
  }

  // If any chunk is still too long, split by sentences
  const finalChunks: string[] = [];
  for (const chunk of chunks) {
    if (chunk.length <= maxChars) {
      finalChunks.push(chunk);
    } else {
      const sentences = chunk.split(/(?<=[.!?])\s+/);
      let subChunk = '';
      for (const sentence of sentences) {
        if (subChunk.length + sentence.length + 1 > maxChars && subChunk.length > 0) {
          finalChunks.push(subChunk.trim());
          subChunk = '';
        }
        subChunk += (subChunk ? ' ' : '') + sentence;
      }
      if (subChunk.trim()) finalChunks.push(subChunk.trim());
    }
  }

  return finalChunks;
}

// ============================================================
// API CALLS
// ============================================================

async function callOpenAI(config: EngineConfig, prompt: string, systemPrompt: string): Promise<{ output: string; thinking?: string }> {
  const messages: any[] = [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: prompt },
  ];

  const body: any = {
    model: config.model,
    messages,
    max_tokens: config.model.startsWith('o') ? 16000 : 4096,
  };

  if (!config.model.startsWith('o')) {
    body.temperature = 0.9;
  }

  if (config.model === 'o3-mini' || config.model === 'o1') {
    body.reasoning_effort = config.thinking === 'high' ? 'high' : config.thinking === 'medium' ? 'medium' : 'low';
  }

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error?.message || `OpenAI API error: ${response.status}`);
  }

  const data = await response.json();
  const output = data.choices[0]?.message?.content || '';
  const thinking = data.choices[0]?.message?.reasoning;

  return { output: output.trim(), thinking };
}

async function callGemini(config: EngineConfig, prompt: string, systemPrompt: string): Promise<{ output: string; thinking?: string }> {
  const body: any = {
    contents: [
      {
        role: 'user',
        parts: [{ text: prompt }],
      },
    ],
    systemInstruction: {
      parts: [{ text: systemPrompt }],
    },
    generationConfig: {
      temperature: 0.9,
      maxOutputTokens: 4096,
    },
  };

  if (config.thinking !== 'off' && config.model.includes('2.5')) {
    body.thinkingConfig = {
      thinkingBudget: config.thinking === 'high' ? 10000 : config.thinking === 'medium' ? 5000 : 2000,
    };
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${config.model}:generateContent?key=${config.apiKey}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error?.message || `Gemini API error: ${response.status}`);
  }

  const data = await response.json();
  let output = '';
  let thinking: string | undefined;

  const candidates = data.candidates || [];
  if (candidates[0]?.content?.parts) {
    for (const part of candidates[0].content.parts) {
      if (part.thought) {
        thinking = (thinking || '') + part.text;
      } else {
        output += part.text;
      }
    }
  }

  return { output: output.trim(), thinking: thinking?.trim() };
}

async function callAnthropic(config: EngineConfig, prompt: string, systemPrompt: string): Promise<{ output: string; thinking?: string }> {
  const body: any = {
    model: config.model,
    max_tokens: 8192,
    system: systemPrompt,
    messages: [
      { role: 'user', content: prompt },
    ],
  };

  if (config.thinking !== 'off' && config.model.includes('sonnet-4')) {
    body.thinking = {
      type: 'enabled',
      budget_tokens: config.thinking === 'high' ? 10000 : config.thinking === 'medium' ? 5000 : 2000,
    };
    body.max_tokens = 16000;
  }

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': config.apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error?.message || `Anthropic API error: ${response.status}`);
  }

  const data = await response.json();
  let output = '';
  let thinking: string | undefined;

  for (const block of data.content || []) {
    if (block.type === 'thinking') thinking = block.thinking;
    else if (block.type === 'text') output += block.text;
  }

  return { output: output.trim(), thinking: thinking?.trim() };
}

async function callLLM(config: EngineConfig, prompt: string, systemPrompt: string): Promise<{ output: string; thinking?: string }> {
  switch (config.provider) {
    case 'openai': return callOpenAI(config, prompt, systemPrompt);
    case 'gemini': return callGemini(config, prompt, systemPrompt);
    case 'anthropic': return callAnthropic(config, prompt, systemPrompt);
    default: throw new Error(`Unsupported provider: ${config.provider}`);
  }
}

// ============================================================
// MAIN HUMANISE FUNCTION — Multi-pass with chunking
// ============================================================

export async function humaniseWithLLM(
  text: string,
  config: EngineConfig,
  onProgress?: (stage: string, progress: number) => void
): Promise<HumaniseResult> {
  const startTime = Date.now();
  const numPasses = config.passMode === 'single' ? 1 : config.passMode === 'double' ? 2 : 3;

  // Chunk long texts
  const chunks = chunkText(text);
  const processedChunks: string[] = [];
  let allThinking = '';

  for (let ci = 0; ci < chunks.length; ci++) {
    let currentText = chunks[ci];

    for (let pass = 1; pass <= numPasses; pass++) {
      const totalSteps = chunks.length * numPasses;
      const currentStep = ci * numPasses + pass;
      const progress = Math.round((currentStep / totalSteps) * 100);

      let systemPrompt: string;
      let userPrompt: string;

      if (pass === 1) {
        systemPrompt = buildPass1Prompt(config.style);
        userPrompt = `Reconstruct this text completely:\n\n---\n${currentText}\n---`;
        onProgress?.(`Pass ${pass}/${numPasses}: Full reconstruction${chunks.length > 1 ? ` (chunk ${ci + 1}/${chunks.length})` : ''}`, progress);
      } else if (pass === 2) {
        systemPrompt = buildPass2Prompt(config.style);
        userPrompt = `Improve this already-rewritten text to be even more human:\n\n---\n${currentText}\n---`;
        onProgress?.(`Pass ${pass}/${numPasses}: Detector optimization${chunks.length > 1 ? ` (chunk ${ci + 1}/${chunks.length})` : ''}`, progress);
      } else {
        systemPrompt = buildPass3Prompt();
        userPrompt = `Final polish — catch anything still AI-generated:\n\n---\n${currentText}\n---`;
        onProgress?.(`Pass ${pass}/${numPasses}: Final polish${chunks.length > 1 ? ` (chunk ${ci + 1}/${chunks.length})` : ''}`, progress);
      }

      const result = await callLLM(config, userPrompt, systemPrompt);
      currentText = result.output;

      if (result.thinking) {
        allThinking += `\n--- Pass ${pass} ${chunks.length > 1 ? `(chunk ${ci + 1})` : ''} ---\n${result.thinking}\n`;
      }

      // Small delay between passes to avoid rate limiting
      if (pass < numPasses) {
        await new Promise(resolve => setTimeout(resolve, 300));
      }
    }

    // Apply post-processing to each chunk
    currentText = postProcess(currentText, config.style);
    processedChunks.push(currentText);
  }

  // Join chunks
  const finalOutput = processedChunks.join('\n\n');

  return {
    output: finalOutput,
    thinking: allThinking.trim() || undefined,
    model: config.model,
    provider: config.provider,
    duration: Date.now() - startTime,
    passes: numPasses,
    chunks: chunks.length,
  };
}

// Validate API key format
export function validateApiKey(provider: Provider, key: string): boolean {
  switch (provider) {
    case 'openai':
      return key.startsWith('sk-') && key.length > 20;
    case 'gemini':
      return key.length > 20;
    case 'anthropic':
      return key.startsWith('sk-ant-') && key.length > 20;
    default:
      return false;
  }
}
