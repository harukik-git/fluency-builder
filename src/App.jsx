import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  BookOpen, Coffee, Briefcase, RefreshCw, Volume2, PlayCircle,
  ArrowRight, TrendingUp, Sparkles, AlertCircle, Square, Loader2,
  Info, X, Search, ExternalLink, Globe, User, HelpCircle,
  ChevronRight, Mic2, MessageSquare
} from 'lucide-react';

// --- Safe Speech Synthesis Hook ---
const useSpeechSynthesis = () => {
  const [supported, setSupported] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [voices, setVoices] = useState([]);

  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      setSupported(true);
      const loadVoices = () => {
        setVoices(window.speechSynthesis.getVoices());
      };
      loadVoices();
      if (window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged = loadVoices;
      }
    }
  }, []);

  const speak = useCallback((text, onStart, onEnd) => {
    if (!supported || !window.speechSynthesis) return;

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 1.0;

    const preferredVoice = voices.find(v => v.name.includes('Google US English'))
      || voices.find(v => v.name.includes('Samantha'))
      || voices.find(v => v.lang === 'en-US');

    if (preferredVoice) utterance.voice = preferredVoice;

    utterance.onstart = () => {
      setSpeaking(true);
      if (onStart) onStart();
    };

    utterance.onend = () => {
      setSpeaking(false);
      if (onEnd) onEnd();
    };

    utterance.onerror = () => {
      setSpeaking(false);
      if (onEnd) onEnd();
    };

    window.speechSynthesis.speak(utterance);
  }, [supported, voices]);

  const cancel = useCallback(() => {
    if (supported && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
    }
  }, [supported]);

  return { supported, speaking, speak, cancel };
};

// --- Avatar Assets ---
const AVATARS = {
  male: [
    "https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400&h=400&fit=crop&crop=faces",
    "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&h=400&fit=crop&crop=faces",
    "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop&crop=faces",
    "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&h=400&fit=crop&crop=faces",
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop&crop=faces"
  ],
  female: [
    "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&h=400&fit=crop&crop=faces",
    "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=400&fit=crop&crop=faces",
    "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&h=400&fit=crop&crop=faces",
    "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=400&fit=crop&crop=faces",
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&h=400&fit=crop&crop=faces"
  ]
};

const getRandomAvatar = (gender) => {
  const list = AVATARS[gender] || [...AVATARS.male, ...AVATARS.female];
  return list[Math.floor(Math.random() * list.length)];
};

// --- Theme Constants ---
const TOPIC_THEMES = {
  business: [
    "White Paper Production Strategy", "Webinar Planning for AI Integration", "Event Logistics & ROI",
    "Brand Campaign for Tech Startups", "CxO Engagement Strategies",
    "ABM Pipeline Analysis", "Lead Nurturing for SaaS Products"
  ],
  daily: [
    "Weekend Plans & Relaxing", "Recommending Movies or TV Shows", "Cooking & Favorite Recipes",
    "Coffee Shop Chat", "Shopping for Gadgets", "Exercise & Health Routine",
    "Planning a Short Trip", "Learning a New Hobby"
  ]
};

// --- Skeleton Components ---
const SkeletonChat = () => (
  <div className="space-y-6">
    {[1, 2, 3].map((i) => (
      <div key={i} className={`flex items-start gap-4 ${i % 2 === 0 ? 'flex-row-reverse' : ''}`}>
        <div className="w-12 h-12 rounded-full skeleton flex-shrink-0" />
        <div className="flex-1 max-w-[70%]">
          <div className={`h-4 w-20 skeleton mb-2 ${i % 2 === 0 ? 'ml-auto' : ''}`} />
          <div className="h-20 w-full skeleton opacity-50" />
        </div>
      </div>
    ))}
  </div>
);

// --- Interactive Word Component ---
const InteractiveWord = ({ text, data, onSpeak, onLookup }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [definition, setDefinition] = useState(null);
  const [loadingDef, setLoadingDef] = useState(false);
  const tooltipRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (tooltipRef.current && !tooltipRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const cleanText = text.replace(/[.,/#!$%^&*;:{}=\-_`~()]/g, "");

  const handleSpeak = (e) => {
    e.stopPropagation();
    onSpeak(cleanText);
  };

  const handleLookup = async (e) => {
    e.stopPropagation();
    const nextState = !isOpen;
    setIsOpen(nextState);
    if (nextState && !data && !definition && onLookup && cleanText.trim().length > 1) {
      setLoadingDef(true);
      const result = await onLookup(cleanText);
      setDefinition(result);
      setLoadingDef(false);
    }
  };

  return (
    <span
      ref={tooltipRef}
      className={`relative inline-block mx-0.5 cursor-pointer rounded-sm transition-all duration-200 ${data ? 'text-blue-600 font-bold border-b-2 border-blue-400/30' : 'text-slate-700 hover:bg-black/5'
        }`}
      onClick={handleLookup}
    >
      {text}
      {isOpen && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 glass-dark text-white rounded-xl p-3 z-50 shadow-2xl animate-slide-up">
          <div className="flex items-center justify-between mb-2">
            <span className="font-bold text-sm block">{cleanText}</span>
            <button onClick={handleSpeak} className="p-1 hover:bg-white/10 rounded-full transition-colors">
              <Volume2 size={14} className="text-blue-400" />
            </button>
          </div>
          {data ? (
            <div className="text-xs space-y-1">
              <span className="text-[10px] uppercase tracking-widest text-blue-400 font-bold">{data.type}</span>
              <p className="leading-relaxed opacity-90">{data.meaning}</p>
            </div>
          ) : (
            <div className="text-xs">
              {loadingDef ? (
                <div className="flex items-center gap-2 opacity-50"><Loader2 size={10} className="animate-spin" /> Looking up...</div>
              ) : (
                <p className="leading-relaxed opacity-90">{definition || "訳語が見つかりませんでした"}</p>
              )}
            </div>
          )}
          <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[6px] border-t-slate-900/80" />
        </div>
      )}
    </span>
  );
};

// --- Sentence Renderer ---
const SentenceRenderer = ({ text, vocab, onSpeak, onLookup }) => {
  if (!text) return null;
  const sortedVocab = vocab ? [...vocab].sort((a, b) => (b.word?.length || 0) - (a.word?.length || 0)) : [];
  const pattern = sortedVocab.length > 0 ? new RegExp(`(${sortedVocab.map(v => v.word?.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi') : null;
  const parts = pattern ? text.split(pattern) : [text];

  return (
    <div className="leading-relaxed text-[17px]">
      {parts.map((part, index) => {
        const vocabMatch = sortedVocab.find(v => v.word?.toLowerCase() === part.toLowerCase());
        if (vocabMatch) {
          return <InteractiveWord key={index} text={part} data={vocabMatch} onSpeak={onSpeak} onLookup={onLookup} />;
        } else {
          return part.split(/(\s+)/).map((w, i) => (
            w.match(/^\s+$/) ? <span key={`s-${i}`}>{w}</span> : <InteractiveWord key={`w-${i}`} text={w} onSpeak={onSpeak} onLookup={onLookup} />
          ));
        }
      })}
    </div>
  );
};

export default function App() {
  const [mode, setMode] = useState('business');
  const [showTranslation, setShowTranslation] = useState(true);
  const [scenario, setScenario] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [errorDetail, setErrorDetail] = useState(null);
  const [currentPlayingId, setCurrentPlayingId] = useState(null);
  const [dictCache, setDictCache] = useState({});
  const { supported: ttsSupported, speak, cancel } = useSpeechSynthesis();

  const apiKey = import.meta.env.VITE_GEMINI_API_KEY || "";

  const generateScenario = useCallback(async (targetMode) => {
    if (!apiKey) {
      setError("API Key Required");
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);
    setErrorDetail(null); // Clear error detail on new generation attempt
    cancel();
    setCurrentPlayingId(null);

    const themes = TOPIC_THEMES[targetMode];
    const randomTheme = themes[Math.floor(Math.random() * themes.length)];

    const prompt = `
      Create a realistic English conversation JSON based on: "${randomTheme}".
      Mode: ${targetMode}. 
      Character A: Professional/Daily depending on mode. Character B: Colleague/Friend.
      Dialogue: EXACTLY 12 turns total.
      Stucture: JSON only.
      {
        "title": "Topic", "context": "Topic introduction in Japanese",
        "characters": { "A": { "name": "...", "gender": "male" }, "B": { "name": "...", "gender": "female" } },
        "dialogue": [ { "speaker": "A", "text": "...", "translation": "... (Japanese Translation)", "vocab": [{"word": "...", "meaning": "JP", "type": "..."}] } ],
        "insights": [{"title": "Japanese Title", "content": "Japanese content"}]
      }
    `;

    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: "application/json" }
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(`API Error: ${response.status} ${errorData.error?.message || ''}`);
      }
      const result = await response.json();
      const text = result.candidates?.[0]?.content?.parts?.[0]?.text;
      const parsed = JSON.parse(text);

      parsed.characters.A.avatar = getRandomAvatar(parsed.characters.A.gender);
      parsed.characters.B.avatar = getRandomAvatar(parsed.characters.B.gender);

      setScenario(parsed);
    } catch (err) {
      console.error("Generation Error:", err);
      const msg = err.message || "Unknown error";
      setErrorDetail(msg);

      if (msg.includes('429')) {
        setError("AIのリクエスト制限に達しました。1〜2分待ってから「Retry」を押してください。");
      } else {
        setError("会話の生成に失敗しました。詳細を確認するか、少し待ってリトライしてください。");
      }
    } finally {
      setIsLoading(false);
    }
  }, [apiKey, cancel]);

  useEffect(() => {
    generateScenario(mode);
  }, [mode, generateScenario]);

  const handleLookup = async (word) => {
    const lower = word.toLowerCase();
    if (dictCache[lower]) return dictCache[lower];

    try {
      const prompt = `Translate "${word}" to Japanese (Short).`;
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
      });
      const resData = await response.json();
      const meaning = resData.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
      if (meaning) {
        setDictCache(p => ({ ...p, [lower]: meaning }));
        return meaning;
      }
    } catch (e) { return null; }
  };

  const toggleSpeak = (text, id) => {
    if (currentPlayingId === id) {
      cancel();
      setCurrentPlayingId(null);
    } else {
      speak(text, () => setCurrentPlayingId(id), () => setCurrentPlayingId(null));
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col max-w-2xl mx-auto shadow-2xl relative overflow-hidden ring-1 ring-slate-200">

      {/* Decorative Background Elements */}
      <div className="absolute top-0 left-0 w-full h-40 bg-gradient-to-b from-blue-100/50 to-transparent -z-10" />

      {/* Header */}
      <header className="sticky top-0 z-40 glass border-b border-white/40 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-200">
            <Mic2 size={24} />
          </div>
          <div>
            <h1 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              Fluency <span className="text-[10px] bg-blue-100 text-blue-600 px-1.5 py-0.5 rounded-md font-bold">v2.1</span>
            </h1>
            <p className="text-[10px] uppercase font-bold text-blue-600 tracking-widest leading-none">AI Builder</p>
          </div>
        </div>

        <div className="flex bg-slate-100/80 p-1 rounded-xl ring-1 ring-slate-200/50">
          <button
            onClick={() => setMode('business')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${mode === 'business' ? 'bg-white text-blue-600 shadow-sm ring-1 ring-slate-100' : 'text-slate-500'
              }`}
          >
            <Briefcase size={14} />
            <span className="hidden sm:inline">Business</span>
          </button>
          <button
            onClick={() => setMode('daily')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${mode === 'daily' ? 'bg-white text-emerald-600 shadow-sm ring-1 ring-slate-100' : 'text-slate-500'
              }`}
          >
            <Coffee size={14} />
            <span className="hidden sm:inline">Daily</span>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto px-6 py-8 scroll-smooth">
        {isLoading ? (
          <SkeletonChat />
        ) : error ? (
          <div className="flex flex-col items-center justify-center min-h-[50vh] text-center p-8 glass rounded-3xl animate-slide-up">
            <div className="w-16 h-16 bg-red-100 rounded-2xl flex items-center justify-center text-red-500 mb-4">
              <AlertCircle size={32} />
            </div>
            <h3 className="text-lg font-bold text-slate-800 mb-2">Generation Failed</h3>
            <p className="text-slate-600 text-sm max-w-sm mb-6 leading-relaxed">
              {error}
            </p>
            {errorDetail && (
              <div className="mb-6 p-3 bg-red-50 rounded-xl border border-red-100 text-[10px] font-mono text-red-400 break-all max-w-xs text-left">
                <strong>DEBUG INFO:</strong> {errorDetail}
              </div>
            )}
            <button
              onClick={() => generateScenario(mode)}
              className="px-6 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-all flex items-center gap-2"
            >
              <RefreshCw size={18} /> Retry Generation
            </button>
          </div>
        ) : scenario && (
          <div className="space-y-10 animate-slide-up pb-24">
            {/* Topic Info */}
            <div className="bg-slate-900 text-white rounded-3xl p-6 shadow-xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-20 group-hover:opacity-40 transition-opacity">
                <Sparkles size={40} />
              </div>
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-400 mb-2 block">Current Topic</span>
              <h2 className="text-2xl font-black mb-2">{scenario.title}</h2>
              <p className="text-sm text-slate-300 leading-relaxed font-medium">{scenario.context}</p>
            </div>

            {/* Chat Messages */}
            <div className="space-y-8">
              {scenario.dialogue.map((line, idx) => {
                const char = scenario.characters[line.speaker];
                const isUser = line.speaker === 'A';
                const isPlaying = currentPlayingId === `line-${idx}`;

                return (
                  <div key={idx} className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
                    <img
                      src={char.avatar}
                      alt={char.name}
                      className="w-10 h-10 md:w-12 md:h-12 rounded-2xl object-cover shadow-lg border-2 border-white ring-1 ring-slate-200"
                    />
                    <div className="flex-1 max-w-[85%] text-left">
                      <div className="flex items-center gap-2 mb-1.5 px-1">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">{char.name}</span>
                        {isPlaying && <div className="w-1 h-1 bg-blue-500 rounded-full animate-ping" />}
                      </div>
                      <div
                        className={`relative group p-5 rounded-3xl shadow-sm transition-all duration-300 ${isUser
                          ? 'bg-white border border-blue-100 rounded-tr-none shadow-blue-50'
                          : 'bg-white border border-slate-100 rounded-tl-none'
                          } ${isPlaying ? 'ring-4 ring-blue-500/10' : ''}`}
                      >
                        {/* Audio Toggle */}
                        <button
                          onClick={() => toggleSpeak(line.text, `line-${idx}`)}
                          className={`absolute -top-3 ${isUser ? '-left-3' : '-right-3'} p-2.5 rounded-2xl shadow-xl transition-all hover:scale-110 active:scale-95 ${isUser ? 'bg-white text-blue-600' : 'bg-slate-900 text-white'
                            }`}
                        >
                          {isPlaying ? <Square size={16} fill="currentColor" /> : <PlayCircle size={16} />}
                        </button>

                        <div className="text-slate-800">
                          <SentenceRenderer
                            text={line.text}
                            vocab={line.vocab}
                            onSpeak={(w) => speak(w)}
                            onLookup={handleLookup}
                          />
                        </div>

                        {showTranslation && (
                          <div className={`mt-4 pt-4 border-t text-sm leading-relaxed font-medium transition-all ${isUser ? 'border-blue-50 text-slate-500' : 'border-slate-50 text-slate-500'
                            }`}>
                            {line.translation}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>

      {/* Subtitle Toggle (Sticky Bottom) */}
      <div className="fixed bottom-6 right-6 z-40">
        <button
          onClick={() => setShowTranslation(!showTranslation)}
          className={`w-12 h-12 flex items-center justify-center rounded-2xl transition-all shadow-xl glass ${showTranslation ? 'text-blue-600 ring-2 ring-blue-500/20' : 'text-slate-400'
            }`}
          title="Toggle Subtitles"
        >
          <Globe size={20} />
        </button>
      </div>



    </div>
  );
}
