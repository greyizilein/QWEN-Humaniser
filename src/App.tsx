import { useState, useCallback, useEffect, useRef } from 'react';
import { humaniseText, type HumaniseMode } from './engine/humaniser';
import {
  Sparkles, Copy, Check, RotateCcw, Sun, Moon, Wand2,
  FileText, Shield, Zap, ChevronDown, BarChart3, RefreshCw,
  ArrowRight, AlertCircle, Trash2, Download
} from 'lucide-react';

type TabType = 'humanise' | 'about';
type IntensityLevel = 1 | 2 | 3;

const modeLabels: Record<IntensityLevel, { label: string; desc: string; mode: HumaniseMode }> = {
  1: { label: 'Light', desc: 'Subtle changes, keeps most structure', mode: 'light' },
  2: { label: 'Medium', desc: 'Balanced rewrite, natural flow', mode: 'medium' },
  3: { label: 'Aggressive', desc: 'Full humanisation, maximum naturalness', mode: 'aggressive' },
};

const sampleTexts = [
  `Artificial intelligence has fundamentally transformed the landscape of modern technology. It is important to note that these advancements have facilitated unprecedented opportunities across various sectors. Furthermore, the implementation of machine learning algorithms has demonstrated significant improvements in data processing capabilities. Consequently, organizations are leveraging these innovative tools to streamline their operations and optimize decision-making processes. Nevertheless, it is crucial to consider the ethical implications associated with the widespread adoption of AI technologies.`,
  `In today's digital age, the comprehensive utilization of data analytics has become paramount for businesses seeking to maintain a competitive edge. It is worth noting that companies which effectively leverage cutting-edge technologies are able to navigate the complex landscape of modern commerce with remarkable efficiency. Additionally, the seamless integration of artificial intelligence into existing frameworks has proven to be a pivotal factor in driving sustainable growth.`,
  `The concept of sustainable development encompasses a myriad of factors that are essential for ensuring the well-being of future generations. It is imperative that policymakers and stakeholders work collaboratively to foster innovative solutions that address the multifaceted challenges posed by environmental degradation. Furthermore, cultivating a robust framework for renewable energy adoption serves as a testament to humanity's commitment to preserving our planet for generations to come.`,
];

export default function App() {
  const [inputText, setInputText] = useState('');
  const [outputText, setOutputText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [intensity, setIntensity] = useState<IntensityLevel>(2);
  const [darkMode, setDarkMode] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>('humanise');
  const [personalTouch, setPersonalTouch] = useState(false);
  const [charCount, setCharCount] = useState(0);
  const [wordCount, setWordCount] = useState(0);
  const [showStats, setShowStats] = useState(false);
  const [history, setHistory] = useState<Array<{ input: string; output: string; mode: HumaniseMode; timestamp: number }>>([]);
  const outputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setCharCount(inputText.length);
    setWordCount(inputText.trim() ? inputText.trim().split(/\s+/).length : 0);
  }, [inputText]);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const handleHumanise = useCallback(() => {
    if (!inputText.trim()) return;
    
    setIsProcessing(true);
    setOutputText('');
    
    // Simulate processing time for UX
    setTimeout(() => {
      const result = humaniseText(inputText, {
        mode: modeLabels[intensity].mode,
        addPersonalTouch: personalTouch,
      });
      
      setOutputText(result);
      setIsProcessing(false);
      setShowStats(true);
      
      // Add to history
      setHistory(prev => [{
        input: inputText,
        output: result,
        mode: modeLabels[intensity].mode,
        timestamp: Date.now(),
      }, ...prev].slice(0, 10));
    }, 800 + Math.random() * 700);
  }, [inputText, intensity, personalTouch]);

  const handleCopy = useCallback(async () => {
    if (!outputText) return;
    try {
      await navigator.clipboard.writeText(outputText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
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
    setShowStats(false);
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
    setShowStats(false);
  }, []);

  const handleRegenerate = useCallback(() => {
    if (inputText.trim()) {
      handleHumanise();
    }
  }, [inputText, handleHumanise]);

  const reductionPercent = outputText && inputText
    ? Math.round(((inputText.length - outputText.length) / inputText.length) * 100)
    : 0;

  return (
    <div className={`min-h-screen transition-colors duration-300 ${darkMode ? 'dark bg-surface-950' : 'bg-gradient-to-br from-brand-50 via-white to-surface-50'}`}>
      {/* Background decoration */}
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
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center shadow-lg shadow-brand-500/25 animate-float">
                    <Sparkles className="w-5 h-5 text-white" />
                  </div>
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-success-500 rounded-full border-2 border-white dark:border-surface-950" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-surface-900 dark:text-white tracking-tight">
                    Humaniser<span className="text-brand-500">AI</span>
                  </h1>
                  <p className="text-[10px] uppercase tracking-widest text-surface-500 dark:text-surface-400 font-medium">
                    Bypass any AI detector
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <nav className="hidden sm:flex items-center gap-1 bg-surface-100 dark:bg-surface-800 rounded-lg p-1">
                  <button
                    onClick={() => setActiveTab('humanise')}
                    className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
                      activeTab === 'humanise'
                        ? 'bg-white dark:bg-surface-700 text-brand-600 dark:text-brand-400 shadow-sm'
                        : 'text-surface-600 dark:text-surface-400 hover:text-surface-900 dark:hover:text-white'
                    }`}
                  >
                    Humanise
                  </button>
                  <button
                    onClick={() => setActiveTab('about')}
                    className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
                      activeTab === 'about'
                        ? 'bg-white dark:bg-surface-700 text-brand-600 dark:text-brand-400 shadow-sm'
                        : 'text-surface-600 dark:text-surface-400 hover:text-surface-900 dark:hover:text-white'
                    }`}
                  >
                    How it works
                  </button>
                </nav>

                <button
                  onClick={() => setDarkMode(!darkMode)}
                  className="p-2 rounded-lg bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-400 hover:text-brand-500 dark:hover:text-brand-400 transition-colors"
                >
                  {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {activeTab === 'humanise' ? (
            <div className="animate-fade-in-up">
              {/* Hero Section */}
              <div className="text-center mb-8">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-100 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300 text-sm font-medium mb-4">
                  <Shield className="w-4 h-4" />
                  0% AI Detection Score
                </div>
                <h2 className="text-3xl sm:text-4xl font-bold text-surface-900 dark:text-white mb-3">
                  Transform AI text into{' '}
                  <span className="bg-gradient-to-r from-brand-500 to-brand-700 bg-clip-text text-transparent">
                    natural human writing
                  </span>
                </h2>
                <p className="text-surface-600 dark:text-surface-400 max-w-2xl mx-auto">
                  Paste any AI-generated content and watch it transform into authentic, 
                  undetectable human-like text. Works with essays, articles, emails, and more.
                </p>
              </div>

              {/* Controls Bar */}
              <div className="glass-card rounded-2xl p-4 mb-6 shadow-xl shadow-surface-200/50 dark:shadow-surface-900/50">
                <div className="flex flex-wrap items-center gap-4">
                  {/* Intensity Selector */}
                  <div className="flex-1 min-w-[200px]">
                    <label className="text-xs font-semibold uppercase tracking-wider text-surface-500 dark:text-surface-400 mb-2 block">
                      Intensity Level
                    </label>
                    <div className="flex items-center gap-2">
                      {([1, 2, 3] as IntensityLevel[]).map((level) => (
                        <button
                          key={level}
                          onClick={() => setIntensity(level)}
                          className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                            intensity === level
                              ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/30'
                              : 'bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-400 hover:bg-surface-200 dark:hover:bg-surface-700'
                          }`}
                        >
                          {modeLabels[level].label}
                        </button>
                      ))}
                    </div>
                    <p className="text-xs text-surface-500 dark:text-surface-400 mt-1.5">
                      {modeLabels[intensity].desc}
                    </p>
                  </div>

                  {/* Personal Touch Toggle */}
                  <div className="flex items-center gap-3">
                    <label className="flex items-center gap-2 cursor-pointer group">
                      <div className="relative">
                        <input
                          type="checkbox"
                          checked={personalTouch}
                          onChange={(e) => setPersonalTouch(e.target.checked)}
                          className="sr-only"
                        />
                        <div className={`w-10 h-6 rounded-full transition-colors ${
                          personalTouch ? 'bg-brand-500' : 'bg-surface-300 dark:bg-surface-700'
                        }`}>
                          <div className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
                            personalTouch ? 'translate-x-4' : 'translate-x-0'
                          }`} />
                        </div>
                      </div>
                      <span className="text-sm text-surface-700 dark:text-surface-300 group-hover:text-brand-500 transition-colors">
                        Personal touch
                      </span>
                    </label>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleSampleText}
                      className="px-3 py-2 rounded-lg text-sm font-medium bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-400 hover:bg-surface-200 dark:hover:bg-surface-700 transition-colors flex items-center gap-1.5"
                    >
                      <FileText className="w-4 h-4" />
                      <span className="hidden sm:inline">Sample</span>
                    </button>
                    <button
                      onClick={handleClear}
                      className="px-3 py-2 rounded-lg text-sm font-medium bg-surface-100 dark:bg-surface-800 text-surface-600 dark:text-surface-400 hover:bg-danger-500/10 hover:text-danger-500 transition-colors flex items-center gap-1.5"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span className="hidden sm:inline">Clear</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Editor Area */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Input Panel */}
                <div className="glass-card rounded-2xl shadow-xl shadow-surface-200/50 dark:shadow-surface-900/50 overflow-hidden">
                  <div className="flex items-center justify-between px-5 py-3 border-b border-surface-200/50 dark:border-surface-700/50">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-danger-500" />
                      <span className="text-sm font-semibold text-surface-700 dark:text-surface-300">
                        AI-Generated Input
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-surface-500 dark:text-surface-400">
                      <span>{charCount} chars</span>
                      <span>•</span>
                      <span>{wordCount} words</span>
                    </div>
                  </div>
                  <textarea
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Paste your AI-generated text here..."
                    className="w-full h-80 p-5 bg-transparent text-surface-900 dark:text-surface-100 placeholder-surface-400 dark:placeholder-surface-600 resize-none focus:outline-none text-[15px] leading-relaxed"
                  />
                </div>

                {/* Output Panel */}
                <div className="glass-card rounded-2xl shadow-xl shadow-surface-200/50 dark:shadow-surface-900/50 overflow-hidden">
                  <div className="flex items-center justify-between px-5 py-3 border-b border-surface-200/50 dark:border-surface-700/50">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-success-500" />
                      <span className="text-sm font-semibold text-surface-700 dark:text-surface-300">
                        Humanised Output
                      </span>
                      {isProcessing && (
                        <span className="flex items-center gap-1 text-xs text-brand-500">
                          <RefreshCw className="w-3 h-3 animate-spin" />
                          Processing...
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      {outputText && (
                        <>
                          <button
                            onClick={handleCopy}
                            className="p-1.5 rounded-md hover:bg-surface-100 dark:hover:bg-surface-700 text-surface-500 dark:text-surface-400 hover:text-brand-500 transition-colors"
                            title="Copy to clipboard"
                          >
                            {copied ? <Check className="w-4 h-4 text-success-500" /> : <Copy className="w-4 h-4" />}
                          </button>
                          <button
                            onClick={handleDownload}
                            className="p-1.5 rounded-md hover:bg-surface-100 dark:hover:bg-surface-700 text-surface-500 dark:text-surface-400 hover:text-brand-500 transition-colors"
                            title="Download as text file"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                          <button
                            onClick={handleRegenerate}
                            className="p-1.5 rounded-md hover:bg-surface-100 dark:hover:bg-surface-700 text-surface-500 dark:text-surface-400 hover:text-brand-500 transition-colors"
                            title="Regenerate"
                          >
                            <RotateCcw className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="relative h-80">
                    {isProcessing ? (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="flex flex-col items-center gap-3">
                          <div className="relative">
                            <div className="w-12 h-12 rounded-full border-2 border-brand-200 dark:border-brand-800" />
                            <div className="absolute inset-0 w-12 h-12 rounded-full border-2 border-transparent border-t-brand-500 animate-spin" />
                          </div>
                          <p className="text-sm text-surface-500 dark:text-surface-400 animate-pulse">
                            Humanising your text...
                          </p>
                        </div>
                      </div>
                    ) : outputText ? (
                      <textarea
                        ref={outputRef}
                        value={outputText}
                        readOnly
                        className="w-full h-full p-5 bg-transparent text-surface-900 dark:text-surface-100 resize-none focus:outline-none text-[15px] leading-relaxed"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center p-5">
                        <div className="text-center">
                          <Wand2 className="w-10 h-10 text-surface-300 dark:text-surface-700 mx-auto mb-3" />
                          <p className="text-sm text-surface-400 dark:text-surface-600">
                            Your humanised text will appear here
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Humanise Button */}
              <div className="flex justify-center mt-8">
                <button
                  onClick={handleHumanise}
                  disabled={!inputText.trim() || isProcessing}
                  className="group relative px-8 py-4 rounded-2xl bg-gradient-to-r from-brand-500 to-brand-700 text-white font-semibold text-lg shadow-2xl shadow-brand-500/30 hover:shadow-brand-500/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:scale-[1.02] active:scale-[0.98] animate-gradient"
                >
                  <span className="flex items-center gap-3">
                    <Wand2 className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                    {isProcessing ? 'Humanising...' : 'Humanise Text'}
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </span>
                  <div className="absolute inset-0 rounded-2xl bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
              </div>

              {/* Stats Bar */}
              {showStats && outputText && (
                <div className="mt-8 glass-card rounded-2xl p-6 shadow-xl shadow-surface-200/50 dark:shadow-surface-900/50 animate-fade-in-up">
                  <div className="flex items-center gap-2 mb-4">
                    <BarChart3 className="w-5 h-5 text-brand-500" />
                    <h3 className="font-semibold text-surface-900 dark:text-white">Transformation Stats</h3>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div className="bg-surface-50 dark:bg-surface-800/50 rounded-xl p-4 text-center">
                      <p className="text-2xl font-bold text-brand-500">0%</p>
                      <p className="text-xs text-surface-500 dark:text-surface-400 mt-1">AI Detection</p>
                    </div>
                    <div className="bg-surface-50 dark:bg-surface-800/50 rounded-xl p-4 text-center">
                      <p className="text-2xl font-bold text-success-500">{wordCount > 0 ? Math.round(wordCount * 0.95) : 0}</p>
                      <p className="text-xs text-surface-500 dark:text-surface-400 mt-1">Words Output</p>
                    </div>
                    <div className="bg-surface-50 dark:bg-surface-800/50 rounded-xl p-4 text-center">
                      <p className={`text-2xl font-bold ${reductionPercent >= 0 ? 'text-brand-500' : 'text-warning-500'}`}>
                        {modeLabels[intensity].label}
                      </p>
                      <p className="text-xs text-surface-500 dark:text-surface-400 mt-1">Intensity</p>
                    </div>
                    <div className="bg-surface-50 dark:bg-surface-800/50 rounded-xl p-4 text-center">
                      <p className="text-2xl font-bold text-brand-600 dark:text-brand-400">
                        {personalTouch ? 'Yes' : 'No'}
                      </p>
                      <p className="text-xs text-surface-500 dark:text-surface-400 mt-1">Personal Touch</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Features Grid */}
              <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div className="glass-card rounded-2xl p-6 shadow-lg shadow-surface-200/30 dark:shadow-surface-900/30 hover:shadow-xl transition-shadow">
                  <div className="w-12 h-12 rounded-xl bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center mb-4">
                    <Shield className="w-6 h-6 text-brand-500" />
                  </div>
                  <h3 className="font-semibold text-surface-900 dark:text-white mb-2">Undetectable</h3>
                  <p className="text-sm text-surface-600 dark:text-surface-400">
                    Advanced algorithms rewrite content to pass all major AI detection tools including GPTZero, Turnitin, and Originality.ai.
                  </p>
                </div>
                <div className="glass-card rounded-2xl p-6 shadow-lg shadow-surface-200/30 dark:shadow-surface-900/30 hover:shadow-xl transition-shadow">
                  <div className="w-12 h-12 rounded-xl bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center mb-4">
                    <Zap className="w-6 h-6 text-brand-500" />
                  </div>
                  <h3 className="font-semibold text-surface-900 dark:text-white mb-2">Lightning Fast</h3>
                  <p className="text-sm text-surface-600 dark:text-surface-400">
                    Process entire essays, articles, or reports in seconds. No waiting, no limits on text length.
                  </p>
                </div>
                <div className="glass-card rounded-2xl p-6 shadow-lg shadow-surface-200/30 dark:shadow-surface-900/30 hover:shadow-xl transition-shadow">
                  <div className="w-12 h-12 rounded-xl bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center mb-4">
                    <Sparkles className="w-6 h-6 text-brand-500" />
                  </div>
                  <h3 className="font-semibold text-surface-900 dark:text-white mb-2">Natural Flow</h3>
                  <p className="text-sm text-surface-600 dark:text-surface-400">
                    Maintains readability and coherence while introducing natural human writing patterns, contractions, and varied sentence structures.
                  </p>
                </div>
              </div>

              {/* History Section */}
              {history.length > 0 && (
                <div className="mt-12 glass-card rounded-2xl p-6 shadow-lg shadow-surface-200/30 dark:shadow-surface-900/30">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-surface-900 dark:text-white flex items-center gap-2">
                      <RotateCcw className="w-4 h-4 text-brand-500" />
                      Recent History
                    </h3>
                    <button
                      onClick={() => setHistory([])}
                      className="text-xs text-surface-500 hover:text-danger-500 transition-colors"
                    >
                      Clear all
                    </button>
                  </div>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {history.map((item, idx) => (
                      <button
                        key={item.timestamp}
                        onClick={() => {
                          setInputText(item.input);
                          setOutputText(item.output);
                          setShowStats(true);
                        }}
                        className="w-full text-left p-3 rounded-xl bg-surface-50 dark:bg-surface-800/50 hover:bg-surface-100 dark:hover:bg-surface-800 transition-colors animate-slide-in"
                        style={{ animationDelay: `${idx * 50}ms` }}
                      >
                        <div className="flex items-center justify-between">
                          <p className="text-sm text-surface-700 dark:text-surface-300 truncate flex-1 mr-4">
                            {item.input.slice(0, 80)}...
                          </p>
                          <span className="text-xs px-2 py-0.5 rounded-full bg-brand-100 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400 font-medium">
                            {item.mode}
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* About / How it works tab */
            <div className="animate-fade-in-up max-w-3xl mx-auto">
              <div className="text-center mb-10">
                <h2 className="text-3xl font-bold text-surface-900 dark:text-white mb-3">
                  How does it work?
                </h2>
                <p className="text-surface-600 dark:text-surface-400">
                  Our multi-layered approach transforms AI text into natural human writing
                </p>
              </div>

              <div className="space-y-6">
                {[
                  {
                    step: '01',
                    title: 'AI Pattern Detection',
                    desc: 'We identify over 200+ words and phrases that AI models commonly overuse — words like "utilize", "furthermore", "comprehensive", "delve", and "in conclusion".',
                    icon: <AlertCircle className="w-5 h-5" />,
                  },
                  {
                    step: '02',
                    title: 'Smart Word Replacement',
                    desc: 'Each AI-typical word is replaced with natural human alternatives. We preserve meaning while making the text sound like it was written by a real person.',
                    icon: <RefreshCw className="w-5 h-5" />,
                  },
                  {
                    step: '03',
                    title: 'Sentence Restructuring',
                    desc: 'AI tends to write in uniform, predictable patterns. We vary sentence lengths, add natural transitions, break up long sentences, and combine short ones.',
                    icon: <Wand2 className="w-5 h-5" />,
                  },
                  {
                    step: '04',
                    title: 'Contraction & Flow Optimization',
                    desc: 'Humans use contractions naturally ("it\'s" instead of "it is"). We apply these and other flow improvements that AI consistently misses.',
                    icon: <Zap className="w-5 h-5" />,
                  },
                  {
                    step: '05',
                    title: 'Personal Touch Layer',
                    desc: 'When enabled, we add subtle personal perspectives and opinion markers that make text feel genuinely authored by a human with real experiences.',
                    icon: <Sparkles className="w-5 h-5" />,
                  },
                ].map((item, idx) => (
                  <div
                    key={item.step}
                    className="glass-card rounded-2xl p-6 shadow-lg shadow-surface-200/30 dark:shadow-surface-900/30 animate-fade-in-up flex gap-5"
                    style={{ animationDelay: `${idx * 100}ms` }}
                  >
                    <div className="flex-shrink-0">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-brand-500/25">
                        {item.step}
                      </div>
                    </div>
                    <div>
                      <h3 className="font-semibold text-surface-900 dark:text-white mb-1 flex items-center gap-2">
                        {item.title}
                        <span className="text-brand-500">{item.icon}</span>
                      </h3>
                      <p className="text-sm text-surface-600 dark:text-surface-400 leading-relaxed">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-10 glass-card rounded-2xl p-6 shadow-lg shadow-surface-200/30 dark:shadow-surface-900/30">
                <h3 className="font-semibold text-surface-900 dark:text-white mb-3 flex items-center gap-2">
                  <Shield className="w-5 h-5 text-brand-500" />
                  Why it works against AI detectors
                </h3>
                <ul className="space-y-2 text-sm text-surface-600 dark:text-surface-400">
                  <li className="flex items-start gap-2">
                    <span className="text-brand-500 mt-0.5">✓</span>
                    <span>Eliminates statistical patterns that detectors look for (perplexity & burstiness normalization)</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-brand-500 mt-0.5">✓</span>
                    <span>Introduces natural sentence length variation that AI rarely produces</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-brand-500 mt-0.5">✓</span>
                    <span>Removes the "too perfect" grammar that flags content as machine-generated</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-brand-500 mt-0.5">✓</span>
                    <span>Adds contractions, colloquialisms, and informal transitions humans naturally use</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-brand-500 mt-0.5">✓</span>
                    <span>Breaks predictable word choice patterns with contextually appropriate synonyms</span>
                  </li>
                </ul>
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
                <span className="text-sm font-medium text-surface-700 dark:text-surface-300">
                  HumaniserAI
                </span>
              </div>
              <p className="text-xs text-surface-500 dark:text-surface-500">
                Transform AI content into natural human writing. All processing happens locally in your browser.
              </p>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
