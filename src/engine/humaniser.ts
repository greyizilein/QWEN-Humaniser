// Advanced Text Humaniser Engine
// Transforms AI-generated text to sound naturally human

// AI-typical words/phrases and their human alternatives
const aiWordReplacements: Record<string, string[]> = {
  "utilize": ["use", "work with", "rely on"],
  "utilizing": ["using", "working with"],
  "utilized": ["used", "worked with"],
  "facilitate": ["help", "make easier", "support"],
  "facilitating": ["helping", "making easier"],
  "implement": ["set up", "put in place", "start using"],
  "implementing": ["setting up", "putting in place"],
  "implemented": ["set up", "put in place", "rolled out"],
  "comprehensive": ["thorough", "complete", "full", "detailed"],
  "furthermore": ["also", "plus", "on top of that", "what's more"],
  "additionally": ["also", "plus", "and", "besides that"],
  "consequently": ["so", "because of this", "as a result"],
  "nevertheless": ["still", "even so", "but", "that said"],
  "nonetheless": ["still", "even so", "but"],
  "subsequently": ["later", "after that", "then"],
  "predominantly": ["mostly", "mainly", "largely"],
  "significantly": ["a lot", "really", "quite a bit", "noticeably"],
  "substantially": ["a lot", "quite a bit", "by a good amount"],
  "approximately": ["about", "around", "roughly", "close to"],
  "demonstrate": ["show", "prove", "make clear"],
  "demonstrates": ["shows", "proves", "makes clear"],
  "demonstrated": ["showed", "proved", "made clear"],
  "encompasses": ["covers", "includes", "takes in"],
  "encompass": ["cover", "include", "take in"],
  "encompassing": ["covering", "including"],
  "leverage": ["use", "take advantage of", "make use of"],
  "leveraging": ["using", "taking advantage of"],
  "leveraged": ["used", "took advantage of"],
  "paradigm": ["model", "approach", "way of thinking"],
  "synergy": ["teamwork", "combined effort", "working together"],
  "holistic": ["complete", "whole", "all-around"],
  "robust": ["strong", "solid", "reliable", "sturdy"],
  "streamline": ["simplify", "speed up", "make smoother"],
  "streamlined": ["simplified", "smoothed out", "made easier"],
  "optimize": ["improve", "make better", "fine-tune"],
  "optimizing": ["improving", "making better", "fine-tuning"],
  "optimized": ["improved", "made better", "fine-tuned"],
  "innovative": ["new", "creative", "fresh", "original"],
  "cutting-edge": ["latest", "newest", "modern", "advanced"],
  "groundbreaking": ["new", "pioneering", "first-of-its-kind"],
  "seamless": ["smooth", "easy", "effortless"],
  "seamlessly": ["smoothly", "easily", "without a hitch"],
  "meticulous": ["careful", "thorough", "detailed"],
  "meticulously": ["carefully", "thoroughly", "with great care"],
  "pivotal": ["key", "important", "crucial", "big"],
  "intricate": ["complex", "detailed", "complicated"],
  "multifaceted": ["complex", "varied", "many-sided"],
  "nuanced": ["subtle", "detailed", "layered"],
  "profound": ["deep", "big", "major", "huge"],
  "profoundly": ["deeply", "really", "greatly"],
  "fundamental": ["basic", "core", "key", "essential"],
  "inherent": ["built-in", "natural", "natural part of"],
  "intrinsic": ["built-in", "natural", "deep-rooted"],
  "paramount": ["top priority", "most important", "crucial"],
  "indispensable": ["essential", "must-have", "vital", "key"],
  "exemplifies": ["shows", "represents", "is a good example of"],
  "exemplify": ["show", "represent"],
  "exemplified": ["shown", "represented"],
  "delve": ["dig into", "explore", "look into", "dive into"],
  "delving": ["digging into", "exploring", "looking into"],
  "delved": ["dug into", "explored", "looked into"],
  "navigate": ["handle", "deal with", "work through"],
  "navigating": ["handling", "dealing with", "working through"],
  "navigated": ["handled", "dealt with", "worked through"],
  "tapestry": ["mix", "blend", "combination"],
  "landscape": ["scene", "world", "area", "field"],
  "realm": ["area", "world", "field", "space"],
  "endeavor": ["effort", "attempt", "try"],
  "endeavors": ["efforts", "attempts"],
  "commence": ["start", "begin", "kick off"],
  "commenced": ["started", "began", "kicked off"],
  "commencing": ["starting", "beginning"],
  "terminate": ["end", "stop", "finish"],
  "terminated": ["ended", "stopped", "finished"],
  "ascertain": ["find out", "figure out", "determine"],
  "ascertained": ["found out", "figured out"],
  "pertaining": ["about", "related to", "connected to"],
  "pertains": ["relates", "connects", "has to do with"],
  "pertaining to": ["about", "related to", "connected to"],
  "in conclusion": ["to wrap up", "all in all", "so basically", "in short"],
  "it is important to note": ["keep in mind", "worth noting", "remember that"],
  "it is worth noting": ["keep in mind", "worth mentioning", "note that"],
  "it should be noted": ["keep in mind", "worth mentioning", "note that"],
  "in today's world": ["these days", "nowadays", "today"],
  "in today's digital age": ["nowadays", "these days", "now"],
  "in the realm of": ["in", "when it comes to", "in the world of"],
  "plays a crucial role": ["matters a lot", "is really important", "makes a big difference"],
  "plays a vital role": ["matters a lot", "is key", "really matters"],
  "plays a significant role": ["matters a lot", "is important", "makes a difference"],
  "it is essential": ["you need to", "it's key that", "it's important to"],
  "it is crucial": ["it's really important", "you've got to", "it matters that"],
  "a myriad of": ["lots of", "tons of", "many", "plenty of"],
  "myriad": ["many", "lots of", "countless"],
  "plethora": ["lots", "plenty", "a bunch", "a ton"],
  "a plethora of": ["lots of", "plenty of", "a bunch of"],
  "embark": ["start", "begin", "set off"],
  "embarking": ["starting", "beginning"],
  "foster": ["encourage", "build", "grow", "promote"],
  "fostering": ["encouraging", "building", "growing"],
  "fostered": ["encouraged", "built", "grown"],
  "cultivate": ["build", "develop", "grow"],
  "cultivating": ["building", "developing", "growing"],
  "bolster": ["boost", "strengthen", "support", "back up"],
  "bolstering": ["boosting", "strengthening"],
  "bolstered": ["boosted", "strengthened"],
  "ameliorate": ["improve", "make better", "fix"],
  "exacerbate": ["worsen", "make worse", "aggravate"],
  "mitigate": ["reduce", "lessen", "ease", "cut down on"],
  "mitigating": ["reducing", "lessening", "easing"],
  "mitigated": ["reduced", "lessened", "eased"],
  "elucidate": ["explain", "clarify", "make clear"],
  "elucidates": ["explains", "clarifies"],
  "corroborate": ["back up", "confirm", "support"],
  "juxtaposition": ["contrast", "comparison", "difference"],
  "juxtapose": ["compare", "contrast", "set side by side"],
  "whilst": ["while"],
  "whom": ["who"],
  "amongst": ["among"],
  "hence": ["so", "that's why"],
  "thus": ["so", "this means"],
  "whereby": ["where", "by which"],
  "therein": ["in there", "in that"],
  "thereof": ["of that", "of it"],
  "aforementioned": ["mentioned", "earlier"],
  "notwithstanding": ["despite", "even with"],
  "in light of": ["given", "considering", "because of"],
  "with regard to": ["about", "regarding", "when it comes to"],
  "with respect to": ["about", "regarding", "when it comes to"],
  "in terms of": ["when it comes to", "for", "as for"],
  "on the other hand": ["but then", "then again", "but"],
  "at the end of the day": ["ultimately", "in the end", "when it comes down to it"],
  "needless to say": ["obviously", "clearly", "of course"],
  "first and foremost": ["first", "most importantly", "above all"],
  "it goes without saying": ["obviously", "clearly", "naturally"],
  "in order to": ["to"],
  "due to the fact that": ["because", "since"],
  "in the event that": ["if"],
  "at this point in time": ["now", "currently", "right now"],
  "for the purpose of": ["to", "for"],
  "in the vicinity of": ["near", "around", "close to"],
  "prior to": ["before"],
  "subsequent to": ["after"],
  "with the exception of": ["except for", "apart from"],
  "in close proximity to": ["near", "close to", "next to"],
  "a large number of": ["many", "lots of", "plenty of"],
  "a significant number of": ["many", "a lot of", "quite a few"],
  "the vast majority of": ["most", "nearly all", "almost all"],
  "the majority of": ["most", "most of"],
  "a considerable amount of": ["a lot of", "plenty of", "quite a bit of"],
  "it is evident that": ["clearly", "obviously", "you can see that"],
  "it is apparent that": ["clearly", "it's obvious that", "you can tell"],
  "it can be argued that": ["some would say", "you could say", "arguably"],
  "one could argue that": ["some might say", "you could say", "arguably"],
  "it is widely recognized": ["most people know", "it's well known", "everyone knows"],
  "it is widely acknowledged": ["most people agree", "it's well known", "widely accepted"],
  "serves as": ["acts as", "works as", "is"],
  "serve as": ["act as", "work as", "are"],
  "served as": ["acted as", "worked as", "was"],
  "shed light on": ["explain", "clarify", "help understand"],
  "sheds light on": ["explains", "clarifies", "helps understand"],
  "shedding light on": ["explaining", "clarifying"],
  "comes into play": ["matters", "is important", "makes a difference"],
  "come into play": ["matter", "be important", "make a difference"],
  "came into play": ["mattered", "was important", "made a difference"],
  "take into account": ["consider", "think about", "keep in mind"],
  "taking into account": ["considering", "thinking about"],
  "taken into account": ["considered", "thought about"],
  "bear in mind": ["remember", "keep in mind", "don't forget"],
  "keeping in mind": ["remembering", "considering"],
  "keep in mind": ["remember", "don't forget", "note"],
  "in this regard": ["here", "about this", "on this"],
  "to this end": ["for this", "to do this", "with this goal"],
  "with this in mind": ["knowing this", "given this", "considering this"],
  "as a matter of fact": ["actually", "in fact", "really"],
  "by and large": ["mostly", "generally", "for the most part"],
  "for all intents and purposes": ["basically", "essentially", "practically"],
  "in the long run": ["eventually", "over time", "down the line"],
  "in the short term": ["for now", "right now", "at first"],
  "on a regular basis": ["regularly", "often", "all the time"],
  "at the forefront": ["leading", "at the front", "front and center"],
  "a testament to": ["proof of", "showing", "evidence of"],
  "stands as a testament": ["shows", "proves", "is proof"],
  "it is imperative": ["it's crucial", "you really need to", "it's a must"],
  "it is noteworthy": ["worth noting", "notable", "interesting"],
  "it is interesting to note": ["interestingly", "fun fact", "worth knowing"],
  "the notion that": ["the idea that", "the belief that"],
  "the concept of": ["the idea of", "thinking about"],
  "a wide range of": ["many different", "all sorts of", "various"],
  "a diverse range of": ["many different", "all kinds of", "various"],
  "a broad spectrum of": ["many different", "all sorts of", "various"],
};

// AI sentence patterns to restructure
const sentenceStarters = [
  "Look, ",
  "Honestly, ",
  "The thing is, ",
  "Here's the deal - ",
  "So basically, ",
  "To be fair, ",
  "I mean, ",
  "Truth is, ",
  "Real talk, ",
  "",
  "",
  "",
  "",
  "",
];

// Contractions map
const contractions: Record<string, string> = {
  "it is": "it's",
  "it has": "it's",
  "they are": "they're",
  "they have": "they've",
  "we are": "we're",
  "we have": "we've",
  "you are": "you're",
  "you have": "you've",
  "I am": "I'm",
  "I have": "I've",
  "I will": "I'll",
  "I would": "I'd",
  "do not": "don't",
  "does not": "doesn't",
  "did not": "didn't",
  "is not": "isn't",
  "are not": "aren't",
  "was not": "wasn't",
  "were not": "weren't",
  "will not": "won't",
  "would not": "wouldn't",
  "could not": "couldn't",
  "should not": "shouldn't",
  "cannot": "can't",
  "can not": "can't",
  "have not": "haven't",
  "has not": "hasn't",
  "had not": "hadn't",
  "that is": "that's",
  "there is": "there's",
  "there are": "there are",
  "who is": "who's",
  "what is": "what's",
  "let us": "let's",
};

// Transitional phrases humans use
const transitions = [
  "And honestly, ",
  "But here's the thing - ",
  "Plus, ",
  "Also, ",
  "Then again, ",
  "That said, ",
  "On the flip side, ",
  "What's more, ",
  "Another thing is, ",
  "And you know what? ",
  "",
  "",
  "",
  "",
  "",
];

// Filler phrases for natural speech
const fillers = [
  "kind of",
  "sort of",
  "pretty much",
  "basically",
  "actually",
  "honestly",
  "really",
  "quite",
  "fairly",
  "rather",
];

// Human-like emphasis words
const emphasisWords = [
  "really",
  "truly",
  "genuinely",
  "absolutely",
  "definitely",
  "certainly",
  "especially",
  "particularly",
  "notably",
];

type HumaniseMode = 'light' | 'medium' | 'aggressive';

interface HumaniseOptions {
  mode: HumaniseMode;
  preserveFormatting?: boolean;
  addPersonalTouch?: boolean;
}

// Seeded random for consistency
let seed = Date.now();
function seededRandom(): number {
  seed = (seed * 1664525 + 1013904223) & 0xffffffff;
  return (seed >>> 0) / 4294967296;
}

function randomChoice<T>(arr: T[]): T {
  return arr[Math.floor(seededRandom() * arr.length)];
}

function shouldApply(probability: number): boolean {
  return seededRandom() < probability;
}

// Main humanisation function
export function humaniseText(text: string, options: HumaniseOptions = { mode: 'medium' }): string {
  seed = Date.now() + Math.floor(Math.random() * 10000);
  
  if (!text.trim()) return text;
  
  let result = text;
  
  // Step 1: Replace AI-typical words and phrases
  result = replaceAIWords(result, options.mode);
  
  // Step 2: Apply contractions
  result = applyContractions(result, options.mode);
  
  // Step 3: Restructure sentences
  result = restructureSentences(result, options.mode);
  
  // Step 4: Add natural variations
  result = addNaturalVariations(result, options.mode);
  
  // Step 5: Vary sentence structure
  result = varySentenceStructure(result, options.mode);
  
  // Step 6: Add personal touch if requested
  if (options.addPersonalTouch) {
    result = addPersonalTouch(result, options.mode);
  }
  
  // Step 7: Clean up any double spaces or formatting issues
  result = cleanUp(result);
  
  return result;
}

function replaceAIWords(text: string, mode: HumaniseMode): string {
  let result = text;
  const probability = mode === 'light' ? 0.5 : mode === 'medium' ? 0.75 : 0.95;
  
  // Sort by length (longest first) to handle multi-word phrases first
  const sortedKeys = Object.keys(aiWordReplacements).sort((a, b) => b.length - a.length);
  
  for (const aiWord of sortedKeys) {
    const alternatives = aiWordReplacements[aiWord];
    const regex = new RegExp(`\\b${escapeRegex(aiWord)}\\b`, 'gi');
    
    result = result.replace(regex, (match) => {
      if (shouldApply(probability)) {
        const replacement = randomChoice(alternatives);
        // Preserve capitalization
        if (match[0] === match[0].toUpperCase()) {
          return replacement.charAt(0).toUpperCase() + replacement.slice(1);
        }
        return replacement;
      }
      return match;
    });
  }
  
  return result;
}

function applyContractions(text: string, mode: HumaniseMode): string {
  let result = text;
  const probability = mode === 'light' ? 0.4 : mode === 'medium' ? 0.7 : 0.9;
  
  // Sort by length (longest first)
  const sortedKeys = Object.keys(contractions).sort((a, b) => b.length - a.length);
  
  for (const phrase of sortedKeys) {
    const contraction = contractions[phrase];
    if (phrase === contraction) continue; // Skip if same
    
    const regex = new RegExp(`\\b${escapeRegex(phrase)}\\b`, 'gi');
    result = result.replace(regex, (match) => {
      if (shouldApply(probability)) {
        if (match[0] === match[0].toUpperCase()) {
          return contraction.charAt(0).toUpperCase() + contraction.slice(1);
        }
        return contraction;
      }
      return match;
    });
  }
  
  return result;
}

function restructureSentences(text: string, mode: HumaniseMode): string {
  const sentences = splitIntoSentences(text);
  const result: string[] = [];
  
  const addTransitionProb = mode === 'light' ? 0.05 : mode === 'medium' ? 0.12 : 0.2;
  const addFillerProb = mode === 'light' ? 0.05 : mode === 'medium' ? 0.1 : 0.18;
  
  for (let i = 0; i < sentences.length; i++) {
    let sentence = sentences[i].trim();
    if (!sentence) continue;
    
    // Occasionally add a transition at the start of a sentence
    if (i > 0 && shouldApply(addTransitionProb)) {
      const transition = randomChoice(transitions);
      if (transition) {
        // Remove the first word if it's a common connector
        sentence = removeCommonConnectors(sentence);
        sentence = transition + sentence.charAt(0).toLowerCase() + sentence.slice(1);
      }
    }
    
    // Occasionally add a filler word
    if (shouldApply(addFillerProb) && sentence.length > 20) {
      const filler = randomChoice(fillers);
      const insertPoints = [' is ', ' was ', ' are ', ' were ', ' have ', ' has '];
      for (const point of insertPoints) {
        const idx = sentence.indexOf(point);
        if (idx > 5 && shouldApply(0.3)) {
          sentence = sentence.slice(0, idx) + ' ' + filler + sentence.slice(idx);
          break;
        }
      }
    }
    
    // Break up very long sentences
    if (sentence.length > 150 && shouldApply(0.6)) {
      sentence = breakLongSentence(sentence);
    }
    
    // Occasionally combine very short sentences
    if (i < sentences.length - 1 && sentence.length < 30 && sentences[i + 1]?.trim().length < 30 && shouldApply(0.2)) {
      const next = sentences[i + 1].trim();
      if (next) {
        sentence = sentence.replace(/[.!?]$/, '') + ', and ' + next.charAt(0).toLowerCase() + next.slice(1);
        sentences.splice(i + 1, 1); // Remove next since we merged it
      }
    }
    
    result.push(sentence);
  }
  
  return result.join(' ');
}

function addNaturalVariations(text: string, mode: HumaniseMode): string {
  let result = text;
  const variationProb = mode === 'light' ? 0.1 : mode === 'medium' ? 0.2 : 0.35;
  
  // Replace "very" with more natural intensifiers
  const veryReplacements = ['really', 'super', 'quite', 'pretty', 'extremely', 'totally'];
  result = result.replace(/\bvery\b/gi, (match) => {
    if (shouldApply(variationProb)) {
      const replacement = randomChoice(veryReplacements);
      if (match[0] === match[0].toUpperCase()) {
        return replacement.charAt(0).toUpperCase() + replacement.slice(1);
      }
      return replacement;
    }
    return match;
  });
  
  // Replace "however" with more casual alternatives
  const howeverReplacements = ['but', 'though', 'that said', 'still', 'even so'];
  result = result.replace(/\bhowever\b,?\s*/gi, (match) => {
    if (shouldApply(variationProb)) {
      return randomChoice(howeverReplacements) + ', ';
    }
    return match;
  });
  
  // Replace "therefore" with casual alternatives
  const thereforeReplacements = ['so', 'which means', 'that means', 'so basically'];
  result = result.replace(/\btherefore\b,?\s*/gi, (match) => {
    if (shouldApply(variationProb)) {
      return randomChoice(thereforeReplacements) + ', ';
    }
    return match;
  });
  
  // Replace "although" with casual alternatives
  const althoughReplacements = ['even though', 'while', 'though', 'despite'];
  result = result.replace(/\balthough\b/gi, (match) => {
    if (shouldApply(variationProb)) {
      const replacement = randomChoice(althoughReplacements);
      if (match[0] === match[0].toUpperCase()) {
        return replacement.charAt(0).toUpperCase() + replacement.slice(1);
      }
      return replacement;
    }
    return match;
  });
  
  // Replace "in addition" with casual alternatives
  result = result.replace(/\bin addition\b,?\s*/gi, (match) => {
    if (shouldApply(variationProb)) {
      return randomChoice(['plus', 'also', 'on top of that', 'and']) + ', ';
    }
    return match;
  });
  
  // Replace "for instance" / "for example" with casual alternatives
  result = result.replace(/\bfor (?:instance|example)\b,?\s*/gi, (match) => {
    if (shouldApply(variationProb)) {
      return randomChoice(['like', 'say', 'for example', 'such as']) + ' ';
    }
    return match;
  });
  
  // Replace "in particular" with casual alternatives
  result = result.replace(/\bin particular\b/gi, (match) => {
    if (shouldApply(variationProb)) {
      return randomChoice(['especially', 'particularly', 'specifically']);
    }
    return match;
  });
  
  // Replace "in general" with casual alternatives
  result = result.replace(/\bin general\b,?\s*/gi, (match) => {
    if (shouldApply(variationProb)) {
      return randomChoice(['generally', 'mostly', 'for the most part', 'usually']) + ', ';
    }
    return match;
  });
  
  // Replace "on the contrary" with casual alternatives
  result = result.replace(/\bon the contrary\b,?\s*/gi, (match) => {
    if (shouldApply(variationProb)) {
      return randomChoice(['actually', 'not really', 'quite the opposite', 'if anything']) + ', ';
    }
    return match;
  });
  
  // Replace "as a result" with casual alternatives
  result = result.replace(/\bas a result\b,?\s*/gi, (match) => {
    if (shouldApply(variationProb)) {
      return randomChoice(['so', 'because of this', 'that means', 'which is why']) + ', ';
    }
    return match;
  });
  
  // Replace "moreover" with casual alternatives
  result = result.replace(/\bmoreover\b,?\s*/gi, (match) => {
    if (shouldApply(variationProb)) {
      return randomChoice(['plus', 'also', 'and', 'what\'s more']) + ', ';
    }
    return match;
  });
  
  // Replace "specifically" with casual alternatives
  result = result.replace(/\bspecifically\b,?\s*/gi, (match) => {
    if (shouldApply(variationProb)) {
      return randomChoice(['in particular', 'to be exact', 'more precisely', 'namely']) + ', ';
    }
    return match;
  });
  
  return result;
}

function varySentenceStructure(text: string, mode: HumaniseMode): string {
  const sentences = splitIntoSentences(text);
  const result: string[] = [];
  const variationProb = mode === 'light' ? 0.08 : mode === 'medium' ? 0.15 : 0.25;
  
  for (let i = 0; i < sentences.length; i++) {
    let sentence = sentences[i].trim();
    if (!sentence) continue;
    
    // Occasionally start with "And" or "But" (humans do this)
    if (i > 0 && shouldApply(variationProb * 0.5)) {
      if (!sentence.match(/^(and|but|so|or|yet|plus)\b/i)) {
        const starter = randomChoice(['And ', 'But ', 'So ']);
        if (shouldApply(0.5)) {
          sentence = starter + sentence.charAt(0).toLowerCase() + sentence.slice(1);
        }
      }
    }
    
    // Occasionally add emphasis
    if (shouldApply(variationProb * 0.3) && sentence.length > 30) {
      const emphasis = randomChoice(emphasisWords);
      if (!sentence.toLowerCase().includes(emphasis)) {
        const insertAfter = ['The ', 'This ', 'That ', 'It '];
        for (const prefix of insertAfter) {
          if (sentence.startsWith(prefix)) {
            sentence = sentence.slice(0, prefix.length) + emphasis + ' ' + sentence.slice(prefix.length).charAt(0).toLowerCase() + sentence.slice(prefix.length + 1);
            break;
          }
        }
      }
    }
    
    // Occasionally end with a casual phrase
    if (shouldApply(variationProb * 0.2) && sentence.endsWith('.')) {
      const casualEndings = ['.', '...', ' — and that matters.', ' — which is key.', '.'];
      const ending = randomChoice(casualEndings);
      if (ending !== '.') {
        sentence = sentence.slice(0, -1) + ending;
      }
    }
    
    result.push(sentence);
  }
  
  return result.join(' ');
}

function addPersonalTouch(text: string, mode: HumaniseMode): string {
  const sentences = splitIntoSentences(text);
  const result: string[] = [];
  const personalProb = mode === 'light' ? 0.05 : mode === 'medium' ? 0.1 : 0.18;
  
  const personalPhrases = [
    "I think",
    "In my experience",
    "From what I've seen",
    "I'd say",
    "If you ask me",
    "The way I see it",
    "Personally, I believe",
    "I've found that",
    "What I've noticed is",
    "It seems to me that",
  ];
  
  for (let i = 0; i < sentences.length; i++) {
    let sentence = sentences[i].trim();
    if (!sentence) continue;
    
    // Add personal perspective occasionally
    if (i > 0 && shouldApply(personalProb) && sentence.length > 40) {
      const phrase = randomChoice(personalPhrases);
      if (!sentence.toLowerCase().includes(phrase.toLowerCase())) {
        // Remove generic opening
        sentence = removeGenericOpenings(sentence);
        sentence = phrase + ' ' + sentence.charAt(0).toLowerCase() + sentence.slice(1);
      }
    }
    
    result.push(sentence);
  }
  
  return result.join(' ');
}

// Helper functions
function splitIntoSentences(text: string): string[] {
  // Split on sentence-ending punctuation followed by space and capital letter
  // But preserve the punctuation with the sentence
  const parts = text.split(/(?<=[.!?])\s+(?=[A-Z"'])/);
  return parts.filter(p => p.trim().length > 0);
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function removeCommonConnectors(sentence: string): string {
  const connectors = [
    'Furthermore, ', 'Additionally, ', 'Moreover, ', 'However, ',
    'Consequently, ', 'Therefore, ', 'Nevertheless, ', 'Subsequently, ',
    'In addition, ', 'On the other hand, ', 'As a result, ',
    'It is important to note that ', 'It should be noted that ',
    'It is worth noting that ',
  ];
  
  for (const connector of connectors) {
    if (sentence.startsWith(connector)) {
      return sentence.slice(connector.length);
    }
  }
  return sentence;
}

function removeGenericOpenings(sentence: string): string {
  const openings = [
    'It is important to ', 'It is crucial to ', 'It is essential to ',
    'One must ', 'Individuals should ', 'People need to ',
    'It can be said that ', 'It is widely known that ',
  ];
  
  for (const opening of openings) {
    if (sentence.startsWith(opening)) {
      return sentence.slice(opening.length);
    }
  }
  return sentence;
}

function breakLongSentence(sentence: string): string {
  // Find natural break points (commas, semicolons, conjunctions)
  const breakPoints = [', which ', ', and ', ', but ', '; ', ' - ', ' — '];
  
  for (const point of breakPoints) {
    const idx = sentence.indexOf(point, Math.floor(sentence.length * 0.3));
    if (idx > 0 && idx < sentence.length - 30) {
      if (point === '; ') {
        return sentence.slice(0, idx) + '. ' + sentence.slice(idx + 2).charAt(0).toUpperCase() + sentence.slice(idx + 3);
      }
      if (point === ', and ' || point === ', but ' || point === ', which ') {
        const newStart = sentence.slice(idx + 2).trim();
        return sentence.slice(0, idx) + '. ' + newStart.charAt(0).toUpperCase() + newStart.slice(1);
      }
      if (point === ' - ' || point === ' — ') {
        return sentence.slice(0, idx) + '. ' + sentence.slice(idx + point.length).trim().charAt(0).toUpperCase() + sentence.slice(idx + point.length + 1).trim().slice(1);
      }
    }
  }
  
  return sentence;
}

function cleanUp(text: string): string {
  return text
    .replace(/\s+/g, ' ')           // Remove double spaces
    .replace(/\s+([,.!?])/g, '$1')  // Remove space before punctuation
    .replace(/([.!?])\s*$/gm, '$1') // Clean line endings
    .replace(/\.{4,}/g, '...')      // Fix excessive ellipses
    .replace(/\s{2,}/g, ' ')        // Final space cleanup
    .trim();
}

export type { HumaniseMode, HumaniseOptions };
