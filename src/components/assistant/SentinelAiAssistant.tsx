import React, { useState, useEffect, useRef } from 'react';
import { 
  Bot, 
  X, 
  Send, 
  Sparkles, 
  MapPin, 
  ShieldAlert, 
  Truck, 
  Cpu, 
  HelpCircle,
  CornerDownLeft,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Radio
} from 'lucide-react';
import { useSentinel } from '../../context/SentinelContext';

export const SentinelAiAssistant: React.FC = () => {
  const {
    isAiAssistantOpen,
    setIsAiAssistantOpen,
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
    setIsVoiceAssistantOpen
  } = useSentinel();

  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; text: string; timestamp: string }>>([
    {
      role: 'assistant',
      text: "Hello, Commander. I am the TERRA GUARD Operations Assistant, grounded in live global geotechnical and hydrological telemetry. You can type or speak with the microphone.",
      timestamp: 'Just now'
    }
  ]);
  const [input, setInput] = useState<string>('');
  const [isListening, setIsListening] = useState<boolean>(false);
  const [speechEnabled, setSpeechEnabled] = useState<boolean>(true);
  const recognitionRef = useRef<any>(null);

  // Initialize browser speech recognition if supported
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      try {
        const rec = new SpeechRecognition();
        rec.continuous = false;
        rec.interimResults = false;
        rec.onstart = () => setIsListening(true);
        rec.onresult = (e: any) => {
          const spoken = e.results[0][0].transcript;
          setInput(spoken);
          handleSend(spoken);
        };
        rec.onerror = () => setIsListening(false);
        rec.onend = () => setIsListening(false);
        recognitionRef.current = rec;
      } catch {
        // ignore
      }
    }
  }, []);

  const toggleMic = () => {
    if (isListening) {
      try { recognitionRef.current?.stop(); } catch {}
      setIsListening(false);
    } else if (recognitionRef.current) {
      try {
        recognitionRef.current.start();
      } catch {
        setIsVoiceAssistantOpen(true);
      }
    } else {
      setIsVoiceAssistantOpen(true);
    }
  };

  const speakReply = (text: string) => {
    if (!speechEnabled || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text.replace(/[*#]/g, ''));
      u.rate = 1.0;
      window.speechSynthesis.speak(u);
    } catch {}
  };

  if (!isAiAssistantOpen) return null;

  const quickQuestions = [
    "What is the status of NH-10 Sikkim?",
    "Which villages have highest evacuation priority?",
    "Are there any casualties or injured reported?",
    "Show nearest emergency shelters & hospital beds",
    "Explain factors behind the 87/100 risk score"
  ];

  const handleSend = (textToSend?: string) => {
    const query = textToSend || input;
    if (!query.trim()) return;

    const userMsg = {
      role: 'user' as const,
      text: query,
      timestamp: 'Just now'
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');

    // Formulate realistic grounded response
    setTimeout(() => {
      let reply = '';
      const qLower = query.toLowerCase();

      if (qLower.includes('casualt') || qLower.includes('injur') || qLower.includes('dead') || qLower.includes('fatal')) {
        const totalInjured = incidents.reduce((s, i) => s + (i.casualties?.injuredCount || 0), 0);
        const totalDeceased = incidents.reduce((s, i) => s + (i.casualties?.deceasedCount || 0), 0);
        reply = `Casualty Registry Status: **${totalInjured} Injured**, **${totalDeceased} Fatalities**, and search teams actively deploying. High priority shelter notifications sent to Singtam District Hospital and Mangan Community Hall.`;
      } else if (qLower.includes('shelter') || qLower.includes('hospital') || qLower.includes('bed')) {
        reply = `Emergency Shelters & Triage: 4 designated shelters within 5 km of incident zone. **Singtam District Hospital** has 45 trauma beds and 8 ICU units pre-reserved for mass casualty intake.`;
      } else if (qLower.includes('nh-10') || qLower.includes('sikkim') || qLower.includes('road')) {
        const nh10 = roads.find(r => r.code === 'NH-10');
        reply = `NH-10 (Siliguri – Gangtok) is currently **${nh10?.status.replace('_', ' ')}** at Birik Dara / 29th Mile due to severe rockfall and slope subsidence. Emergency bypass route via **Lava, Algarah, and Pedong (+42 km, +1.8 hrs)** is active for critical relief convoys.`;
      } else if (qLower.includes('village') || qLower.includes('evacuat') || qLower.includes('priorit')) {
        reply = `The Top 3 habitations in our Priority Response Matrix are:\n1. **Birik Dara / 29th Mile** (Risk 87/100, Pop: 1,850, Road Cutoff)\n2. **Mangan North Sector** (Risk 74/100, Pop: 980)\n3. **Haflong Hill Colony** (Risk 66/100, Pop: 3,200)\nImmediate evacuation recommended for Birik Dara to nearest relief shelter 1.8 km away.`;
      } else if (qLower.includes('sensor') || qLower.includes('tilt') || qLower.includes('moisture')) {
        const critSensors = sensors.filter(s => s.status === 'CRITICAL');
        reply = `There are currently **${critSensors.length} sensors in CRITICAL status**, led by **S-001 (Birik Dara)** with **82% soil moisture** and **+4.2° tilt deflection**. S-004 (Mangan) is also elevated at 74% moisture.`;
      } else if (qLower.includes('detour') || qLower.includes('route')) {
        reply = `The active alternative emergency route for Gangtok is: **Siliguri → Sevoke → Damdim → Gorubathan → Lava → Algarah → Pedong → Reshi → Pakyong → Gangtok**. Adds 42 km of distance and ~1.8 hours travel time.`;
      } else if (qLower.includes('factor') || qLower.includes('87') || qLower.includes('score')) {
        reply = `The 87/100 risk score at Birik Dara is derived from: 24h rainfall (180 mm - 25% weight), Soil saturation (82% - 20% weight), Slope steepness (38° - 20% weight), 7 historical landslide records (15% weight), and InSAR surface deformation (75% - 10% weight).`;
      } else {
        reply = `Current overall hazard status: **Simulation Stage ${simulationStage}**. Total of ${locations.filter(l => l.riskScore >= 70).length} critical hazard zones identified. Heavy rainfall (${weather.rainfallCurrentMm} mm/24h) continues.`;
      }

      setMessages(prev => [...prev, {
        role: 'assistant',
        text: reply,
        timestamp: 'Just now'
      }]);

      speakReply(reply);
    }, 500);
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 w-96 max-w-[calc(100vw-2rem)] h-[540px] rounded-2xl bg-slate-900/98 backdrop-blur-xl border border-cyan-500/50 shadow-2xl flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-5">
      
      {/* Assistant Header */}
      <div className="p-3.5 bg-gradient-to-r from-slate-900 to-cyan-950/60 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-cyan-500/20 border border-cyan-400 flex items-center justify-center text-cyan-400">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-extrabold text-slate-100 flex items-center gap-1.5">
              <span>TERRA GUARD Operations Assistant</span>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            </div>
            <span className="text-[10px] text-slate-400">Live Hydrological & GIS Context</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Voice Mute / Unmute */}
          <button
            onClick={() => setSpeechEnabled(!speechEnabled)}
            className={`p-1.5 rounded-lg border text-xs transition-colors ${
              speechEnabled
                ? 'bg-cyan-950 border-cyan-700 text-cyan-300'
                : 'bg-slate-800 border-slate-700 text-slate-500'
            }`}
            title={speechEnabled ? 'Speech synthesizer active' : 'Speech muted'}
          >
            {speechEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>

          {/* Dedicated Full Voice Assistant Launcher */}
          <button
            onClick={() => {
              setIsAiAssistantOpen(false);
              setIsVoiceAssistantOpen(true);
            }}
            className="p-1.5 rounded-lg bg-cyan-900/60 hover:bg-cyan-800 border border-cyan-600 text-cyan-300 text-xs transition-colors"
            title="Open Fullscreen Voice Assistant"
          >
            <Mic className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => setIsAiAssistantOpen(false)}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Message Stream */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-3 text-xs">
        {messages.map((m, i) => (
          <div
            key={i}
            className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[85%] p-3 rounded-2xl leading-relaxed ${
                m.role === 'user'
                  ? 'bg-cyan-600 text-white rounded-br-none'
                  : 'bg-slate-800/90 text-slate-200 border border-slate-700/80 rounded-bl-none'
              }`}
            >
              <div className="whitespace-pre-line">{m.text}</div>
            </div>
            <span className="text-[9px] text-slate-500 mt-1 px-1">{m.timestamp}</span>
          </div>
        ))}
      </div>

      {/* Quick Prompts Carousel */}
      <div className="p-2 bg-slate-950/80 border-t border-slate-800/80 flex items-center gap-1.5 overflow-x-auto text-[10px]">
        {quickQuestions.map((q, i) => (
          <button
            key={i}
            onClick={() => handleSend(q)}
            className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-cyan-300 border border-slate-700 whitespace-nowrap transition-colors"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Input Box */}
      <div className="p-3 bg-slate-900 border-t border-slate-800 flex items-center gap-2">
        <button
          type="button"
          onClick={toggleMic}
          className={`p-2 rounded-xl border transition-all ${
            isListening
              ? 'bg-rose-600 text-white border-rose-500 animate-pulse ring-2 ring-rose-400'
              : 'bg-slate-950 hover:bg-slate-800 text-cyan-400 border-slate-700 hover:text-cyan-300'
          }`}
          title={isListening ? 'Listening... click to stop' : 'Click to speak query with microphone'}
        >
          {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
        </button>

        <input
          type="text"
          placeholder={isListening ? "Listening... speak now" : "Ask or speak to TERRA GUARD..."}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
        />
        <button
          onClick={() => handleSend()}
          className="p-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white transition-colors"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
