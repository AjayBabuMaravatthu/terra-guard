import React from 'react';
import { AlertTriangle, ShieldAlert, CheckCircle, Navigation, Globe, BellRing } from 'lucide-react';
import { useSentinel } from '../../context/SentinelContext';
import { AlertData, SupportedLanguage } from '../../types';
import { RiskBadge } from '../../components/common/RiskBadge';

export const CriticalAlertBanner: React.FC = () => {
  const { alerts, currentLanguage, setCurrentLanguage, updateAlertStatus } = useSentinel();

  // Find most recent active critical alert
  const criticalAlert = alerts.find(a => a.severity === 'CRITICAL' && a.status === 'ACTIVE');

  if (!criticalAlert) return null;

  // Language translation helper
  const localized = criticalAlert.translations?.[currentLanguage] || criticalAlert.translations?.en || {
    title: criticalAlert.title,
    message: criticalAlert.title,
  };

  return (
    <div className="mb-6 rounded-xl bg-gradient-to-r from-red-950 via-slate-900 to-red-950/80 border-2 border-red-600/80 p-4 lg:p-5 shadow-2xl shadow-red-950/60 animate-critical">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        
        {/* Left icon & warning content */}
        <div className="flex items-start gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-red-600/30 border border-red-500 flex items-center justify-center text-red-400 shrink-0 shadow-lg shadow-red-950">
            <BellRing className="w-6 h-6 animate-bounce" />
          </div>

          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[11px] font-mono font-black tracking-widest bg-red-600 text-white uppercase shadow-xs">
                EMERGENCY BROADCAST
              </span>
              <span className="text-xs text-red-300 font-mono">
                Location: <strong className="text-white">{criticalAlert.location}</strong>
              </span>
              <RiskBadge level="CRITICAL" showScore={criticalAlert.riskScore} size="sm" />
            </div>

            <h2 className="text-base lg:text-lg font-black text-white tracking-tight">
              {localized.title}
            </h2>

            <p className="text-xs sm:text-sm text-red-200/90 leading-relaxed font-sans max-w-3xl">
              {localized.message}
            </p>

            <div className="text-[11px] text-slate-400 font-mono pt-1">
              Forecast Window: <span className="text-amber-300 font-bold">{criticalAlert.forecastWindow}</span> &bull; Road NH-10: <span className="text-red-400 font-bold">BLOCKED</span>
            </div>
          </div>
        </div>

        {/* Right actions: Multilingual & Responder buttons */}
        <div className="flex flex-col sm:flex-row lg:flex-col gap-2 shrink-0 justify-center">
          
          {/* Quick Language Toggle on Alert */}
          <div className="flex items-center justify-center bg-slate-900/90 rounded-lg border border-slate-700 p-1 text-xs gap-1">
            <Globe className="w-3.5 h-3.5 text-slate-400 ml-1" />
            <button
              onClick={() => setCurrentLanguage('en')}
              className={`px-2 py-0.5 rounded text-[10px] font-bold ${currentLanguage === 'en' ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
            >
              EN
            </button>
            <button
              onClick={() => setCurrentLanguage('hi')}
              className={`px-2 py-0.5 rounded text-[10px] font-bold ${currentLanguage === 'hi' ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
            >
              हिन्दी
            </button>
            <button
              onClick={() => setCurrentLanguage('as')}
              className={`px-2 py-0.5 rounded text-[10px] font-bold ${currentLanguage === 'as' ? 'bg-cyan-600 text-white' : 'text-slate-400 hover:text-slate-200'}`}
            >
              অসমীয়া
            </button>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => updateAlertStatus(criticalAlert.id, 'ACKNOWLEDGED')}
              className="flex-1 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-600 transition-colors text-center cursor-pointer"
            >
              ACKNOWLEDGE
            </button>
            <button
              onClick={() => updateAlertStatus(criticalAlert.id, 'DISPATCHED')}
              className="flex-1 px-3.5 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold shadow-md shadow-red-950 transition-colors text-center cursor-pointer"
            >
              DISPATCH TEAM
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
