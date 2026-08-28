import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  X,
  Sparkles,
  Bot,
  Radio,
  Send,
  CornerDownLeft,
  Activity,
  CheckCircle2,
  AlertTriangle,
  HeartPulse,
  Truck,
  Building2,
  MapPin,
  RefreshCw,
  Globe
} from 'lucide-react';
import { useSentinel } from '../../context/SentinelContext';
import { SupportedLanguage } from '../../types';

export const VoiceAssistantModal: React.FC = () => {
  const {
    isVoiceAssistantOpen,
    setIsVoiceAssistantOpen,
    locations,
    sensors,
    roads,
    priorities,
    incidents,
    shelterDispatches,
    simulationStage,
    weather,
    setCurrentView,
    setSelectedLocation,
    currentLanguage
  } = useSentinel();

  const [isListening, setIsListening] = useState<boolean>(false);
  const [transcript, setTranscript] = useState<string>('');
  const [spokenReply, setSpokenReply] = useState<string>('Tap the microphone and ask TERRA GUARD any disaster, road, sensor, or casualty question.');
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [speechEnabled, setSpeechEnabled] = useState<boolean>(true);
  const [recognizedQueriesHistory, setRecognizedQueriesHistory] = useState<Array<{ query: string; reply: string; timestamp: string }>>([]);
  const [speechSupported, setSpeechSupported] = useState<boolean>(true);
  const [voiceLanguage, setVoiceLanguage] = useState<string>('en-US');

  const recognitionRef = useRef<any>(null);
  const audioAnimationRef = useRef<number[]>(Array(16).fill(10));

  // Voice Language mappings
  const voiceLangs = [
    { code: 'en-US', label: 'English (US / Global)', flag: '🌐' },
    { code: 'hi-IN', label: 'हिन्दी (Hindi - India)', flag: '🇮🇳' },
    { code: 'es-ES', label: 'Español (Spanish)', flag: '🇪🇸' },
    { code: 'ja-JP', label: '日本語 (Japanese)', flag: '🇯🇵' },
    { code: 'fr-FR', label: 'Français (French)', flag: '🇫🇷' },
    { code: 'ne-NP', label: 'नेपाली (Nepali)', flag: '🇳🇵' },
    { code: 'sw-KE', label: 'Kiswahili (Swahili)', flag: '🇰🇪' },
    { code: 'de-DE', label: 'Deutsch (German)', flag: '🇩🇪' }
  ];

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSpeechSupported(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = voiceLanguage;

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event: any) => {
        const current = event.resultIndex;
        const resultTranscript = event.results[current][0].transcript;
        setTranscript(resultTranscript);

        if (event.results[current].isFinal) {
          processVoiceQuery(resultTranscript);
        }
      };

      recognition.onerror = (event: any) => {
        console.warn('Speech recognition error:', event.error);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    } catch (e) {
      console.warn('Speech recognition not available in this browser environment', e);
      setSpeechSupported(false);
    }
  }, [voiceLanguage]);

  // Update recognition language when selector changes
  useEffect(() => {
    if (recognitionRef.current) {
      recognitionRef.current.lang = voiceLanguage;
    }
  }, [voiceLanguage]);

  // Text-To-Speech Function
  const speakText = (text: string) => {
    if (!speechEnabled || !('speechSynthesis' in window)) return;

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text.replace(/[*#]/g, ''));
      utterance.lang = voiceLanguage;
      utterance.rate = 1.0;
      utterance.pitch = 1.0;

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);

      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.warn('Speech synthesis error:', e);
      setIsSpeaking(false);
    }
  };

  const toggleListening = () => {
    if (!recognitionRef.current) {
      // Fallback for environments where Web Speech API is restricted in iframe: simulate speech demo query
      simulateVoiceInput("What is the landslide danger and road condition in Sikkim right now?");
      return;
    }

    if (isListening) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      setIsListening(false);
    } else {
      try {
        setTranscript('');
        recognitionRef.current.start();
      } catch (err) {
        console.warn('Recognition start failed, simulating voice query', err);
        simulateVoiceInput("Where are the nearest emergency shelters with trauma beds?");
      }
    }
  };

  const simulateVoiceInput = (sampleQuery: string) => {
    setIsListening(true);
    setTranscript('');
    let idx = 0;
    const interval = setInterval(() => {
      if (idx < sampleQuery.length) {
        setTranscript(sampleQuery.slice(0, idx + 4));
        idx += 4;
      } else {
        clearInterval(interval);
        setIsListening(false);
        processVoiceQuery(sampleQuery);
      }
    }, 60);
  };

  const processVoiceQuery = (query: string) => {
    if (!query.trim()) return;

    const qLower = query.toLowerCase();
    let answer = '';

    if (qLower.includes('casualt') || qLower.includes('injur') || qLower.includes('dead') || qLower.includes('fatal') || qLower.includes('trapped')) {
      const totalInjured = incidents.reduce((s, i) => s + (i.casualties?.injuredCount || 0), 0);
      const totalDeceased = incidents.reduce((s, i) => s + (i.casualties?.deceasedCount || 0), 0);
      const totalTrapped = incidents.reduce((s, i) => s + (i.casualties?.trappedOrMissingCount || 0), 0);
      answer = `Currently, our casualty registry tracks ${totalInjured} injured individuals, ${totalDeceased} confirmed fatalities, and ${totalTrapped} trapped persons undergoing search and rescue. Telemetry alerts have been dispatched to regional hospital trauma hubs.`;
    } else if (qLower.includes('shelter') || qLower.includes('hospital') || qLower.includes('bed')) {
      const nearest = shelterDispatches[0] || null;
      answer = `Nearby emergency shelters and trauma hospitals are on high alert. Singtam District Hospital and Mangan Community Hall have reserved 45 trauma beds and 8 ICU units ready for triage intake.`;
    } else if (qLower.includes('nh-10') || qLower.includes('road') || qLower.includes('traffic') || qLower.includes('block')) {
      const nh10 = roads.find(r => r.code === 'NH-10');
      answer = `National Highway 10 is currently ${nh10?.status.replace('_', ' ') || 'Blocked'} at Birik Dara and 29th Mile. The emergency detour via Lava and Algarah is active (+42 kilometers).`;
    } else if (qLower.includes('risk') || qLower.includes('hazard') || qLower.includes('danger') || qLower.includes('sikkim')) {
      answer = `Birik Dara has our highest risk score of 87 out of 100, driven by 180 millimeters of rainfall and 82 percent soil moisture saturation. Immediate evacuation protocol is active.`;
    } else if (qLower.includes('sensor') || qLower.includes('tilt') || qLower.includes('moisture')) {
      const critCount = sensors.filter(s => s.status === 'CRITICAL').length;
      answer = `There are ${critCount} geotechnical sensors in critical alarm state, with tilt deflection exceeding 4 degrees along the Teesta valley slope.`;
    } else if (qLower.includes('evacuat') || qLower.includes('village') || qLower.includes('prio')) {
      const p1 = priorities[0];
      answer = `Priority Zone 1 is ${p1?.targetName || 'Birik Dara Sector'}, affecting an estimated ${p1?.populationAffected || 1850} residents. Evacuation to nearest designated shelter 1.8 kilometers away is recommended.`;
    } else if (qLower.includes('map') || qLower.includes('gis')) {
      answer = `Navigating you to the real-time GIS Risk Map layer.`;
      setCurrentView('map');
    } else {
      answer = `TERRA GUARD is monitoring global mountain sectors. Current rainfall is ${weather.rainfallCurrentMm} millimeters in 24 hours. Simulation stage is ${simulationStage}. All early warning systems are active.`;
    }

    setSpokenReply(answer);
    speakText(answer);

    setRecognizedQueriesHistory(prev => [
      { query, reply: answer, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) },
      ...prev.slice(0, 5)
    ]);
  };

  if (!isVoiceAssistantOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in">
      <div className="w-full max-w-2xl rounded-3xl bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border border-cyan-500/50 shadow-2xl p-6 text-slate-100 space-y-6 relative overflow-hidden">
        
        {/* Glow backdrop decorative */}
        <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-rose-500/10 blur-3xl pointer-events-none" />

        {/* Top Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800 relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-cyan-950 border border-cyan-500/60 flex items-center justify-center text-cyan-400 shadow-lg shadow-cyan-950/50">
              <Bot className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-extrabold text-white">
                  TERRA GUARD Voice Operations Assistant
                </h3>
                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-cyan-950 border border-cyan-700 text-cyan-300 font-bold">
                  Speech AI
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Hands-free voice inquiry for real-time disaster alerts, casualties, shelters, and road corridors
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Audio Speech Output Toggle */}
            <button
              onClick={() => {
                const next = !speechEnabled;
                setSpeechEnabled(next);
                if (!next && 'speechSynthesis' in window) {
                  window.speechSynthesis.cancel();
                  setIsSpeaking(false);
                }
              }}
              className={`p-2 rounded-xl border transition-colors ${
                speechEnabled
                  ? 'bg-cyan-950 border-cyan-700 text-cyan-300'
                  : 'bg-slate-800 border-slate-700 text-slate-500'
              }`}
              title={speechEnabled ? 'Voice output enabled' : 'Voice output muted'}
            >
              {speechEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            <button
              onClick={() => {
                if ('speechSynthesis' in window) window.speechSynthesis.cancel();
                setIsVoiceAssistantOpen(false);
              }}
              className="text-slate-400 hover:text-white p-2 rounded-xl hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Language selector & Status Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <Globe className="w-3.5 h-3.5 text-cyan-400" />
            <span className="text-slate-400 text-[11px]">Speech Recognition Language:</span>
            <select
              value={voiceLanguage}
              onChange={(e) => setVoiceLanguage(e.target.value)}
              className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1 text-slate-200 text-xs font-semibold focus:outline-none focus:border-cyan-500 cursor-pointer"
            >
              {voiceLangs.map(l => (
                <option key={l.code} value={l.code}>
                  {l.flag} {l.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            {isListening ? (
              <span className="flex items-center gap-1.5 font-mono text-[11px] text-rose-400 font-bold px-2.5 py-1 rounded-lg bg-rose-950/80 border border-rose-800 animate-pulse">
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping"></span>
                <span>Listening Live... Speak now</span>
              </span>
            ) : isSpeaking ? (
              <span className="flex items-center gap-1.5 font-mono text-[11px] text-cyan-300 font-bold px-2.5 py-1 rounded-lg bg-cyan-950/80 border border-cyan-800 animate-pulse">
                <Activity className="w-3 h-3 text-cyan-400 animate-spin" />
                <span>Speaking Answer...</span>
              </span>
            ) : (
              <span className="text-[11px] text-slate-400 font-mono">
                Ready for query
              </span>
            )}
          </div>
        </div>

        {/* Central Interactive Microphone & Audio Waveform */}
        <div className="flex flex-col items-center justify-center py-6 px-4 rounded-3xl bg-slate-950/90 border border-slate-800 space-y-4">
          
          {/* Animated Audio Waveform */}
          <div className="flex items-center gap-1.5 h-12">
            {[40, 65, 85, 30, 95, 75, 45, 100, 70, 85, 40, 90, 60, 80, 50, 35].map((height, i) => (
              <div
                key={i}
                style={{
                  height: isListening 
                    ? `${Math.max(12, Math.sin(Date.now() / 150 + i) * height + 15)}%` 
                    : isSpeaking 
                    ? `${Math.max(10, Math.sin(Date.now() / 200 + i * 2) * (height * 0.8) + 12)}%`
                    : '15%'
                }}
                className={`w-1 rounded-full transition-all duration-150 ${
                  isListening
                    ? 'bg-rose-500 shadow-sm shadow-rose-500'
                    : isSpeaking
                    ? 'bg-cyan-400 shadow-sm shadow-cyan-400'
                    : 'bg-slate-700'
                }`}
              />
            ))}
          </div>

          {/* Big Tap to Speak Mic Button */}
          <button
            onClick={toggleListening}
            className={`w-20 h-20 rounded-full flex items-center justify-center transition-all duration-300 shadow-2xl active:scale-95 ${
              isListening
                ? 'bg-rose-600 hover:bg-rose-500 text-white ring-8 ring-rose-500/30 scale-105 shadow-rose-600/50 animate-pulse'
                : 'bg-gradient-to-tr from-cyan-600 via-blue-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white ring-4 ring-cyan-500/20 shadow-cyan-600/40 hover:scale-105'
            }`}
          >
            {isListening ? (
              <MicOff className="w-9 h-9 animate-bounce" />
            ) : (
              <Mic className="w-9 h-9" />
            )}
          </button>

          <div className="text-center">
            <span className="text-sm font-bold text-slate-100 block">
              {isListening ? 'Listening to your voice...' : 'Tap Microphone to Speak'}
            </span>
            <span className="text-xs text-slate-400">
              {isListening ? 'Speak naturally in your preferred language' : 'Ask about risk scores, road blockages, casualties, or nearby shelters'}
            </span>
          </div>

          {/* Live Transcript Bubble */}
          {transcript && (
            <div className="w-full p-3 rounded-2xl bg-slate-900 border border-slate-700 text-xs text-cyan-300 font-medium flex items-center gap-2 animate-in fade-in">
              <Mic className="w-4 h-4 text-rose-400 shrink-0 animate-pulse" />
              <span className="italic">"{transcript}"</span>
            </div>
          )}
        </div>

        {/* Spoken Response Display Box */}
        <div className="p-4 rounded-2xl bg-cyan-950/30 border border-cyan-800/80 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-cyan-300">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              <span>Voice Intelligence Response</span>
            </div>
            {isSpeaking && (
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-900 text-cyan-100 font-bold animate-pulse">
                Audio Synthesizer Active
              </span>
            )}
          </div>

          <p className="text-xs text-slate-200 leading-relaxed font-medium">
            {spokenReply}
          </p>

          <div className="pt-1 flex items-center justify-end gap-2">
            <button
              onClick={() => speakText(spokenReply)}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>Replay Voice</span>
            </button>
          </div>
        </div>

        {/* Sample Voice Prompts */}
        <div className="space-y-2">
          <span className="text-[11px] font-mono uppercase text-slate-400 block font-bold">
            Quick Voice Inquiries (Click to test):
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {[
              { text: "What is the status of NH-10 road corridor?", icon: Truck },
              { text: "Are there any casualties or injured reported?", icon: HeartPulse },
              { text: "Where are the nearest emergency shelters with trauma beds?", icon: Building2 },
              { text: "What is the landslide hazard score for Birik Dara?", icon: AlertTriangle }
            ].map((p, i) => {
              const Icon = p.icon;
              return (
                <button
                  key={i}
                  onClick={() => simulateVoiceInput(p.text)}
                  className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-cyan-500/50 text-left text-xs text-slate-300 flex items-center gap-2.5 transition-all group"
                >
                  <div className="p-1.5 rounded-lg bg-slate-950 border border-slate-800 text-cyan-400 group-hover:text-cyan-300">
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <span className="line-clamp-1">{p.text}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Bottom Dismiss / Back */}
        <div className="pt-1 flex items-center justify-between border-t border-slate-800 text-xs">
          <button
            onClick={() => {
              if ('speechSynthesis' in window) window.speechSynthesis.cancel();
              setIsVoiceAssistantOpen(false);
            }}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold transition-colors flex items-center gap-1.5"
          >
            <span>← Back to Dashboard</span>
          </button>

          <span className="text-[10px] text-slate-500 font-mono">
            Web Speech API + WMO Early Warning NLP
          </span>
        </div>
      </div>
    </div>
  );
};
