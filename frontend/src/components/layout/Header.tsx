import React from 'react';
import { Shield, Wifi, WifiOff, AlertTriangle, RefreshCw, Globe, PlusCircle } from 'lucide-react';
import { useSentinel } from '../../context/SentinelContext';
import { SupportedLanguage } from '../../types';

export const Header: React.FC = () => {
  const {
    isOffline,
    toggleOfflineMode,
    pendingSyncCount,
    syncOfflineReports,
    isSyncing,
    currentLanguage,
    setCurrentLanguage,
    openReportModal,
  } = useSentinel();

  return (
    <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 px-4 lg:px-6 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        
        {/* Brand & Project Identity */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-cyan-950 border border-cyan-500/40 flex items-center justify-center text-cyan-400 shadow-md shadow-cyan-950/50">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg lg:text-xl font-black tracking-tight text-white font-display">
                SENTINEL<span className="text-cyan-400">-NER</span>
              </h1>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold tracking-widest bg-amber-950/80 text-amber-300 border border-amber-700/60">
                DEMO MODE
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">
              North East Disaster Intelligence & Landslide Early Warning
            </p>
          </div>
        </div>

        {/* Action Controls: Language, Offline Mode, Sync, Incident Report */}
        <div className="flex items-center gap-2 sm:gap-3">
          
          {/* Language Selector */}
          <div className="flex items-center bg-slate-800/80 rounded-lg border border-slate-700/80 p-1 text-xs">
            <Globe className="w-3.5 h-3.5 text-slate-400 ml-1.5 mr-1" />
            <select
              value={currentLanguage}
              onChange={(e) => setCurrentLanguage(e.target.value as SupportedLanguage)}
              className="bg-transparent text-slate-200 focus:outline-none cursor-pointer pr-2 text-xs font-medium"
              aria-label="Language selector"
            >
              <option value="en" className="bg-slate-900 text-slate-100">English</option>
              <option value="hi" className="bg-slate-900 text-slate-100">हिन्दी (Hindi)</option>
              <option value="as" className="bg-slate-900 text-slate-100">অসমীয়া (Assamese)</option>
            </select>
          </div>

          {/* Online / Offline Toggle */}
          <button
            onClick={toggleOfflineMode}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all ${
              isOffline
                ? 'bg-amber-950/80 text-amber-300 border-amber-600/80 hover:bg-amber-900/80'
                : 'bg-emerald-950/60 text-emerald-300 border-emerald-700/60 hover:bg-emerald-900/60'
            }`}
            title="Toggle Network Connection / Offline Mode Simulation"
          >
            {isOffline ? <WifiOff className="w-3.5 h-3.5" /> : <Wifi className="w-3.5 h-3.5" />}
            <span className="hidden md:inline">{isOffline ? 'OFFLINE MODE' : 'ONLINE'}</span>
          </button>

          {/* Pending Sync Button if items in queue */}
          {pendingSyncCount > 0 && (
            <button
              onClick={syncOfflineReports}
              disabled={isSyncing || isOffline}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-950 border border-cyan-500/70 text-cyan-300 text-xs font-semibold hover:bg-cyan-900/80 transition-all disabled:opacity-50"
              title="Sync pending incident reports stored locally"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>SYNC NOW ({pendingSyncCount})</span>
            </button>
          )}

          {/* Report Incident Trigger */}
          <button
            onClick={openReportModal}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow-md shadow-red-950 transition-all active:scale-95 cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>REPORT INCIDENT</span>
          </button>

          <button
            onClick={() => {
              const toggleEvent = new CustomEvent('terra-assistant-toggle');
              window.dispatchEvent(toggleEvent);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-cyan-500/50 bg-cyan-950/60 text-cyan-200 text-xs font-bold shadow-md shadow-cyan-900/30 transition-all hover:bg-cyan-900/80"
          >
            <Shield className="w-3.5 h-3.5" />
            <span>AI CHAT</span>
          </button>
        </div>

      </div>
    </header>
  );
};
