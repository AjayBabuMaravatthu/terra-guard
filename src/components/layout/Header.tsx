import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, 
  Wifi, 
  WifiOff, 
  Globe, 
  Bot, 
  Bell, 
  Sparkles, 
  RefreshCw, 
  CloudRain, 
  Play, 
  X,
  AlertCircle,
  Radio,
  CheckCircle2,
  ExternalLink,
  ChevronDown,
  Gauge,
  Layers,
  Mic,
  User,
  LogIn,
  LogOut,
  Smartphone,
  ShieldCheck
} from 'lucide-react';
import { useSentinel } from '../../context/SentinelContext';
import { SupportedLanguage, GlobalRegion, UnitSystem } from '../../types';

export const Header: React.FC = () => {
  const {
    currentLanguage,
    setCurrentLanguage,
    selectedGlobalRegion,
    setSelectedGlobalRegion,
    unitSystem,
    setUnitSystem,
    isOfflineMode,
    toggleOfflineMode,
    pendingOfflineReports,
    storedOfflineAlerts,
    syncOfflineData,
    lastSyncTime,
    notifications,
    dismissNotification,
    isAiAssistantOpen,
    setIsAiAssistantOpen,
    isVoiceAssistantOpen,
    setIsVoiceAssistantOpen,
    startGuidedDemo,
    activeAlertsCount,
    criticalZonesCount,
    simulationStage,
    weather,
    setCurrentView,
    currentUser,
    openAuthModal,
    logoutUser
  } = useSentinel();

  const [utcTimeString, setUtcTimeString] = useState<string>('');
  const [isNotifOpen, setIsNotifOpen] = useState<boolean>(false);
  const [isLangOpen, setIsLangOpen] = useState<boolean>(false);
  const [isRegionOpen, setIsRegionOpen] = useState<boolean>(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState<boolean>(false);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setUtcTimeString(now.toUTCString().slice(17, 22) + ' UTC');
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const languages: { code: SupportedLanguage; label: string; native: string; flag: string }[] = [
    { code: 'en', label: 'English', native: 'English', flag: '🌐' },
    { code: 'es', label: 'Spanish', native: 'Español', flag: '🇪🇸' },
    { code: 'fr', label: 'French', native: 'Français', flag: '🇫🇷' },
    { code: 'ja', label: 'Japanese', native: '日本語', flag: '🇯🇵' },
    { code: 'de', label: 'German', native: 'Deutsch', flag: '🇩🇪' },
    { code: 'hi', label: 'Hindi', native: 'हिन्दी', flag: '🇮🇳' },
    { code: 'sw', label: 'Swahili', native: 'Kiswahili', flag: '🇰🇪' },
    { code: 'ne', label: 'Nepali', native: 'नेपाली', flag: '🇳🇵' }
  ];

  const regions: { key: GlobalRegion; label: string; flag: string; hotspot: string }[] = [
    { key: 'ALL', label: 'All Global Hotspots', flag: '🌐', hotspot: 'Worldwide' },
    { key: 'ALPS', label: 'European Alps', flag: '🇨🇭', hotspot: 'Switzerland / France / Italy' },
    { key: 'ANDES', label: 'Andes Cordillera', flag: '🇵🇪', hotspot: 'Peru / Chile / Colombia' },
    { key: 'HIMALAYAS', label: 'Himalayas & Karakoram', flag: '🇮🇳', hotspot: 'India / Nepal / Bhutan' },
    { key: 'RING_OF_FIRE', label: 'Pacific Ring of Fire', flag: '🇯🇵', hotspot: 'Japan / Indonesia / Philippines' },
    { key: 'NORTH_AMERICA', label: 'Pacific Coast & Rockies', flag: '🇺🇸', hotspot: 'USA / Canada' },
    { key: 'AFRICAN_RIFT', label: 'East African Rift', flag: '🇺🇬', hotspot: 'Uganda / Kenya / DRC' }
  ];

  const currentRegionObj = regions.find(r => r.key === selectedGlobalRegion) || regions[0];

  return (
    <header className="sticky top-0 z-40 w-full bg-slate-950/90 backdrop-blur-md border-b border-slate-800 text-slate-100">
      <div className="max-w-[1920px] mx-auto px-3 sm:px-4 lg:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4">
        
        {/* Left Branding & Status Indicators */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button 
            onClick={() => setCurrentView('landing')}
            className="flex items-center gap-2.5 text-left group"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-500 via-blue-600 to-indigo-700 flex items-center justify-center shadow-lg shadow-cyan-500/20 ring-1 ring-cyan-400/40">
              <ShieldAlert className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-base tracking-tight text-white group-hover:text-cyan-300 transition-colors">
                  TERRA GUARD
                </span>
                <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-800/80 font-bold hidden xs:inline-block">
                  UNDRR / WMO
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-medium hidden md:block">
                Global Early Warning & Multi-Hazard Terrain Intelligence Network
              </p>
            </div>
          </button>

          {/* Real-time Disaster Stage Indicator */}
          {simulationStage > 1 && (
            <div className="hidden xl:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-950/80 border border-rose-700/80 text-[11px] text-rose-300 font-medium animate-pulse">
              <Radio className="w-3.5 h-3.5 text-rose-400" />
              <span>Simulation Stage {simulationStage}: {simulationStage === 4 ? 'CRITICAL EARLY WARNING' : simulationStage === 3 ? 'EXTREME PRECIPITATION' : 'SURGE'}</span>
            </div>
          )}
        </div>

        {/* Center Global Region Filter & Live Weather Quick Monitor */}
        <div className="hidden lg:flex items-center gap-3 text-xs">
          {/* Global Region Switcher */}
          <div className="relative">
            <button
              onClick={() => setIsRegionOpen(!isRegionOpen)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-cyan-300 transition-colors"
            >
              <span>{currentRegionObj.flag}</span>
              <span className="max-w-[140px] truncate">{currentRegionObj.label}</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {isRegionOpen && (
              <div className="absolute left-0 mt-1 w-64 rounded-xl bg-slate-900 border border-slate-700 shadow-2xl p-1.5 z-50 animate-in fade-in">
                <div className="text-[10px] text-slate-400 uppercase font-mono px-2.5 py-1.5 border-b border-slate-800 flex items-center justify-between">
                  <span>Filter Hotspot Region</span>
                  <Globe className="w-3 h-3 text-cyan-400" />
                </div>
                <div className="space-y-0.5 mt-1">
                  {regions.map(reg => (
                    <button
                      key={reg.key}
                      onClick={() => {
                        setSelectedGlobalRegion(reg.key);
                        setIsRegionOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-xs transition-colors text-left ${
                        selectedGlobalRegion === reg.key
                          ? 'bg-cyan-600 text-white font-bold'
                          : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-base">{reg.flag}</span>
                        <div>
                          <div className="font-semibold">{reg.label}</div>
                          <div className="text-[10px] opacity-75">{reg.hotspot}</div>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Live Doppler Weather */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900/90 border border-slate-800">
            <CloudRain className="w-4 h-4 text-cyan-400" />
            <div>
              <span className="text-slate-400 text-[10px] block">Global GPM Radar</span>
              <span className="font-mono font-bold text-slate-200">
                {unitSystem === 'METRIC' ? `${weather.rainfallCurrentMm} mm/24h` : `${(weather.rainfallCurrentMm / 25.4).toFixed(1)} in/24h`}
              </span>
            </div>
          </div>

          {/* UTC Clock */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900/90 border border-slate-800 font-mono text-slate-300">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
            <span className="text-slate-200 font-bold">{utcTimeString}</span>
          </div>
        </div>

        {/* Right Action Tools & Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          
          {/* Unit System Toggle (Metric / Imperial) */}
          <button
            onClick={() => setUnitSystem(unitSystem === 'METRIC' ? 'IMPERIAL' : 'METRIC')}
            className="flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-mono font-bold text-slate-300 transition-colors"
            title={`Current unit: ${unitSystem}. Click to toggle Metric (mm/km/°C) or Imperial (in/mi/°F)`}
          >
            <Gauge className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden sm:inline">{unitSystem === 'METRIC' ? 'SI (km/mm)' : 'US (mi/in)'}</span>
          </button>

          {/* 1-Click Guided Demo Button */}
          <button
            onClick={startGuidedDemo}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-bold shadow-lg shadow-cyan-900/30 transition-all active:scale-95"
            title="Start Interactive Global Disaster Simulation & Tour"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span className="hidden sm:inline">Guided Demo</span>
          </button>

          {/* Multilingual Selector */}
          <div className="relative">
            <button
              onClick={() => setIsLangOpen(!isLangOpen)}
              className="flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs text-slate-200 font-medium transition-colors"
            >
              <Globe className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden sm:inline">{languages.find(l => l.code === currentLanguage)?.native}</span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>

            {isLangOpen && (
              <div className="absolute right-0 mt-1 w-48 rounded-xl bg-slate-900 border border-slate-700 shadow-2xl p-1.5 z-50 animate-in fade-in">
                <div className="text-[10px] text-slate-400 uppercase font-mono px-2 py-1 border-b border-slate-800">
                  Global Alert Languages
                </div>
                <div className="max-h-64 overflow-y-auto mt-1 space-y-0.5">
                  {languages.map(lang => (
                    <button
                      key={lang.code}
                      onClick={() => {
                        setCurrentLanguage(lang.code);
                        setIsLangOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-colors ${
                        currentLanguage === lang.code
                          ? 'bg-cyan-600 text-white font-bold'
                          : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      <div className="flex items-center gap-1.5">
                        <span>{lang.flag}</span>
                        <span>{lang.native}</span>
                      </div>
                      <span className="text-[10px] text-slate-400 font-mono">({lang.label})</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Offline / Online Network Mode Toggle */}
          <div className="relative">
            <button
              onClick={toggleOfflineMode}
              className={`flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 rounded-lg border text-xs font-semibold transition-all ${
                isOfflineMode
                  ? 'bg-amber-950/80 border-amber-600 text-amber-300 animate-pulse'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
              }`}
              title="Toggle Low-Network / Field Offline Cache Mode"
            >
              {isOfflineMode ? (
                <>
                  <WifiOff className="w-3.5 h-3.5 text-amber-400" />
                  <span className="hidden md:inline">Offline Mode</span>
                </>
              ) : (
                <>
                  <Wifi className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="hidden md:inline">Connected</span>
                </>
              )}
            </button>
          </div>

          {/* If Offline, Show Sync Button */}
          {isOfflineMode && (
            <button
              onClick={syncOfflineData}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold shadow-md transition-colors"
              title={`Sync ${pendingOfflineReports} pending reports and ${storedOfflineAlerts} alerts`}
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span className="text-[11px]">Sync ({pendingOfflineReports})</span>
            </button>
          )}

          {/* Notifications Dropdown */}
          <div className="relative">
            <button
              onClick={() => setIsNotifOpen(!isNotifOpen)}
              className="relative p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 transition-colors"
              title="Emergency Notifications"
            >
              <Bell className="w-4 h-4 text-slate-300" />
              {notifications.length > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-600 text-white text-[9px] font-bold flex items-center justify-center ring-2 ring-slate-950">
                  {notifications.length}
                </span>
              )}
            </button>

            {isNotifOpen && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-slate-900/98 backdrop-blur-xl border border-slate-700 shadow-2xl p-4 z-50 animate-in fade-in">
                <div className="flex items-center justify-between pb-2 mb-3 border-b border-slate-800">
                  <div className="flex items-center gap-2 font-bold text-slate-100 text-sm">
                    <Radio className="w-4 h-4 text-rose-500" />
                    <span>Global Early Warning Feed</span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono">CAP / WMO / SAT-BROADCAST</span>
                </div>

                <div className="space-y-2.5 max-h-72 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="text-center py-6 text-xs text-slate-500">
                      No active emergency alerts in feed
                    </div>
                  ) : (
                    notifications.map(notif => (
                      <div
                        key={notif.id}
                        className={`p-3 rounded-xl border text-xs relative ${
                          notif.severity === 'CRITICAL'
                            ? 'bg-rose-950/60 border-rose-800/80 text-rose-200'
                            : notif.severity === 'HIGH'
                            ? 'bg-amber-950/60 border-amber-800/80 text-amber-200'
                            : 'bg-slate-800/80 border-slate-700 text-slate-200'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-slate-900 border border-slate-700 font-bold">
                            {notif.recipientLabel} ({notif.channel})
                          </span>
                          <button
                            onClick={() => dismissNotification(notif.id)}
                            className="text-slate-400 hover:text-white p-0.5"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="font-bold text-slate-100">{notif.title}</div>
                        <p className="text-[11px] text-slate-300 mt-1 leading-snug">{notif.message}</p>
                        <div className="text-[9px] text-slate-400 mt-1.5 text-right">{notif.timestamp}</div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Live Voice Assistant Trigger */}
          <button
            onClick={() => setIsVoiceAssistantOpen(true)}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-gradient-to-r from-rose-900/60 to-red-900/60 hover:from-rose-800 hover:to-red-800 border border-rose-600/80 text-rose-200 text-xs font-bold shadow-md shadow-rose-950/40 transition-all hover:scale-105 active:scale-95"
            title="Speak with TERRA GUARD AI Voice Assistant"
          >
            <Mic className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
            <span className="hidden sm:inline">Voice AI</span>
          </button>

          {/* Operations Assistant Floating Trigger */}
          <button
            onClick={() => setIsAiAssistantOpen(!isAiAssistantOpen)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              isAiAssistantOpen
                ? 'bg-cyan-500 text-slate-950 shadow-lg shadow-cyan-500/30 ring-2 ring-cyan-300'
                : 'bg-slate-900 hover:bg-slate-800 border border-cyan-500/40 text-cyan-300 hover:text-white'
            }`}
          >
            <Bot className="w-4 h-4 text-cyan-400" />
            <span className="hidden sm:inline">TERRA ASSISTANT</span>
          </button>

          {/* User Authentication / Profile Menu */}
          <div className="relative">
            {currentUser ? (
              <div>
                <button
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="flex items-center gap-2 pl-2 pr-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs text-slate-200 transition-colors"
                >
                  <span className="text-base leading-none">{currentUser.countryFlag}</span>
                  <div className="text-left hidden xl:block">
                    <div className="font-bold text-white leading-tight truncate max-w-[110px]">{currentUser.fullName}</div>
                    <div className="text-[10px] text-cyan-400 font-mono leading-tight">{currentUser.phoneCountryCode} {currentUser.phoneNumber.slice(-4)}</div>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {isUserMenuOpen && (
                  <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl p-3 z-50 animate-in fade-in space-y-2.5">
                    <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="font-bold text-white text-xs block">{currentUser.fullName}</span>
                          <span className="text-[10px] text-cyan-400 font-mono">@{currentUser.username || 'commander'}</span>
                        </div>
                        <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-cyan-950 border border-cyan-800 text-cyan-300">
                          {currentUser.role.replace('_', ' ')}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-300 font-mono truncate">
                        {currentUser.email}
                      </div>
                      <div className="text-[11px] text-slate-400 font-mono flex items-center gap-1.5">
                        <Smartphone className="w-3 h-3 text-cyan-400" />
                        <span>{currentUser.countryFlag} {currentUser.phoneCountryCode} {currentUser.phoneNumber}</span>
                      </div>
                      <div className="text-[10px] text-slate-400 truncate">
                        {currentUser.organization}
                      </div>
                      <div className="text-[10px] text-emerald-400 flex items-center gap-1 pt-1">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>OTP Verified Account</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <button
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          openAuthModal('LOGIN');
                        }}
                        className="text-[11px] text-cyan-400 hover:text-cyan-300 font-semibold"
                      >
                        Switch Account
                      </button>

                      <button
                        onClick={() => {
                          logoutUser();
                          setIsUserMenuOpen(false);
                        }}
                        className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-950/80 hover:bg-rose-900 border border-rose-700 text-rose-300 text-xs font-semibold transition-colors"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => openAuthModal('LOGIN')}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs shadow-md shadow-cyan-950/50 transition-all"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Sign In</span>
                </button>
                <button
                  onClick={() => openAuthModal('SIGNUP')}
                  className="hidden md:flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white font-semibold text-xs transition-colors"
                >
                  <span>Register</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
