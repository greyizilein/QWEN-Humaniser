// LLM-Powered Humanisation Engine
// Uses real AI models to semantically reconstruct text

export type Provider = 'openai' | 'gemini' | 'anthropic';
export type ThinkingMode = 'off' | 'low' | 'medium' | 'high';
export type HumaniseStyle = 'casual' | 'academic' | 'professional' | 'creative';

export interface EngineConfig {
  provider: Provider;
  apiKey: string;
  model: string;
  thinking: ThinkingMode;
  style: HumaniseStyle;
}

export interface HumaniseResult {
  output: string;
  thinking?: string;
  model: string;
  provider: Provider;
  duration: number;
}

// Models available per provider
export const MODELS: Record<Provider, { id: string; name: string; supportsThinking: boolean; free?: boolean }[]> = {
  openai: [
    { id: 'gpt-4o', name: 'GPT-4o', supportsThinking: false },
    { id: 'gpt-4o-mini', name: 'GPT-4o Mini', supportsThinking: false, free: false },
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

// System prompt for semantic reconstruction
function buildSystemPrompt(style: HumaniseStyle): string {
  const styleInstructions: Record<HumaniseStyle, string> = {
    casual: `You are rewriting text to sound like a real person wrote it casually — like a smart friend explaining something over coffee. Use contractions freely. Mix very short sentences with longer ones. Start sentences with "And", "But", "So", "Look" when natural. Use informal transitions. Be direct and opinionated. Avoid ALL corporate/academic jargon. Write like you're texting a smart friend.`,
    academic: `You are rewriting text to sound like a knowledgeable graduate student wrote it — someone who knows the material well but writes naturally, not like a textbook. Use some contractions. Vary sentence structure. Include occasional hedging ("seems to", "appears to"). Reference specific examples. Avoid robotic transitions. Write like a good student who actually understands the topic, not like they're trying to sound smart.`,
    professional: `You are rewriting text to sound like an experienced professional wrote it — someone who communicates clearly in emails and reports. Use contractions occasionally. Be direct and clear. Vary paragraph and sentence lengths. Avoid buzzwords and jargon. Write like a competent professional who respects the reader's time.`,
    creative: `You are rewriting text to sound like a skilled writer wrote it — someone with a distinctive voice. Use vivid language. Mix short punchy sentences with flowing longer ones. Use metaphors and analogies naturally. Start paragraphs in unexpected ways. Write with personality and rhythm. Every sentence should feel intentional.`,
  };

  return `You are an expert text humaniser. Your job is to perform SEMANTIC RECONSTRUCTION — not paraphrasing. You must read the meaning of the input text, then write completely new sentences from scratch that convey the same information but with entirely different statistical properties.

CRITICAL RULES FOR BYPASSING AI DETECTION:

1. BURSTINESS (Most Important): Humans write with extreme sentence length variation. You MUST mix:
   - Very short sentences (3-6 words): "That's the problem." "Not really." "Here's why."
   - Medium sentences (10-20 words): normal explanatory sentences
   - Long sentences (25-40 words): complex thoughts with clauses
   - Fragments: "Which is interesting." "The real issue, though." "Not ideal."
   - Aim for NO two consecutive sentences being similar in length.

2. PERPLEXITY: Use UNEXPECTED word choices. Don't pick the most statistically probable word. Instead of "important" use "big deal" or "matters more than you'd think". Instead of "significant" use "noticeable" or "pretty major". Be creative with vocabulary — humans use surprising word combinations.

3. KILL ALL AI PATTERNS:
   - NEVER use: "Furthermore", "Moreover", "Additionally", "In conclusion", "It is important to note", "It is worth noting", "delve", "landscape", "realm", "tapestry", "multifaceted", "nuanced", "robust", "comprehensive", "leverage", "utilize", "facilitate", "navigate" (as metaphor), "cutting-edge", "seamless", "holistic", "paradigm"
   - NEVER start consecutive paragraphs the same way
   - NEVER use the pattern "X is not just Y, it's Z"
   - NEVER use "plays a crucial/vital/significant role"
   - NEVER use "in today's world/digital age"
   - NEVER use "a myriad of" or "a plethora of"
   - NEVER use "shed light on" or "comes into play"

4. NATURAL IMPERFECTIONS:
   - Use contractions (it's, don't, they've, wouldn't)
   - Occasionally start sentences with conjunctions (And, But, So, Because)
   - Use parenthetical asides — like this — naturally
   - Include occasional colloquialisms: "pretty much", "kind of", "honestly", "basically"
   - Use em-dashes for emphasis
   - Ask rhetorical questions sometimes

5. STRUCTURAL VARIATION:
   - Rearrange the ORDER of information — don't follow the original structure
   - Combine some ideas, split others
   - Lead with conclusions sometimes instead of building up to them
   - Use different paragraph lengths (some 1 sentence, some 4-5)
   - Start paragraphs in unexpected ways — not always with topic sentences

6. VOICE:
   ${styleInstructions[style]}

OUTPUT FORMAT:
- Output ONLY the rewritten text
- Maintain the same general length (±20%) as the original
- Preserve any technical accuracy, data, or specific claims
- Do NOT add meta-commentary like "Here's the rewritten text:"
- Do NOT use markdown formatting unless the original did`;
}

// Build user prompt
function buildUserPrompt(text: string): string {
  return `Perform semantic reconstruction on the following text. Read its meaning completely, then rewrite it from scratch following all the rules above. The output must have completely different sentence structures, word patterns, and statistical properties while preserving the core meaning and any factual claims.

TEXT TO RECONSTRUCT:
---
${text}
---

Remember: extreme sentence length variation, unexpected word choices, zero AI patterns, natural voice. Go.`;
}

// Thinking prompt for models that support it
function buildThinkingPrompt(text: string, style: HumaniseStyle): string {
  return `First, analyze the input text and plan your reconstruction strategy:

1. What are the KEY POINTS that must be preserved?
2. What is the overall ARGUMENT or NARRATIVE?
3. What AI PATTERNS are present that must be eliminated?
4. Plan your STRUCTURE: How will you rearrange the information?
5. Plan your BURSTINESS: Map out sentence lengths (short, medium, long, fragment)
6. Plan your VOCABULARY: Which unexpected word choices will you make?
7. Plan your VOICE: ${style} tone specifics

Then, after your analysis, write the fully reconstructed text.

TEXT TO ANALYZE AND RECONSTRUCT:
---
${text}
---`;
}

// Call OpenAI API
async function callOpenAI(config: EngineConfig, text: string): Promise<HumaniseResult> {
  const startTime = Date.now();
  
  const messages: any[] = [
    { role: 'system', content: buildSystemPrompt(config.style) },
  ];

  if (config.thinking !== 'off' && (config.model === 'o3-mini' || config.model === 'o1')) {
    messages.push({
      role: 'user',
      content: buildThinkingPrompt(text, config.style),
    });
  } else {
    messages.push({
      role: 'user',
      content: buildUserPrompt(text),
    });
  }

  const body: any = {
    model: config.model,
    messages,
    max_tokens: config.model.startsWith('o') ? 16000 : 4096,
    temperature: config.model.startsWith('o') ? undefined : 0.9,
  };

  // For o-series models, use reasoning_effort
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
  
  // For thinking models, extract thinking from reasoning
  let thinking: string | undefined;
  if (data.choices[0]?.message?.reasoning) {
    thinking = data.choices[0].message.reasoning;
  }

  return {
    output: output.trim(),
    thinking,
    model: config.model,
    provider: 'openai',
    duration: Date.now() - startTime,
  };
}

// Call Google Gemini API
async function callGemini(config: EngineConfig, text: string): Promise<HumaniseResult> {
  const startTime = Date.now();
  
  const systemInstruction = buildSystemPrompt(config.style);
  const userContent = config.thinking !== 'off' 
    ? buildThinkingPrompt(text, config.style)
    : buildUserPrompt(text);

  const body: any = {
    contents: [
      {
        role: 'user',
        parts: [{ text: userContent }],
      },
    ],
    systemInstruction: {
      parts: [{ text: systemInstruction }],
    },
    generationConfig: {
      temperature: 0.9,
      maxOutputTokens: 4096,
    },
  };

  // Enable thinking for Gemini 2.5 models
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
  
  // Extract output and thinking from response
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

  return {
    output: output.trim(),
    thinking: thinking?.trim(),
    model: config.model,
    provider: 'gemini',
    duration: Date.now() - startTime,
  };
}

// Call Anthropic API
async function callAnthropic(config: EngineConfig, text: string): Promise<HumaniseResult> {
  const startTime = Date.now();
  
  const systemPrompt = buildSystemPrompt(config.style);
  const userContent = config.thinking !== 'off'
    ? buildThinkingPrompt(text, config.style)
    : buildUserPrompt(text);

  const body: any = {
    model: config.model,
    max_tokens: 8192,
    system: systemPrompt,
    messages: [
      { role: 'user', content: userContent },
    ],
  };

  // Enable extended thinking for supported models
  if (config.thinking !== 'off' && config.model.includes('sonnet-4')) {
    body.thinking = {
      type: 'enabled',
      budget_tokens: config.thinking === 'high' ? 10000 : config.thinking === 'medium' ? 5000 : 2000,
    };
    body.max_tokens = 16000; // Need more tokens when thinking is enabled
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
    if (block.type === 'thinking') {
      thinking = block.thinking;
    } else if (block.type === 'text') {
      output += block.text;
    }
  }

  return {
    output: output.trim(),
    thinking: thinking?.trim(),
    model: config.model,
    provider: 'anthropic',
    duration: Date.now() - startTime,
  };
}

// Main humanise function
export async function humaniseWithLLM(text: string, config: EngineConfig): Promise<HumaniseResult> {
  switch (config.provider) {
    case 'openai':
      return callOpenAI(config, text);
    case 'gemini':
      return callGemini(config, text);
    case 'anthropic':
      return callAnthropic(config, text);
    default:
      throw new Error(`Unsupported provider: ${config.provider}`);
  }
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
