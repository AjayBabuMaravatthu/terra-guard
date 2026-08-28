import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  Map, 
  BrainCircuit, 
  Cpu, 
  AlertTriangle, 
  ShieldAlert, 
  Sliders, 
  FileText, 
  Settings, 
  RotateCcw,
  Flame,
  Radio,
  PlusCircle,
  Truck,
  Globe,
  Languages,
  ChevronDown,
  ChevronUp,
  Check
} from 'lucide-react';
import { useSentinel, AppView } from '../../context/SentinelContext';
import { AVAILABLE_LANGUAGES } from '../../utils/translations';
import { SupportedLanguage } from '../../types';

export const Sidebar: React.FC = () => {
  const {
    currentView,
    setCurrentView,
    simulationStage,
    isSimulating,
    runDisasterSimulation,
    resetSimulation,
    activeAlertsCount,
    criticalZonesCount,
    blockedRoadsCount,
    setIsCitizenModalOpen,
    currentLanguage,
    setCurrentLanguage,
    t
  } = useSentinel();

  const [isMoreLanguagesOpen, setIsMoreLanguagesOpen] = useState<boolean>(false);

  const navItems: { id: AppView; labelKey: string; defaultLabel: string; icon: any; badge?: number | string; badgeColor?: string }[] = [
    { id: 'overview', labelKey: 'nav.overview', defaultLabel: 'Overview', icon: LayoutDashboard },
    { id: 'map', labelKey: 'nav.map', defaultLabel: 'Risk Map', icon: Map, badge: criticalZonesCount > 0 ? `${criticalZonesCount} Crit` : undefined, badgeColor: 'bg-rose-900/80 text-rose-300 border-rose-700' },
    { id: 'prediction', labelKey: 'nav.prediction', defaultLabel: 'AI Prediction', icon: BrainCircuit },
    { id: 'sensors', labelKey: 'nav.sensors', defaultLabel: 'Live Sensors', icon: Cpu },
    { id: 'incidents', labelKey: 'nav.incidents', defaultLabel: 'Incidents', icon: AlertTriangle },
    { id: 'emergency', labelKey: 'nav.emergency', defaultLabel: 'Emergency Response', icon: ShieldAlert, badge: 'Matrix', badgeColor: 'bg-indigo-950 text-indigo-300 border-indigo-800' },
    { id: 'roads', labelKey: 'nav.roads', defaultLabel: 'Road Connectivity', icon: Truck, badge: blockedRoadsCount > 0 ? `${blockedRoadsCount} Blocked` : undefined, badgeColor: 'bg-amber-950 text-amber-300 border-amber-800' },
    { id: 'alerts', labelKey: 'nav.alerts', defaultLabel: 'Alerts', icon: Radio, badge: activeAlertsCount > 0 ? activeAlertsCount : undefined, badgeColor: 'bg-rose-950 text-rose-300 border-rose-800' },
    { id: 'simulator', labelKey: 'nav.simulator', defaultLabel: 'What-If Simulator', icon: Sliders },
    { id: 'reports', labelKey: 'nav.reports', defaultLabel: 'Reports & Analytics', icon: FileText },
    { id: 'settings', labelKey: 'nav.settings', defaultLabel: 'Admin Settings', icon: Settings }
  ];

  return (
    <aside className="w-64 bg-slate-950 border-r border-slate-800 flex flex-col h-[calc(100vh-4rem)] sticky top-16 select-none">
      
      {/* Top Prominent Action: Live Disaster Simulation Button */}
      <div className="p-3.5 border-b border-slate-800 space-y-2">
        <button
          onClick={runDisasterSimulation}
          disabled={isSimulating}
          className={`w-full py-2.5 px-3 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-xl transition-all ${
            isSimulating
              ? 'bg-amber-600 text-white animate-pulse'
              : 'bg-gradient-to-r from-rose-600 via-red-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white shadow-rose-950/50 hover:shadow-rose-900/60 active:scale-98'
          }`}
        >
          {isSimulating ? (
            <>
              <Radio className="w-4 h-4 animate-spin" />
              <span>{t('sim.running', 'Simulating...')} ({t('sim.stage', 'Stage')} {simulationStage})</span>
            </>
          ) : (
            <>
              <Flame className="w-4 h-4" />
              <span>{t('sim.run', 'RUN DISASTER SIMULATION')}</span>
            </>
          )}
        </button>

        {/* Reset button if simulation has advanced */}
        {simulationStage > 1 && (
          <button
            onClick={resetSimulation}
            className="w-full py-1.5 px-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-[11px] font-medium flex items-center justify-center gap-1.5 transition-colors"
          >
            <RotateCcw className="w-3 h-3 text-slate-400" />
            <span>{t('sim.reset', 'Reset to Stage 1 (Normal State)')}</span>
          </button>
        )}
      </div>

      {/* Navigation List */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-1">
        {navItems.map(item => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          const label = t(item.labelKey, item.defaultLabel);

          return (
            <button
              key={item.id}
              onClick={() => setCurrentView(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                isActive
                  ? 'bg-cyan-600 text-white shadow-md shadow-cyan-900/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              <div className="flex items-center gap-2.5 truncate pr-1">
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span className="truncate">{label}</span>
              </div>

              {item.badge && (
                <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border shrink-0 ${
                  isActive ? 'bg-cyan-800 text-white border-cyan-400' : item.badgeColor || 'bg-slate-800 text-slate-300 border-slate-700'
                }`}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Language Switcher Section (English & Hindi + Crisis Area i18n) */}
      <div className="p-3 border-t border-slate-800/90 bg-slate-950/90">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5 text-slate-300 text-xs font-bold">
            <Languages className="w-3.5 h-3.5 text-cyan-400" />
            <span>{t('nav.language', 'Language')}</span>
          </div>
          <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/80 px-1.5 py-0.5 rounded border border-cyan-800/70 uppercase">
            i18n
          </span>
        </div>

        {/* Primary Language Toggle Pills (English & Hindi) */}
        <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-900 border border-slate-800">
          <button
            type="button"
            onClick={() => setCurrentLanguage('en')}
            className={`py-1.5 px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
              currentLanguage === 'en'
                ? 'bg-cyan-600 text-white shadow-sm shadow-cyan-950'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <span>🇬🇧</span>
            <span>English</span>
          </button>

          <button
            type="button"
            onClick={() => setCurrentLanguage('hi')}
            className={`py-1.5 px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
              currentLanguage === 'hi'
                ? 'bg-gradient-to-r from-amber-600 to-orange-600 text-white shadow-sm shadow-orange-950'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <span>🇮🇳</span>
            <span>हिन्दी</span>
          </button>
        </div>

        {/* Additional Crisis Area Languages Dropdown Toggle */}
        <div className="mt-1.5">
          <button
            type="button"
            onClick={() => setIsMoreLanguagesOpen(!isMoreLanguagesOpen)}
            className="w-full flex items-center justify-between px-2 py-1 rounded-lg text-[11px] text-slate-400 hover:text-slate-200 hover:bg-slate-900 transition-colors"
          >
            <div className="flex items-center gap-1">
              <Globe className="w-3 h-3 text-slate-500" />
              <span>More crisis languages</span>
            </div>
            {isMoreLanguagesOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>

          {isMoreLanguagesOpen && (
            <div className="mt-1 p-1 max-h-36 overflow-y-auto rounded-xl bg-slate-900 border border-slate-800 space-y-0.5 animate-in fade-in">
              {AVAILABLE_LANGUAGES.map(lang => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => {
                    setCurrentLanguage(lang.code as SupportedLanguage);
                    setIsMoreLanguagesOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-2 py-1 rounded-lg text-[11px] text-left transition-colors ${
                    currentLanguage === lang.code
                      ? 'bg-cyan-950 text-cyan-300 font-bold border border-cyan-800'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-1.5 truncate">
                    <span>{lang.flag}</span>
                    <span className="truncate">{lang.nativeName}</span>
                    <span className="text-[9px] text-slate-500">({lang.name})</span>
                  </div>
                  {currentLanguage === lang.code && <Check className="w-3 h-3 text-cyan-400 shrink-0" />}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Citizen Report Quick Trigger */}
      <div className="p-3 border-t border-slate-800 bg-slate-900/40">
        <button
          onClick={() => setIsCitizenModalOpen(true)}
          className="w-full py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-cyan-300 text-xs font-bold flex items-center justify-center gap-2 transition-colors shadow-sm"
        >
          <PlusCircle className="w-4 h-4 text-cyan-400" />
          <span>{t('nav.report_incident', 'Report Incident')}</span>
        </button>

        <div className="mt-2 text-[10px] text-center text-slate-500 font-mono">
          TERRA GUARD v3.0.0 (UNDRR/WMO)
        </div>
      </div>
    </aside>
  );
};
