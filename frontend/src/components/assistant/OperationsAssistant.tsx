import React, { useMemo, useState } from 'react';
import { Bot, Send, Sparkles, Pill, ShieldAlert, Clock3, Stethoscope, X } from 'lucide-react';

interface Message {
  role: 'assistant' | 'user';
  text: string;
  timestamp: string;
}

interface OperationsAssistantProps {
  isOpen: boolean;
  onClose: () => void;
}

const quickPrompts = [
  'Status of the current incident zone',
  'Medication guidance in difficult conditions',
  'Suggested response priorities',
  'High-risk evacuation plan',
];

const buildMedicationPlan = (query: string) => {
  const q = query.toLowerCase();
  const isTrauma = q.includes('trauma') || q.includes('injury') || q.includes('wound') || q.includes('fall');
  const isRespiratory = q.includes('breath') || q.includes('chest') || q.includes('cough') || q.includes('asthma');
  const isFever = q.includes('fever') || q.includes('flu') || q.includes('cold') || q.includes('body pain');
  const isDehydration = q.includes('dehydration') || q.includes('vomit') || q.includes('diarr') || q.includes('heat');

  const plan: string[] = [];

  if (isTrauma) {
    plan.push('Analgesic: Paracetamol 500 mg every 6 hours as needed for severe pain; avoid exceeding 3 doses in 24 hours.');
    plan.push('Antibiotic prophylaxis: only if contaminated wound or open injury is present, under clinician review.');
    plan.push('Wound care: clean with saline, apply sterile dressing, monitor for swelling, fever, or pus.');
  }

  if (isRespiratory) {
    plan.push('Supportive care: humidified oxygen if saturation is low and rescue access is delayed; monitor breathing rate continuously.');
    plan.push('Bronchodilator inhaler as prescribed for wheezing or shortness of breath; use only if clinically appropriate.');
  }

  if (isFever) {
    plan.push('Antipyretic: Paracetamol 500 mg every 6 hours when fever is >38.5°C or when the patient is uncomfortable.');
    plan.push('Hydration and rest: oral fluids, electrolyte solution, and shade to reduce heat stress.');
  }

  if (isDehydration) {
    plan.push('ORS: Oral rehydration solution 500–1000 mL in the first 2 hours if signs of dehydration are present.');
    plan.push('Electrolyte replacement: continue small sips of water or ORS every 5–10 minutes instead of large volumes at once.');
  }

  if (!plan.length) {
    plan.push('General support: reassess vitals, maintain hydration, provide rest under shade, and escalate to a clinician if symptoms worsen.');
    plan.push('Pain/fever: Paracetamol 500 mg every 6 hours if needed; avoid NSAIDs when dehydration or bleeding risk is present.');
    plan.push('Respiratory protection: use clean masks, isolate symptomatic people, and monitor oxygen saturation if available.');
  }

  const timing = `Time-sensitive plan: Early morning dose for symptom control, mid-day reassessment under field conditions, and evening review before night shift/overnight monitoring.`;

  return `Medication protocol for difficult field conditions:\n• ${plan.join('\n• ') }\n\n${timing}\n\nSafety note: This is a field decision-support recommendation, not a substitute for on-ground clinician review in severe or unstable cases.`;
};

export const OperationsAssistant: React.FC<OperationsAssistantProps> = ({ isOpen, onClose }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      text: 'Operations AI online. I can summarize the hazard picture, suggest response priorities, and prepare field medication guidance for difficult conditions and timing constraints.',
      timestamp: 'Now',
    },
  ]);
  const [input, setInput] = useState('');

  const replyFromQuery = useMemo(() => {
    return (query: string) => {
      const q = query.toLowerCase();

      if (q.includes('medic') || q.includes('prescrib') || q.includes('drug') || q.includes('treat') || q.includes('medication')) {
        return buildMedicationPlan(query);
      }

      if (q.includes('status') || q.includes('incident') || q.includes('zone')) {
        return 'Current field risk is elevated around NH-10 and the surrounding cut slopes. Prioritize observation, route restriction, and emergency shelter readiness. Immediate care teams should be placed on standby for trauma, dehydration, and respiratory stress during the next weather surge.';
      }

      if (q.includes('evac') || q.includes('priority')) {
        return 'Priority sequence: 1) isolate the most exposed access route, 2) evacuate the highest-population villages first, 3) support shelters with hydration and triage, 4) dispatch a mobile clinical team to the worst-hit corridor.';
      }

      return 'Current hazard status remains unstable. I recommend re-checking slope sensors, confirming route closures, preparing shelters, and sending a clinical support lead to monitor dehydration, trauma, and fever cases in the next 6-hour window.';
    };
  }, []);

  const handleSend = (text?: string) => {
    const nextText = (text ?? input).trim();
    if (!nextText) return;

    setMessages(prev => [...prev, { role: 'user', text: nextText, timestamp: 'Now' }]);
    setInput('');

    window.setTimeout(() => {
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          text: replyFromQuery(nextText),
          timestamp: 'Now',
        },
      ]);
    }, 250);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 w-[92vw] max-w-md h-[560px] rounded-2xl border border-cyan-500/40 bg-slate-950/95 shadow-2xl shadow-cyan-950/40 backdrop-blur-xl flex flex-col overflow-hidden">
      <div className="flex items-center justify-between border-b border-slate-800 bg-gradient-to-r from-slate-900 via-slate-900 to-cyan-950/60 px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-cyan-500/15 border border-cyan-500/50 p-2 text-cyan-300">
            <Bot className="w-4 h-4" />
          </div>
          <div>
            <p className="text-sm font-bold text-white">TERRA AI Ops</p>
            <p className="text-[10px] uppercase tracking-[0.2em] text-slate-400">Field decision support</p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="rounded-lg border border-slate-700 p-1.5 text-slate-300 transition hover:text-white hover:bg-slate-800"
          aria-label="Close chat"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="border-b border-slate-800 bg-slate-900/80 px-3 py-2">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {quickPrompts.map((prompt) => (
            <button
              key={prompt}
              onClick={() => handleSend(prompt)}
              className="whitespace-nowrap rounded-full border border-cyan-700/60 bg-cyan-950/40 px-2.5 py-1.5 text-[10px] font-medium text-cyan-200 transition hover:border-cyan-400 hover:bg-cyan-900/60"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {messages.map((message, index) => (
          <div key={`${message.role}-${index}`} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[88%] rounded-2xl border px-3 py-2 text-xs leading-relaxed whitespace-pre-line ${
                message.role === 'user'
                  ? 'border-cyan-500/35 bg-cyan-500/10 text-cyan-50'
                  : 'border-slate-700 bg-slate-900 text-slate-200'
              }`}
            >
              <div className="mb-1 flex items-center gap-1.5 text-[10px] uppercase tracking-[0.12em] text-slate-400">
                {message.role === 'user' ? <Sparkles className="w-3 h-3" /> : <Stethoscope className="w-3 h-3" />}
                {message.role === 'user' ? 'Operator' : 'AI Guidance'}
              </div>
              {message.text}
            </div>
          </div>
        ))}
      </div>

      <div className="border-t border-slate-800 bg-slate-900/90 p-3">
        <div className="mb-2 grid grid-cols-2 gap-2 text-[10px] text-slate-300">
          <button
            onClick={() => handleSend('Medication guidance in difficult conditions')}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-950/40 px-2 py-1.5 text-amber-200 transition hover:bg-amber-900/50"
          >
            <Pill className="w-3.5 h-3.5" />
            Medication plan
          </button>
          <button
            onClick={() => handleSend('Need a difficult-conditions triage plan')}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-950/40 px-2 py-1.5 text-rose-200 transition hover:bg-rose-900/50"
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            Triage flow
          </button>
          <button
            onClick={() => handleSend('What time-sensitive medication schedule should be used?')}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-950/40 px-2 py-1.5 text-cyan-200 transition hover:bg-cyan-900/50 col-span-2"
          >
            <Clock3 className="w-3.5 h-3.5" />
            Time-based dosing
          </button>
        </div>

        <div className="flex items-center gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSend();
            }}
            placeholder="Ask about risk, routes, or medicine guidance..."
            className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-500 focus:outline-none"
          />
          <button
            onClick={() => handleSend()}
            className="rounded-xl bg-cyan-500 px-3 py-2 text-slate-950 transition hover:bg-cyan-400"
            aria-label="Send message"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
