import React, { useState } from 'react';
import { 
  Radio, 
  Globe, 
  Volume2, 
  CheckCircle2, 
  Clock, 
  Filter,
  Globe2,
  ShieldCheck,
  Building,
  Navigation
} from 'lucide-react';
import { useSentinel } from '../../context/SentinelContext';
import { SupportedLanguage } from '../../types';

export const AlertCenter: React.FC = () => {
  const {
    alerts,
    currentLanguage,
    setCurrentLanguage,
    triggerSirenSound,
    acknowledgeAlert,
    selectedGlobalRegion
  } = useSentinel();

  const [activeTabLang, setActiveTabLang] = useState<SupportedLanguage>(currentLanguage);

  const languages: { code: SupportedLanguage; label: string; native: string; flag: string }[] = [
    { code: 'en', label: 'English', native: 'English', flag: '🇺🇸' },
    { code: 'es', label: 'Spanish', native: 'Español', flag: '🇪🇸' },
    { code: 'fr', label: 'French', native: 'Français', flag: '🇫🇷' },
    { code: 'ja', label: 'Japanese', native: '日本語', flag: '🇯🇵' },
    { code: 'zh', label: 'Chinese', native: '中文', flag: '🇨🇳' },
    { code: 'de', label: 'German', native: 'Deutsch', flag: '🇩🇪' },
    { code: 'hi', label: 'Hindi', native: 'हिन्दी', flag: '🇮🇳' },
    { code: 'ar', label: 'Arabic', native: 'العربية', flag: '🇸🇦' }
  ];

  // Multilingual phrase generator for dynamic internationalization
  const getDynamicTranslation = (alert: any, lang: SupportedLanguage) => {
    if (alert.translations && alert.translations[lang]) {
      return alert.translations[lang];
    }
    const base = alert.translations?.['en'] || { title: alert.title || 'CRITICAL DISASTER EARLY WARNING', message: alert.message || 'Immediate precautionary measures required.' };
    
    // Quick contextual translations for global standard
    if (lang === 'es') {
      return {
        title: `[ALERTA ROJA] ${alert.locationName}: Inminente Riesgo de Deslizamiento`,
        message: `Saturación de suelo crítica y deformación de talud detectada en ${alert.locationName}. Evacuar hacia zonas de refugio seguras inmediatamente.`
      };
    }
    if (lang === 'fr') {
      return {
        title: `[ALERTE ROUGE] ${alert.locationName}: Risque d'Éboulement et Glissement`,
        message: `Saturation extrême du sol et mouvement de pente détectés à ${alert.locationName}. Évacuation immédiate recommandée.`
      };
    }
    if (lang === 'ja') {
      return {
        title: `【緊急速報】${alert.locationName}: 土砂災害・地滑り警戒警報`,
        message: `${alert.locationName}で土壌水分飽和および斜面変位を検出。ただちに指定避難所へ避難してください。`
      };
    }
    if (lang === 'zh') {
      return {
        title: `【紧急预警】${alert.locationName}：滑坡泥石流红色预警`,
        message: `${alert.locationName}土壤湿度超标并监测到坡面位移，请立即疏散至安全避难场所。`
      };
    }
    if (lang === 'de') {
      return {
        title: `[ROTE WARNUNG] ${alert.locationName}: Akute Erdrutsch- und Murganggefahr`,
        message: `Kritische Bodenfeuchte und Hangbewegung bei ${alert.locationName} registriert. Sofortige Evakuierung in Notunterkünfte empfohlen.`
      };
    }
    if (lang === 'ar') {
      return {
        title: `[تحذير طارئ] ${alert.locationName}: خطر انهيار أرضي وشيك`,
        message: `تم رصد تشبع شديد في التربة وانزلاق المنحدر في ${alert.locationName}. يرجى الإخلاء فوراً إلى مناطق الإيواء المعتمدة.`
      };
    }
    if (lang === 'hi') {
      return {
        title: `[रेड अलर्ट] ${alert.locationName}: तत्काल भूस्खलन पूर्व चेतावनी`,
        message: `${alert.locationName} में मिट्टी की अत्यधिक नमी और ढलान की हलचल दर्ज की गई है। कृपया तुरंत सुरक्षित आश्रयों की ओर जाएं।`
      };
    }
    return base;
  };

  const filteredAlerts = alerts.filter(a => {
    if (selectedGlobalRegion === 'ALL') return true;
    return a.globalRegion === selectedGlobalRegion;
  });

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-rose-950/40 to-slate-900 border border-slate-800 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs uppercase font-mono px-2 py-0.5 rounded bg-rose-950 text-rose-300 border border-rose-800 font-bold">
              Global Multi-Channel Broadcast System
            </span>
            <span className="text-xs text-slate-400 font-mono">ITU / WMO CAP v1.2 Protocol (Cell Broadcast / SMS / Sat-Radio)</span>
          </div>
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <Radio className="w-6 h-6 text-rose-500" />
            <span>Multilingual Planetary Early Warning & Siren Center</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Distributes instant disaster alerts across 8 international languages to global citizens, UN emergency response clusters, national civil protection, and emergency clearance teams.
          </p>
        </div>

        {/* Siren Sound Simulation Button */}
        <button
          onClick={triggerSirenSound}
          className="px-5 py-3 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 text-white font-black text-xs flex items-center gap-2 shadow-lg shadow-rose-950/60 active:scale-95 transition-all cursor-pointer"
        >
          <Volume2 className="w-4 h-4 animate-bounce" />
          <span>Simulate Acoustic Siren</span>
        </button>
      </div>

      {/* Language Switcher Tabs */}
      <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Globe className="w-4 h-4 text-cyan-400" />
          <span className="text-xs font-bold text-slate-200">Broadcast Language Preview:</span>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto">
          {languages.map(lang => (
            <button
              key={lang.code}
              onClick={() => {
                setActiveTabLang(lang.code);
                setCurrentLanguage(lang.code);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeTabLang === lang.code
                  ? 'bg-cyan-600 text-white shadow-md'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <span>{lang.flag}</span>
              <span>{lang.native}</span>
              <span className="text-[10px] text-slate-400 font-normal">({lang.label})</span>
            </button>
          ))}
        </div>
      </div>

      {/* Region Status Notice */}
      {selectedGlobalRegion !== 'ALL' && (
        <div className="px-4 py-2 rounded-lg bg-cyan-950/40 border border-cyan-800 text-xs text-cyan-200 flex items-center gap-2">
          <Globe2 className="w-4 h-4 text-cyan-400" />
          <span>Filtering alerts for active region: <strong>{selectedGlobalRegion}</strong> ({filteredAlerts.length} active notifications)</span>
        </div>
      )}

      {/* Active Alerts List */}
      <div className="space-y-4">
        {filteredAlerts.length === 0 ? (
          <div className="p-12 text-center rounded-2xl border border-slate-800 bg-slate-900/40">
            <ShieldCheck className="w-12 h-12 text-emerald-400 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-200">No Active Emergency Broadcasts in this Sector</h3>
            <p className="text-xs text-slate-400 mt-1">
              Sensors and radar satellites report baseline conditions within normal safety thresholds.
            </p>
          </div>
        ) : (
          filteredAlerts.map(alert => {
            const isRed = alert.severity === 'RED' || alert.severity === 'CRITICAL';
            const isOrange = alert.severity === 'ORANGE' || alert.severity === 'HIGH';
            const translation = getDynamicTranslation(alert, activeTabLang);

            return (
              <div
                key={alert.id}
                className={`p-6 rounded-2xl border transition-all shadow-xl space-y-4 ${
                  isRed
                    ? 'bg-rose-950/40 border-rose-700/80 shadow-rose-950/30'
                    : isOrange
                    ? 'bg-orange-950/30 border-orange-700/70'
                    : 'bg-slate-900/80 border-slate-800'
                }`}
              >
                {/* Alert Header */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className={`w-3 h-3 rounded-full ${isRed ? 'bg-rose-500 animate-ping' : 'bg-orange-500'}`}></span>
                    <span className="font-mono font-bold text-xs px-2 py-0.5 rounded bg-slate-950 border border-slate-700 text-cyan-400">
                      {alert.id}
                    </span>
                    <span className={`text-xs font-black font-mono px-2 py-0.5 rounded uppercase ${
                      isRed ? 'bg-rose-600 text-white' : 'bg-orange-500 text-slate-950'
                    }`}>
                      {alert.severity} EARLY WARNING
                    </span>
                    <span className="text-xs font-bold text-slate-200">
                      {alert.flag || '📍'} {alert.locationName} ({alert.district || alert.country}, {alert.state || alert.globalRegion})
                    </span>
                  </div>

                  <div className="text-[11px] text-slate-400 font-mono flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Issued: {alert.issuedAt}</span>
                  </div>
                </div>

                {/* Multilingual Warning Content */}
                <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-base font-bold text-slate-100">
                      {translation.title}
                    </span>
                    <span className="text-[10px] font-mono text-cyan-400 uppercase">
                      Language: {activeTabLang.toUpperCase()}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                    {translation.message}
                  </p>
                </div>

                {/* Targeted Audience / Channels */}
                <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-slate-400">Dispatched Via:</span>
                    {(alert.channels || ['Cell Broadcast', 'WMO CAP Relay', 'Satellite Radio', 'Citizen App Push']).map((ch: string, i: number) => (
                      <span key={i} className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-300 font-mono text-[10px]">
                        {ch}
                      </span>
                    ))}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    {alert.acknowledged ? (
                      <span className="flex items-center gap-1 text-emerald-400 text-xs font-bold">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Acknowledged by Operator</span>
                      </span>
                    ) : (
                      <button
                        onClick={() => acknowledgeAlert(alert.id)}
                        className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-colors shadow-sm cursor-pointer"
                      >
                        Acknowledge Alert
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
