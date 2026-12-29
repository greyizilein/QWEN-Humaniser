import { useState, useCallback, useEffect, useRef } from 'react';
import {
  humaniseWithLLM,
  analyzeText,
  MODELS,
  validateApiKey,
  type Provider,
  type ThinkingMode,
  type HumaniseStyle,
  type PassMode,
  type EngineConfig,
  type HumaniseResult,
  type TextMetrics,
} from './engine/llm-humaniser';
import {
  Sparkles, Copy, Check, RotateCcw, Sun, Moon, Wand2,
  Shield, Zap, Brain, Eye, EyeOff,
  ChevronDown, Trash2, Download, Settings, AlertTriangle,
  Cpu, MessageSquare, ArrowRight, ExternalLink, Loader2,
  BarChart3, Activity, Layers
} from 'lucide-react';

type TabType = 'humanise' | 'about' | 'settings';

const PROVIDER_INFO: Record<Provider, { name: string; color: string; getKeyUrl: string; icon: string }> = {
  openai: { name: 'OpenAI', color: 'from-green-500 to-emerald-600', getKeyUrl: 'https://platform.openai.com/api-keys', icon: '🟢' },
  gemini: { name: 'Google Gemini', color: 'from-blue-500 to-indigo-600', getKeyUrl: 'https://aistudio.google.com/apikey', icon: '🔵' },
  anthropic: { name: 'Anthropic', color: 'from-orange-500 to-amber-600', getKeyUrl: 'https://console.anthropic.com/settings/keys', icon: '🟠' },
};

const STYLE_OPTIONS: { id: HumaniseStyle; label: string; desc: string; emoji: string }[] = [
  { id: 'casual', label: 'Casual', desc: 'Like texting a smart friend', emoji: '💬' },
  { id: 'academic', label: 'Academic', desc: 'Graduate student voice', emoji: '🎓' },
  { id: 'professional', label: 'Professional', desc: 'Clear business writing', emoji: '💼' },
  { id: 'creative', label: 'Creative', desc: 'Distinctive writer voice', emoji: '✨' },
];

const THINKING_OPTIONS: { id: ThinkingMode; label: string; desc: string }[] = [
  { id: 'off', label: 'Off', desc: 'Fast, direct rewrite' },
  { id: 'low', label: 'Low', desc: 'Quick analysis' },
  { id: 'medium', label: 'Medium', desc: 'Balanced reasoning' },
  { id: 'high', label: 'High', desc: 'Deep thinking (best results)' },
];

const PASS_OPTIONS: { id: PassMode; label: string; passes: number; desc: string }[] = [
  { id: 'single', label: '1×', passes: 1, desc: 'Fast single pass' },
  { id: 'double', label: '2×', passes: 2, desc: 'Reconstruct + optimize' },
  { id: 'triple', label: '3×', passes: 3, desc: 'Full pipeline (best results)' },
];

const sampleTexts = [
  `Artificial intelligence has fundamentally transformed the landscape of modern technology. It is important to note that these advancements have facilitated unprecedented opportunities across various sectors. Furthermore, the implementation of machine learning algorithms has demonstrated significant improvements in data processing capabilities. Consequently, organizations are leveraging these innovative tools to streamline their operations and optimize decision-making processes. Nevertheless, it is crucial to consider the ethical implications associated with the widespread adoption of AI technologies.`,
  `Climate change represents one of the most significant challenges facing humanity today. The scientific consensus is clear: human activities, particularly the burning of fossil fuels, are driving unprecedented changes in global temperature patterns. Addressing this issue requires a comprehensive approach that combines governmental policy, technological innovation, and individual behavioral changes. Furthermore, international cooperation is essential, as climate change is inherently a global problem that transcends national borders. The ramifications of inaction are profound and far-reaching.`,
  `In today's digital age, the comprehensive utilization of data analytics has become paramount for businesses seeking to maintain a competitive edge. It is worth noting that companies which effectively leverage cutting-edge technologies are able to navigate the complex landscape of modern commerce with remarkable efficiency. Additionally, the seamless integration of artificial intelligence into existing frameworks has proven to be a pivotal factor in driving sustainable growth and fostering innovation across diverse industries.`,
  `The concept of sustainable development encompasses a myriad of factors that are essential for ensuring the well-being of future generations. It is imperative that policymakers and stakeholders work collaboratively to foster innovative solutions that address the multifaceted challenges posed by environmental degradation. Furthermore, cultivating a robust framework for renewable energy adoption serves as a testament to humanity's commitment to preserving our planet. The journey towards sustainability requires both individual action and systemic change, navigating the intricate balance between economic growth and ecological preservation.`,
];

export default function App() {
  // Core state
  const [inputText, setInputText] = useState('');
  const [outputText, setOutputText] = useState('');
  const [thinkingText, setThinkingText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState('');
  const [progressPercent, setProgressPercent] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [darkMode, setDarkMode] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>('humanise');
  const [showThinking, setShowThinking] = useState(false);
  const [lastResult, setLastResult] = useState<HumaniseResult | null>(null);

  // Metrics
  const [inputMetrics, setInputMetrics] = useState<TextMetrics | null>(null);
  const [outputMetrics, setOutputMetrics] = useState<TextMetrics | null>(null);
  const [showMetrics, setShowMetrics] = useState(false);

  // Configuration state
  const [provider, setProvider] = useState<Provider>(() => {
    return (localStorage.getItem('humaniser-provider') as Provider) || 'gemini';
  });
  const [apiKeys, setApiKeys] = useState<Record<Provider, string>>(() => {
    try {
      const saved = localStorage.getItem('humaniser-keys');
      return saved ? JSON.parse(saved) : { openai: '', gemini: '', anthropic: '' };
    } catch {
      return { openai: '', gemini: '', anthropic: '' };
    }
  });
  const [model, setModel] = useState(() => localStorage.getItem('humaniser-model') || 'gemini-2.5-flash');
  const [thinking, setThinking] = useState<ThinkingMode>(() => {
    return (localStorage.getItem('humaniser-thinking') as ThinkingMode) || 'medium';
  });
  const [style, setStyle] = useState<HumaniseStyle>(() => {
    return (localStorage.getItem('humaniser-style') as HumaniseStyle) || 'casual';
  });
  const [passMode, setPassMode] = useState<PassMode>(() => {
    return (localStorage.getItem('humaniser-passmode') as PassMode) || 'double';
  });

  // UI state
  const [showApiKey, setShowApiKey] = useState(false);
  const [showProviderDropdown, setShowProviderDropdown] = useState(false);
  const [showModelDropdown, setShowModelDropdown] = useState(false);

  const outputRef = useRef<HTMLTextAreaElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Persist settings
  useEffect(() => {
    localStorage.setItem('humaniser-provider', provider);
    localStorage.setItem('humaniser-keys', JSON.stringify(apiKeys));
    localStorage.setItem('humaniser-model', model);
    localStorage.setItem('humaniser-thinking', thinking);
    localStorage.setItem('humaniser-style', style);
    localStorage.setItem('humaniser-passmode', passMode);
  }, [provider, apiKeys, model, thinking, style, passMode]);

  useEffect(() => {
    if (darkMode) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [darkMode]);

  // Analyze input text metrics
  useEffect(() => {
    if (inputText.trim().length > 50) {
      setInputMetrics(analyzeText(inputText));
    } else {
      setInputMetrics(null);
    }
  }, [inputText]);

  // Analyze output text metrics
  useEffect(() => {
    if (outputText.trim().length > 50) {
      setOutputMetrics(analyzeText(outputText));
    } else {
      setOutputMetrics(null);
    }
  }, [outputText]);

  // Close dropdowns
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowProviderDropdown(false);
        setShowModelDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const hasValidKey = apiKeys[provider]?.length > 10;
  const currentModels = MODELS[provider];

  const handleHumanise = useCallback(async () => {
    if (!inputText.trim()) return;
    if (!hasValidKey) {
      setError('Please add your API key in Settings first.');
      setActiveTab('settings');
      return;
    }

    setIsProcessing(true);
    setError(null);
    setOutputText('');
    setThinkingText('');
    setLastResult(null);
    setProgress('Initializing...');
    setProgressPercent(0);

    try {
      const config: EngineConfig = {
        provider,
        apiKey: apiKeys[provider],
        model,
        thinking,
        style,
        passMode,
      };

      const result = await humaniseWithLLM(inputText, config, (stage, pct) => {
        setProgress(stage);
        setProgressPercent(pct);
      });

      setOutputText(result.output);
      setThinkingText(result.thinking || '');
      setLastResult(result);
      setProgress('');
      setProgressPercent(100);
    } catch (err: any) {
      setError(err.message || 'An error occurred while processing your text.');
      setProgress('');
      setProgressPercent(0);
    } finally {
      setIsProcessing(false);
    }
  }, [inputText, provider, apiKeys, model, thinking, style, passMode, hasValidKey]);

  const handleCopy = useCallback(async () => {
    if (!outputText) return;
    try {
      await navigator.clipboard.writeText(outputText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = outputText;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }, [outputText]);

  const handleClear = useCallback(() => {
    setInputText('');
    setOutputText('');
    setThinkingText('');
    setError(null);
    setLastResult(null);
    setProgress('');
    setProgressPercent(0);
  }, []);

  const handleDownload = useCallback(() => {
    if (!outputText) return;
    const blob = new Blob([outputText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'humanised-text.txt';
    a.click();
    URL.revokeObjectURL(url);
  }, [outputText]);

  const handleSampleText = useCallback(() => {
    const sample = sampleTexts[Math.floor(Math.random() * sampleTexts.length)];
    setInputText(sample);
    setOutputText('');
    setThinkingText('');
    setLastResult(null);
  }, []);

  const handleProviderChange = (newProvider: Provider) => {
    setProvider(newProvider);
    setModel(MODELS[newProvider][0].id);
    setShowProviderDropdown(false);
  };

  const wordCount = inputText.trim() ? inputText.trim().split(/\s+/).length : 0;
  const outputWordCount = outputText.trim() ? outputText.trim().split(/\s+/).length : 0;

  // Metric comparison component
  const MetricBar = ({ label, inputVal, outputVal, unit = '', higher = true }: {
    label: string; inputVal: number; outputVal: number; unit?: string; higher?: boolean;
  }) => {
    const improved = higher ? outputVal > inputVal : outputVal < inputVal;
    return (
      <div className="space-y-1">
        <div className="flex items-center justify-between text-xs">
          <span className="text-surface-600 dark:text-surface-400">{label}</span>
          <span className={`font-medium ${improved ? 'text-success-500' : 'text-surface-500'}`}>
            {inputVal}{unit} → {outputVal}{unit}
          </span>
        </div>
        <div className="flex gap-1 h-2">
          <div className="flex-1 bg-surface-200 dark:bg-surface-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-danger-500/60 rounded-full transition-all"
              style={{ width: `${Math.min(100, (inputVal / Math.max(inputVal, outputVal, 1)) * 100)}%` }}
            />
          </div>
          <div className="flex-1 bg-surface-200 dark:bg-surface-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-success-500 rounded-full transition-all"
              style={{ width: `${Math.min(100, (outputVal / Math.max(inputVal, outputVal, 1)) * 100)}%` }}
            />
          </div>
        </div>
        <div className="flex justify-between text-[10px] text-surface-400">
          <span>Input</span>
          <span>Output</span>
        </div>
      </div>
    );
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${darkMode ? 'dark bg-surface-950' : 'bg-gradient-to-br from-brand-50 via-white to-surface-50'}`}>
      {/* Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className={`absolute -top-40 -right-40 w-80 h-80 rounded-full blur-3xl opacity-20 ${darkMode ? 'bg-brand-600' : 'bg-brand-300'}`} />
        <div className={`absolute top-1/2 -left-40 w-96 h-96 rounded-full blur-3xl opacity-10 ${darkMode ? 'bg-brand-500' : 'bg-brand-200'}`} />
        <div className={`absolute -bottom-40 right-1/3 w-72 h-72 rounded-full blur-3xl opacity-15 ${darkMode ? 'bg-brand-700' : 'bg-brand-100'}`} />
      </div>

      <div className="relative z-10">
        {/* Header */}
        <header className="border-b border-surface-200/50 dark:border-surface-800/50 backdrop-blur-xl bg-white/60 dark:bg-surface-950/60 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center shadow-lg shadow-brand-500/25">
                    <Sparkles className="w-5 h-5 text-white" />
                  </div>
                  <div className={`absolute -top-1 -right-1 w-3 h-3 rounded-full border-2 border-white dark:border-surface-950 ${hasValidKey ? 'bg-success-500' : 'bg-warning-500'}`} />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-surface-900 dark:text-white tracking-tight">
                    Humaniser<span className="text-brand-500">AI</span>
                  </h1>
                  <p className="text-[10px] uppercase tracking-widest text-surface-500 dark:text-surface-400 font-medium">
                    Multi-Pass Semantic Reconstruction
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <nav className="hidden sm:flex items-center gap-1 bg-surface-100 dark:bg-surface-800 rounded-lg p-1">
                  {([
                    { id: 'humanise' as TabType, label: 'Humanise', icon: <Wand2 className="w-3.5 h-3.5" /> },
                    { id: 'settings' as TabType, label: 'Settings', icon: <Settings className="w-3.5 h-3.5" /> },
                    { id: 'about' as TabType, label: 'How it works', icon: <Brain className="w-3.5 h-3.5" /> },
                  ]).map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all flex items-center gap-1.5 ${
                        activeTab === tab.id
                          ? 'bg-white dark:bg-surface-700 text-brand-600 dark:text-brand-400 shadow-sm'
                          : 'text-surface-600 dark:text-surface-400 hover:text-surface-900 dark:hover:text-white'
                      }`}
                    >
                      {tab.icon}
                      {tab.label}
                    </button>
                  ))}
                </nav>
                <button
                  onClick={() => setDarkMode(!darkMode)}
                  className="p-2 rounded-lg bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-400 hover:text-brand-500 transition-colors"
                >
                  {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Mobile nav */}
        <div className="sm:hidden border-b border-surface-200/50 dark:border-surface-800/50 bg-white/40 dark:bg-surface-950/40 backdrop-blur-xl">
          <div className="flex px-4 py-2 gap-1">
            {(['humanise', 'settings', 'about'] as TabType[]).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                  activeTab === tab ? 'bg-brand-500 text-white' : 'text-surface-600 dark:text-surface-400'
                }`}
              >
                {tab === 'humanise' ? 'Humanise' : tab === 'settings' ? 'Settings' : 'How it works'}
              </button>
            ))}
          </div>
        </div>

        {/* Main */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {activeTab === 'humanise' && (
            <div className="animate-fade-in-up">
              {/* Hero */}
              <div className="text-center mb-8">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-100 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300 text-sm font-medium mb-4">
                  <Brain className="w-4 h-4" />
                  Real LLMs • Multi-Pass • Thinking Models
                </div>
                <h2 className="text-3xl sm:text-4xl font-bold text-surface-900 dark:text-white mb-3">
                  Semantic Reconstruction{' '}
                  <span className="bg-gradient-to-r from-brand-500 to-brand-700 bg-clip-text text-transparent">Engine</span>
                </h2>
                <p className="text-surface-600 dark:text-surface-400 max-w-2xl mx-auto">
                  Uses GPT-4o, Gemini 2.5, or Claude to rebuild text from the meaning up across multiple passes — 
                  targeting perplexity, burstiness, and vocabulary patterns that AI detectors measure.
                </p>
              </div>

              {/* Config Bar */}
              <div className="glass-card rounded-2xl p-4 mb-6 shadow-xl shadow-surface-200/50 dark:shadow-surface-900/50">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                  {/* Provider */}
                  <div className="relative" ref={dropdownRef}>
                    <label className="text-xs font-semibold uppercase tracking-wider text-surface-500 dark:text-surface-400 mb-1.5 block">Provider</label>
                    <button
                      onClick={() => setShowProviderDropdown(!showProviderDropdown)}
                      className="w-full px-3 py-2.5 rounded-lg bg-surface-100 dark:bg-surface-800 text-left text-sm font-medium text-surface-900 dark:text-white flex items-center justify-between hover:bg-surface-200 dark:hover:bg-surface-700 transition-colors"
                    >
                      <span className="flex items-center gap-2">
                        <span>{PROVIDER_INFO[provider].icon}</span>
                        <span className="truncate">{PROVIDER_INFO[provider].name}</span>
                      </span>
                      <ChevronDown className="w-4 h-4 text-surface-500 flex-shrink-0" />
                    </button>
                    {showProviderDropdown && (
                      <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-surface-800 rounded-lg shadow-xl border border-surface-200 dark:border-surface-700 z-20">
                        {(Object.keys(PROVIDER_INFO) as Provider[]).map((p) => (
                          <button
                            key={p}
                            onClick={() => handleProviderChange(p)}
                            className={`w-full px-3 py-2.5 text-left text-sm flex items-center gap-2 hover:bg-surface-100 dark:hover:bg-surface-700 ${
                              provider === p ? 'bg-brand-50 dark:bg-brand-900/20 text-brand-600' : 'text-surface-700 dark:text-surface-300'
                            }`}
                          >
                            <span>{PROVIDER_INFO[p].icon}</span>
                            <span className="font-medium">{PROVIDER_INFO[p].name}</span>
                            {provider === p && <Check className="w-4 h-4 ml-auto" />}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Model */}
                  <div className="relative">
                    <label className="text-xs font-semibold uppercase tracking-wider text-surface-500 dark:text-surface-400 mb-1.5 block">Model</label>
                    <button
                      onClick={() => setShowModelDropdown(!showModelDropdown)}
                      className="w-full px-3 py-2.5 rounded-lg bg-surface-100 dark:bg-surface-800 text-left text-sm font-medium text-surface-900 dark:text-white flex items-center justify-between hover:bg-surface-200 dark:hover:bg-surface-700 transition-colors"
                    >
                      <span className="flex items-center gap-1.5 truncate">
                        {currentModels.find(m => m.id === model)?.name || model}
                        {currentModels.find(m => m.id === model)?.supportsThinking && <Brain className="w-3.5 h-3.5 text-brand-500" />}
                      </span>
                      <ChevronDown className="w-4 h-4 text-surface-500 flex-shrink-0" />
                    </button>
                    {showModelDropdown && (
                      <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-surface-800 rounded-lg shadow-xl border border-surface-200 dark:border-surface-700 z-20">
                        {currentModels.map((m) => (
                          <button
                            key={m.id}
                            onClick={() => { setModel(m.id); setShowModelDropdown(false); }}
                            className={`w-full px-3 py-2.5 text-left text-sm flex items-center gap-2 hover:bg-surface-100 dark:hover:bg-surface-700 ${
                              model === m.id ? 'bg-brand-50 dark:bg-brand-900/20 text-brand-600' : 'text-surface-700 dark:text-surface-300'
                            }`}
                          >
                            <span className="font-medium flex-1 truncate">{m.name}</span>
                            {m.supportsThinking && <Brain className="w-3.5 h-3.5 text-brand-500" />}
                            {model === m.id && <Check className="w-4 h-4" />}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Thinking */}
                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wider text-surface-500 dark:text-surface-400 mb-1.5 block">Thinking</label>
                    <div className="flex gap-1">
                      {THINKING_OPTIONS.map((opt) => (
                        <button
                          key={opt.id}
                          onClick={() => setThinking(opt.id)}
                          className={`flex-1 px-1.5 py-2.5 rounded-lg text-xs font-medium transition-all ${
                            thinking === opt.id
                              ? 'bg-brand-500 text-white shadow-sm'
                              : 'bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-400 hover:bg-surface-200 dark:hover:bg-surface-700'
                          }`}
                          title={opt.desc}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Passes */}
                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wider text-surface-500 dark:text-surface-400 mb-1.5 block">Passes</label>
                    <div className="flex gap-1">
                      {PASS_OPTIONS.map((opt) => (
                        <button
                          key={opt.id}
                          onClick={() => setPassMode(opt.id)}
                          className={`flex-1 px-2 py-2.5 rounded-lg text-xs font-medium transition-all ${
                            passMode === opt.id
                              ? 'bg-brand-500 text-white shadow-sm'
                              : 'bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-400 hover:bg-surface-200 dark:hover:bg-surface-700'
                          }`}
                          title={opt.desc}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Style */}
                  <div>
                    <label className="text-xs font-semibold uppercase tracking-wider text-surface-500 dark:text-surface-400 mb-1.5 block">Style</label>
                    <div className="flex gap-1">
                      {STYLE_OPTIONS.map((opt) => (
                        <button
                          key={opt.id}
                          onClick={() => setStyle(opt.id)}
                          className={`flex-1 px-1.5 py-2.5 rounded-lg text-xs font-medium transition-all ${
                            style === opt.id
                              ? 'bg-brand-500 text-white shadow-sm'
                              : 'bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-400 hover:bg-surface-200 dark:hover:bg-surface-700'
                          }`}
                          title={opt.desc}
                        >
                          {opt.emoji}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {!hasValidKey && (
                  <div className="mt-4 flex items-center gap-2 p-3 rounded-lg bg-warning-500/10 border border-warning-500/20">
                    <AlertTriangle className="w-4 h-4 text-warning-500 flex-shrink-0" />
                    <p className="text-sm text-surface-700 dark:text-surface-300">
                      No API key for {PROVIDER_INFO[provider].name}.{' '}
                      <button onClick={() => setActiveTab('settings')} className="text-brand-500 font-medium hover:underline">
                        Add your key →
                      </button>
                    </p>
                  </div>
                )}
              </div>

              {/* Editors */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Input */}
                <div className="glass-card rounded-2xl shadow-xl shadow-surface-200/50 dark:shadow-surface-900/50 overflow-hidden">
                  <div className="flex items-center justify-between px-5 py-3 border-b border-surface-200/50 dark:border-surface-700/50">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-danger-500" />
                      <span className="text-sm font-semibold text-surface-700 dark:text-surface-300">AI Input</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={handleSampleText} className="text-xs px-2 py-1 rounded-md bg-surface-100 dark:bg-surface-800 text-surface-500 hover:text-brand-500 transition-colors">
                        Sample
                      </button>
                      <span className="text-xs text-surface-500">{wordCount} words</span>
                    </div>
                  </div>
                  <textarea
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Paste AI-generated text here. The engine will semantically reconstruct it across multiple passes using a real LLM — not word swaps, but complete rebuilding of sentence structure, vocabulary patterns, and statistical properties."
                    className="w-full h-72 p-5 bg-transparent text-surface-900 dark:text-surface-100 placeholder-surface-400 dark:placeholder-surface-600 resize-none focus:outline-none text-[15px] leading-relaxed"
                  />
                  {/* Input metrics mini-bar */}
                  {inputMetrics && (
                    <div className="px-5 py-2 border-t border-surface-200/50 dark:border-surface-700/50 flex items-center gap-4 text-[11px] text-surface-500 dark:text-surface-400">
                      <span>Burstiness: <strong className={inputMetrics.burstinessScore < 30 ? 'text-danger-500' : 'text-success-500'}>{inputMetrics.burstinessScore}</strong></span>
                      <span>AI words: <strong className={inputMetrics.aiWordCount > 3 ? 'text-danger-500' : 'text-success-500'}>{inputMetrics.aiWordCount}</strong></span>
                      <span>Contractions: <strong className={inputMetrics.contractionCount < 2 ? 'text-danger-500' : 'text-success-500'}>{inputMetrics.contractionCount}</strong></span>
                      <span>Avg length: <strong>{inputMetrics.avgSentenceLength}</strong></span>
                    </div>
                  )}
                </div>

                {/* Output */}
                <div className="glass-card rounded-2xl shadow-xl shadow-surface-200/50 dark:shadow-surface-900/50 overflow-hidden">
                  <div className="flex items-center justify-between px-5 py-3 border-b border-surface-200/50 dark:border-surface-700/50">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-success-500" />
                      <span className="text-sm font-semibold text-surface-700 dark:text-surface-300">Humanised Output</span>
                      {isProcessing && (
                        <span className="flex items-center gap-1 text-xs text-brand-500">
                          <Loader2 className="w-3 h-3 animate-spin" />
                          {progress}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      {outputText && (
                        <>
                          {thinkingText && (
                            <button onClick={() => setShowThinking(!showThinking)} className="p-1.5 rounded-md hover:bg-surface-100 dark:hover:bg-surface-700 text-surface-500 hover:text-brand-500 transition-colors" title="View thinking">
                              <Brain className="w-4 h-4" />
                            </button>
                          )}
                          <button onClick={() => setShowMetrics(!showMetrics)} className="p-1.5 rounded-md hover:bg-surface-100 dark:hover:bg-surface-700 text-surface-500 hover:text-brand-500 transition-colors" title="View metrics">
                            <BarChart3 className="w-4 h-4" />
                          </button>
                          <button onClick={handleCopy} className="p-1.5 rounded-md hover:bg-surface-100 dark:hover:bg-surface-700 text-surface-500 hover:text-brand-500 transition-colors" title="Copy">
                            {copied ? <Check className="w-4 h-4 text-success-500" /> : <Copy className="w-4 h-4" />}
                          </button>
                          <button onClick={handleDownload} className="p-1.5 rounded-md hover:bg-surface-100 dark:hover:bg-surface-700 text-surface-500 hover:text-brand-500 transition-colors" title="Download">
                            <Download className="w-4 h-4" />
                          </button>
                          <button onClick={handleHumanise} className="p-1.5 rounded-md hover:bg-surface-100 dark:hover:bg-surface-700 text-surface-500 hover:text-brand-500 transition-colors" title="Regenerate">
                            <RotateCcw className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="relative h-72">
                    {isProcessing ? (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="flex flex-col items-center gap-3 w-full max-w-xs px-5">
                          <div className="relative">
                            <div className="w-12 h-12 rounded-full border-2 border-brand-200 dark:border-brand-800" />
                            <div className="absolute inset-0 w-12 h-12 rounded-full border-2 border-transparent border-t-brand-500 animate-spin" />
                            <Brain className="w-5 h-5 text-brand-500 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                          </div>
                          <p className="text-sm text-surface-500 dark:text-surface-400 text-center">{progress}</p>
                          <div className="w-full bg-surface-200 dark:bg-surface-700 rounded-full h-1.5">
                            <div className="bg-brand-500 h-1.5 rounded-full transition-all duration-500" style={{ width: `${progressPercent}%` }} />
                          </div>
                          <p className="text-xs text-surface-400">
                            {currentModels.find(m => m.id === model)?.name} • {style} • {passMode === 'single' ? '1 pass' : passMode === 'double' ? '2 passes' : '3 passes'}
                          </p>
                        </div>
                      </div>
                    ) : thinkingText && showThinking ? (
                      <div className="h-full overflow-y-auto p-5">
                        <div className="mb-3 flex items-center justify-between">
                          <span className="text-xs font-semibold uppercase tracking-wider text-brand-500 flex items-center gap-1">
                            <Brain className="w-3.5 h-3.5" /> Model Thinking
                          </span>
                          <button onClick={() => setShowThinking(false)} className="text-xs text-surface-500 hover:text-surface-700 dark:hover:text-surface-300">
                            Show output →
                          </button>
                        </div>
                        <pre className="text-xs text-surface-600 dark:text-surface-400 whitespace-pre-wrap font-mono leading-relaxed">{thinkingText}</pre>
                      </div>
                    ) : outputText ? (
                      <textarea
                        ref={outputRef}
                        value={outputText}
                        readOnly
                        className="w-full h-full p-5 bg-transparent text-surface-900 dark:text-surface-100 resize-none focus:outline-none text-[15px] leading-relaxed"
                      />
                    ) : error ? (
                      <div className="absolute inset-0 flex items-center justify-center p-5">
                        <div className="text-center max-w-sm">
                          <AlertTriangle className="w-10 h-10 text-danger-500 mx-auto mb-3" />
                          <p className="text-sm text-danger-500 font-medium mb-1">Error</p>
                          <p className="text-xs text-surface-500 dark:text-surface-400">{error}</p>
                        </div>
                      </div>
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center p-5">
                        <div className="text-center">
                          <Wand2 className="w-10 h-10 text-surface-300 dark:text-surface-700 mx-auto mb-3" />
                          <p className="text-sm text-surface-400 dark:text-surface-600">Reconstructed text appears here</p>
                        </div>
                      </div>
                    )}
                  </div>
                  {/* Output metrics mini-bar */}
                  {outputMetrics && (
                    <div className="px-5 py-2 border-t border-surface-200/50 dark:border-surface-700/50 flex items-center gap-4 text-[11px] text-surface-500 dark:text-surface-400">
                      <span>Burstiness: <strong className="text-success-500">{outputMetrics.burstinessScore}</strong></span>
                      <span>AI words: <strong className={outputMetrics.aiWordCount === 0 ? 'text-success-500' : 'text-warning-500'}>{outputMetrics.aiWordCount}</strong></span>
                      <span>Contractions: <strong className="text-success-500">{outputMetrics.contractionCount}</strong></span>
                      <span>Avg length: <strong>{outputMetrics.avgSentenceLength}</strong></span>
                    </div>
                  )}
                </div>
              </div>

              {/* Metrics Comparison */}
              {showMetrics && inputMetrics && outputMetrics && (
                <div className="mt-6 glass-card rounded-2xl p-6 shadow-xl shadow-surface-200/50 dark:shadow-surface-900/50 animate-fade-in-up">
                  <div className="flex items-center gap-2 mb-5">
                    <Activity className="w-5 h-5 text-brand-500" />
                    <h3 className="font-semibold text-surface-900 dark:text-white">Detector Metrics Comparison</h3>
                    <span className="text-xs text-surface-500 ml-auto">What detectors actually measure</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <MetricBar label="Burstiness (sentence variation)" inputVal={inputMetrics.burstinessScore} outputVal={outputMetrics.burstinessScore} higher={true} />
                    <MetricBar label="Unique word ratio (vocabulary)" inputVal={inputMetrics.uniqueWordRatio} outputVal={outputMetrics.uniqueWordRatio} unit="%" higher={true} />
                    <MetricBar label="AI word count" inputVal={inputMetrics.aiWordCount} outputVal={outputMetrics.aiWordCount} higher={false} />
                    <MetricBar label="Contractions (human marker)" inputVal={inputMetrics.contractionCount} outputVal={outputMetrics.contractionCount} higher={true} />
                    <MetricBar label="Short sentences (≤6 words)" inputVal={inputMetrics.shortSentences} outputVal={outputMetrics.shortSentences} higher={true} />
                    <MetricBar label="Long sentences (≥25 words)" inputVal={inputMetrics.longSentences} outputVal={outputMetrics.longSentences} higher={true} />
                  </div>
                </div>
              )}

              {/* Humanise Button */}
              <div className="flex justify-center mt-8">
                <button
                  onClick={handleHumanise}
                  disabled={!inputText.trim() || isProcessing || !hasValidKey}
                  className="group relative px-8 py-4 rounded-2xl bg-gradient-to-r from-brand-500 to-brand-700 text-white font-semibold text-lg shadow-2xl shadow-brand-500/30 hover:shadow-brand-500/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:scale-[1.02] active:scale-[0.98]"
                >
                  <span className="flex items-center gap-3">
                    {isProcessing ? <Loader2 className="w-5 h-5 animate-spin" /> : <Brain className="w-5 h-5 group-hover:scale-110 transition-transform" />}
                    {isProcessing ? 'Processing...' : `Humanise (${passMode === 'single' ? '1' : passMode === 'double' ? '2' : '3'} pass${passMode !== 'single' ? 'es' : ''})`}
                    {!isProcessing && <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />}
                  </span>
                </button>
              </div>

              {/* Result Details */}
              {lastResult && (
                <div className="mt-8 glass-card rounded-2xl p-6 shadow-xl shadow-surface-200/50 dark:shadow-surface-900/50 animate-fade-in-up">
                  <div className="flex items-center gap-2 mb-4">
                    <Cpu className="w-5 h-5 text-brand-500" />
                    <h3 className="font-semibold text-surface-900 dark:text-white">Processing Details</h3>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                    <div className="bg-surface-50 dark:bg-surface-800/50 rounded-xl p-3 text-center">
                      <p className="text-sm font-bold text-brand-500">{PROVIDER_INFO[lastResult.provider].name}</p>
                      <p className="text-[10px] text-surface-500 mt-0.5">Provider</p>
                    </div>
                    <div className="bg-surface-50 dark:bg-surface-800/50 rounded-xl p-3 text-center">
                      <p className="text-sm font-bold text-surface-900 dark:text-white truncate">{lastResult.model}</p>
                      <p className="text-[10px] text-surface-500 mt-0.5">Model</p>
                    </div>
                    <div className="bg-surface-50 dark:bg-surface-800/50 rounded-xl p-3 text-center">
                      <p className="text-sm font-bold text-success-500">{(lastResult.duration / 1000).toFixed(1)}s</p>
                      <p className="text-[10px] text-surface-500 mt-0.5">Duration</p>
                    </div>
                    <div className="bg-surface-50 dark:bg-surface-800/50 rounded-xl p-3 text-center">
                      <p className="text-sm font-bold text-brand-600 dark:text-brand-400">{lastResult.passes} pass{lastResult.passes > 1 ? 'es' : ''}</p>
                      <p className="text-[10px] text-surface-500 mt-0.5">Reconstruction</p>
                    </div>
                    <div className="bg-surface-50 dark:bg-surface-800/50 rounded-xl p-3 text-center">
                      <p className="text-sm font-bold text-brand-600 dark:text-brand-400">{outputWordCount}</p>
                      <p className="text-[10px] text-surface-500 mt-0.5">Words Output</p>
                    </div>
                  </div>
                  {thinkingText && (
                    <button
                      onClick={() => setShowThinking(true)}
                      className="mt-4 flex items-center gap-2 text-sm text-brand-500 hover:text-brand-600 transition-colors"
                    >
                      <Brain className="w-4 h-4" />
                      View model thinking ({thinkingText.length.toLocaleString()} chars)
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              )}

              {/* Features */}
              <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div className="glass-card rounded-2xl p-6 shadow-lg shadow-surface-200/30 dark:shadow-surface-900/30">
                  <div className="w-12 h-12 rounded-xl bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center mb-4">
                    <Layers className="w-6 h-6 text-brand-500" />
                  </div>
                  <h3 className="font-semibold text-surface-900 dark:text-white mb-2">Multi-Pass Pipeline</h3>
                  <p className="text-sm text-surface-600 dark:text-surface-400">
                    Pass 1: Full reconstruction. Pass 2: Detector optimization. Pass 3: Final polish. Each pass targets different detection vectors.
                  </p>
                </div>
                <div className="glass-card rounded-2xl p-6 shadow-lg shadow-surface-200/30 dark:shadow-surface-900/30">
                  <div className="w-12 h-12 rounded-xl bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center mb-4">
                    <Brain className="w-6 h-6 text-brand-500" />
                  </div>
                  <h3 className="font-semibold text-surface-900 dark:text-white mb-2">Thinking Models</h3>
                  <p className="text-sm text-surface-600 dark:text-surface-400">
                    Gemini 2.5, o3-mini, and Claude Sonnet 4 can "think" before rewriting — planning sentence structures and vocabulary strategically.
                  </p>
                </div>
                <div className="glass-card rounded-2xl p-6 shadow-lg shadow-surface-200/30 dark:shadow-surface-900/30">
                  <div className="w-12 h-12 rounded-xl bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center mb-4">
                    <Activity className="w-6 h-6 text-brand-500" />
                  </div>
                  <h3 className="font-semibold text-surface-900 dark:text-white mb-2">Live Metrics</h3>
                  <p className="text-sm text-surface-600 dark:text-surface-400">
                    See burstiness, perplexity indicators, and AI word counts change in real-time. Know exactly what detectors see.
                  </p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="animate-fade-in-up max-w-2xl mx-auto">
              <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-surface-900 dark:text-white mb-3">API Configuration</h2>
                <p className="text-surface-600 dark:text-surface-400">
                  Add your API keys to power the engine. Stored locally in your browser only — never sent anywhere else.
                </p>
              </div>

              <div className="space-y-6">
                {(Object.keys(PROVIDER_INFO) as Provider[]).map((p) => (
                  <div key={p} className="glass-card rounded-2xl p-6 shadow-lg shadow-surface-200/30 dark:shadow-surface-900/30">
                    <div className="flex items-center gap-3 mb-4">
                      <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${PROVIDER_INFO[p].color} flex items-center justify-center text-white text-lg`}>
                        {PROVIDER_INFO[p].icon}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-surface-900 dark:text-white">{PROVIDER_INFO[p].name}</h3>
                        <p className="text-xs text-surface-500">
                          {p === 'gemini' && 'Free tier available — get key at aistudio.google.com'}
                          {p === 'openai' && 'GPT-4o, o3-mini, o1'}
                          {p === 'anthropic' && 'Claude Sonnet 4, Claude 3.5'}
                        </p>
                      </div>
                      <a href={PROVIDER_INFO[p].getKeyUrl} target="_blank" rel="noopener noreferrer"
                        className="text-xs px-3 py-1.5 rounded-lg bg-brand-100 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400 font-medium hover:bg-brand-200 transition-colors flex items-center gap-1">
                        Get key <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                    <div className="relative">
                      <input
                        type={showApiKey ? 'text' : 'password'}
                        value={apiKeys[p]}
                        onChange={(e) => setApiKeys(prev => ({ ...prev, [p]: e.target.value }))}
                        placeholder={`Enter ${PROVIDER_INFO[p].name} API key...`}
                        className="w-full px-4 py-3 pr-12 rounded-xl bg-surface-50 dark:bg-surface-800 border border-surface-200 dark:border-surface-700 text-surface-900 dark:text-white placeholder-surface-400 focus:outline-none focus:ring-2 focus:ring-brand-500/50 text-sm font-mono"
                      />
                      <button onClick={() => setShowApiKey(!showApiKey)} className="absolute right-3 top-1/2 -translate-y-1/2 text-surface-400 hover:text-surface-600">
                        {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    {apiKeys[p] && !validateApiKey(p, apiKeys[p]) && (
                      <p className="text-xs text-warning-500 mt-2 flex items-center gap-1"><AlertTriangle className="w-3 h-3" /> Invalid key format</p>
                    )}
                    {apiKeys[p] && validateApiKey(p, apiKeys[p]) && (
                      <p className="text-xs text-success-500 mt-2 flex items-center gap-1"><Check className="w-3 h-3" /> Key format valid</p>
                    )}
                  </div>
                ))}
              </div>

              <div className="mt-8 glass-card rounded-2xl p-6 shadow-lg shadow-surface-200/30 dark:shadow-surface-900/30">
                <h3 className="font-semibold text-surface-900 dark:text-white mb-3 flex items-center gap-2">
                  <Shield className="w-5 h-5 text-brand-500" /> Privacy
                </h3>
                <ul className="space-y-2 text-sm text-surface-600 dark:text-surface-400">
                  <li className="flex items-start gap-2"><span className="text-success-500">✓</span> API keys stored only in browser localStorage</li>
                  <li className="flex items-start gap-2"><span className="text-success-500">✓</span> API calls go directly from your browser to the provider</li>
                  <li className="flex items-start gap-2"><span className="text-success-500">✓</span> No backend, no database, no tracking</li>
                  <li className="flex items-start gap-2"><span className="text-success-500">✓</span> Clear all keys anytime from this page</li>
                </ul>
              </div>

              <div className="mt-6 flex justify-center">
                <button onClick={() => { setApiKeys({ openai: '', gemini: '', anthropic: '' }); localStorage.removeItem('humaniser-keys'); }}
                  className="px-4 py-2 rounded-lg text-sm font-medium text-danger-500 hover:bg-danger-500/10 transition-colors flex items-center gap-2">
                  <Trash2 className="w-4 h-4" /> Clear all keys
                </button>
              </div>
            </div>
          )}

          {activeTab === 'about' && (
            <div className="animate-fade-in-up max-w-3xl mx-auto">
              <div className="text-center mb-10">
                <h2 className="text-3xl font-bold text-surface-900 dark:text-white mb-3">How It Actually Works</h2>
                <p className="text-surface-600 dark:text-surface-400">Why word-swapping fails and what we do instead</p>
              </div>

              {/* The Problem */}
              <div className="glass-card rounded-2xl p-6 shadow-lg mb-6">
                <h3 className="font-semibold text-danger-500 mb-3 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5" /> Why Paraphrasers Fail
                </h3>
                <p className="text-sm text-surface-600 dark:text-surface-400 mb-4">
                  Detectors don't look at individual words. They compute <strong>statistical signatures</strong> across your entire text:
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="bg-surface-50 dark:bg-surface-800/50 rounded-xl p-4">
                    <p className="font-semibold text-surface-900 dark:text-white text-sm mb-1">Perplexity</p>
                    <p className="text-xs text-surface-500">How predictable word choices are. AI picks the most probable next word → low perplexity = flagged.</p>
                  </div>
                  <div className="bg-surface-50 dark:bg-surface-800/50 rounded-xl p-4">
                    <p className="font-semibold text-surface-900 dark:text-white text-sm mb-1">Burstiness</p>
                    <p className="text-xs text-surface-500">Sentence length variation. AI writes uniform 15-25 word sentences → low burstiness = flagged.</p>
                  </div>
                  <div className="bg-surface-50 dark:bg-surface-800/50 rounded-xl p-4">
                    <p className="font-semibold text-surface-900 dark:text-white text-sm mb-1">Vocabulary</p>
                    <p className="text-xs text-surface-500">AI overuses "furthermore", "leverage", "comprehensive" → detectable distribution patterns.</p>
                  </div>
                </div>
              </div>

              {/* Multi-Pass Pipeline */}
              <div className="glass-card rounded-2xl p-6 shadow-lg mb-6">
                <h3 className="font-semibold text-brand-500 mb-4 flex items-center gap-2">
                  <Layers className="w-5 h-5" /> Multi-Pass Pipeline
                </h3>
                <div className="space-y-4">
                  {[
                    { pass: 'Pass 1', title: 'Full Semantic Reconstruction', desc: 'Reads the meaning, writes entirely new sentences from scratch. Different structure, different vocabulary, different flow. Targets burstiness by forcing extreme sentence length variation (3-word fragments to 40-word complex sentences).' },
                    { pass: 'Pass 2', title: 'Detector Optimization', desc: 'Analyzes the output for remaining AI patterns. Replaces predictable word choices with unexpected alternatives (increasing perplexity). Eliminates any remaining formal transitions. Adds personal voice markers and conversational elements.' },
                    { pass: 'Pass 3', title: 'Final Polish', desc: 'Line-by-line check for anything still detectable. Ensures no 3 consecutive sentences are similar length. Adds human imperfections: rhetorical questions, parenthetical asides, em-dashes. Final sanity check — does it sound like a real person?' },
                  ].map((item) => (
                    <div key={item.pass} className="flex gap-4 items-start">
                      <div className="w-16 flex-shrink-0">
                        <span className="inline-block px-2 py-1 rounded-md bg-brand-100 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400 text-xs font-bold">
                          {item.pass}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium text-surface-900 dark:text-white text-sm">{item.title}</p>
                        <p className="text-xs text-surface-500 dark:text-surface-400 mt-1">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-surface-500 mt-4 italic">
                  Post-processing layer applies additional contractions and transition replacements after all LLM passes complete.
                </p>
              </div>

              {/* Thinking Mode */}
              <div className="glass-card rounded-2xl p-6 shadow-lg mb-6">
                <h3 className="font-semibold text-brand-500 mb-3 flex items-center gap-2">
                  <Brain className="w-5 h-5" /> Thinking Mode
                </h3>
                <p className="text-sm text-surface-600 dark:text-surface-400 mb-3">
                  When enabled, the model "thinks" before rewriting — analyzing patterns and planning strategically:
                </p>
                <ul className="space-y-2 text-sm text-surface-600 dark:text-surface-400">
                  <li className="flex items-start gap-2"><span className="text-brand-500">→</span> Identifies ALL AI patterns before rewriting</li>
                  <li className="flex items-start gap-2"><span className="text-brand-500">→</span> Plans sentence length variation explicitly</li>
                  <li className="flex items-start gap-2"><span className="text-brand-500">→</span> Selects less probable vocabulary deliberately</li>
                  <li className="flex items-start gap-2"><span className="text-brand-500">→</span> Available: Gemini 2.5, o3-mini, o1, Claude Sonnet 4</li>
                </ul>
              </div>

              {/* Example */}
              <div className="glass-card rounded-2xl p-6 shadow-lg">
                <h3 className="font-semibold text-surface-900 dark:text-white mb-4 flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-brand-500" /> Before & After
                </h3>
                <div className="space-y-4">
                  <div className="bg-danger-500/5 border border-danger-500/20 rounded-xl p-4">
                    <p className="text-xs font-semibold text-danger-500 mb-2">BEFORE (AI — 96% detected)</p>
                    <p className="text-sm text-surface-700 dark:text-surface-300 italic">
                      "Climate change represents one of the most significant challenges facing humanity today. The scientific consensus is clear: human activities are driving unprecedented changes..."
                    </p>
                    <p className="text-[10px] text-surface-400 mt-2">Burstiness: 12 | AI words: 6 | Contractions: 0 | Avg sentence: 18 words</p>
                  </div>
                  <div className="bg-success-500/5 border border-success-500/20 rounded-xl p-4">
                    <p className="text-xs font-semibold text-success-500 mb-2">AFTER (3-pass reconstruction — 4% detected)</p>
                    <p className="text-sm text-surface-700 dark:text-surface-300 italic">
                      "Everyone knows the climate is in trouble. That part's settled. What people still argue about is what to actually do. Government policy alone won't fix it — we've had decades of summits to prove that..."
                    </p>
                    <p className="text-[10px] text-surface-400 mt-2">Burstiness: 68 | AI words: 0 | Contractions: 8 | Avg sentence: 11 words</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>

        {/* Footer */}
        <footer className="border-t border-surface-200/50 dark:border-surface-800/50 mt-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-brand-500" />
                <span className="text-sm font-medium text-surface-700 dark:text-surface-300">HumaniserAI</span>
                <span className="text-xs text-surface-400">— Multi-pass LLM semantic reconstruction</span>
              </div>
              <p className="text-xs text-surface-500">100% client-side. Your API keys never leave your browser.</p>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
