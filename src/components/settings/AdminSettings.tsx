import React from 'react';
import { 
  Settings, 
  Sliders, 
  ShieldAlert, 
  Save, 
  RotateCcw, 
  CheckCircle2, 
  Bell, 
  Wifi, 
  Database,
  Radio
} from 'lucide-react';
import { useSentinel } from '../../context/SentinelContext';

export const AdminSettings: React.FC = () => {
  const { adminSettings, updateAdminSettings } = useSentinel();

  const handleResetDefaults = () => {
    updateAdminSettings({
      criticalThreshold: 70,
      highThreshold: 50,
      moderateThreshold: 30,
      autoSimSpeedMs: 2500,
      smsBroadcastEnabled: true,
      sirenAudioEnabled: true
    });
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-slate-950 border border-slate-800 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs uppercase font-mono px-2 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-800 font-bold">
              System Configuration
            </span>
            <span className="text-xs text-slate-400 font-mono">SDMA Superadmin Console</span>
          </div>
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <Settings className="w-6 h-6 text-cyan-400" />
            <span>Operational Thresholds & Algorithm Parameters</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Calibrate disaster trigger thresholds, automated siren sensitivity, and emergency gateway parameters.
          </p>
        </div>

        <button
          onClick={handleResetDefaults}
          className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 font-bold text-xs flex items-center gap-2 transition-colors"
        >
          <RotateCcw className="w-4 h-4 text-slate-400" />
          <span>Reset Defaults</span>
        </button>
      </div>

      {/* Threshold Sliders */}
      <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-5">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
          <Sliders className="w-4 h-4 text-cyan-400" />
          <span>AI Risk Score Escalation Thresholds</span>
        </h3>

        <div className="space-y-5 text-xs">
          
          {/* Critical Threshold */}
          <div className="space-y-1.5 p-4 rounded-xl bg-rose-950/20 border border-rose-800/40">
            <div className="flex items-center justify-between">
              <span className="font-bold text-rose-300">
                Critical (Red Alert) Threshold
              </span>
              <span className="font-mono font-bold text-rose-400 text-sm">
                &ge; {adminSettings.criticalThreshold} / 100
              </span>
            </div>
            <input
              type="range"
              min="60"
              max="90"
              value={adminSettings.criticalThreshold}
              onChange={(e) => updateAdminSettings({ criticalThreshold: Number(e.target.value) })}
              className="w-full accent-rose-500 bg-slate-950 rounded-lg cursor-pointer"
            />
            <p className="text-[11px] text-slate-400">
              Triggers automated CAP emergency broadcast sirens, multi-language SMS alerts, and NDRF deployment recommendations.
            </p>
          </div>

          {/* High Threshold */}
          <div className="space-y-1.5 p-4 rounded-xl bg-orange-950/20 border border-orange-800/40">
            <div className="flex items-center justify-between">
              <span className="font-bold text-orange-300">
                High Risk (Orange Warning) Threshold
              </span>
              <span className="font-mono font-bold text-orange-400 text-sm">
                &ge; {adminSettings.highThreshold} / 100
              </span>
            </div>
            <input
              type="range"
              min="40"
              max="65"
              value={adminSettings.highThreshold}
              onChange={(e) => updateAdminSettings({ highThreshold: Number(e.target.value) })}
              className="w-full accent-orange-500 bg-slate-950 rounded-lg cursor-pointer"
            />
            <p className="text-[11px] text-slate-400">
              Alerts BRO highway clearance teams and begins standby traffic restriction protocols.
            </p>
          </div>

          {/* Moderate Threshold */}
          <div className="space-y-1.5 p-4 rounded-xl bg-yellow-950/20 border border-yellow-800/40">
            <div className="flex items-center justify-between">
              <span className="font-bold text-yellow-300">
                Moderate Risk (Yellow Watch) Threshold
              </span>
              <span className="font-mono font-bold text-yellow-400 text-sm">
                &ge; {adminSettings.moderateThreshold} / 100
              </span>
            </div>
            <input
              type="range"
              min="20"
              max="45"
              value={adminSettings.moderateThreshold}
              onChange={(e) => updateAdminSettings({ moderateThreshold: Number(e.target.value) })}
              className="w-full accent-yellow-500 bg-slate-950 rounded-lg cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Broadcast & Simulation Toggles */}
      <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-4 text-xs">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
          <Radio className="w-4 h-4 text-cyan-400" />
          <span>Automated Broadcast & Gateway Channels</span>
        </h3>

        <div className="space-y-3">
          <label className="flex items-center justify-between p-3 rounded-xl bg-slate-950/70 border border-slate-800 cursor-pointer">
            <div>
              <span className="font-bold text-slate-200 block">SMS & Push Notification Gateway</span>
              <span className="text-slate-400 text-[11px]">Dispatch automated multilingual alerts to registered NER SIM cards</span>
            </div>
            <input
              type="checkbox"
              checked={adminSettings.smsBroadcastEnabled}
              onChange={(e) => updateAdminSettings({ smsBroadcastEnabled: e.target.checked })}
              className="w-4 h-4 accent-cyan-500 rounded cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between p-3 rounded-xl bg-slate-950/70 border border-slate-800 cursor-pointer">
            <div>
              <span className="font-bold text-slate-200 block">Synthesized Audio Siren</span>
              <span className="text-slate-400 text-[11px]">Enable browser Web Audio API siren synthesis on Critical Red Warnings</span>
            </div>
            <input
              type="checkbox"
              checked={adminSettings.sirenAudioEnabled}
              onChange={(e) => updateAdminSettings({ sirenAudioEnabled: e.target.checked })}
              className="w-4 h-4 accent-cyan-500 rounded cursor-pointer"
            />
          </label>
        </div>
      </div>
    </div>
  );
};
