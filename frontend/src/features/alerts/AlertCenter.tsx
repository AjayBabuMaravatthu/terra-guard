import React from 'react';
import { AlertData } from '../../types';
import { RiskBadge } from '../../components/common/RiskBadge';
import { useSentinel } from '../../context/SentinelContext';
import { Bell, ShieldAlert, CheckCircle2, Clock, MapPin, Send, AlertTriangle } from 'lucide-react';

interface AlertCenterProps {
  alerts: AlertData[];
}

export const AlertCenter: React.FC<AlertCenterProps> = ({ alerts }) => {
  const { currentLanguage, updateAlertStatus } = useSentinel();

  return (
    <div className="bg-slate-900/80 rounded-xl border border-slate-800 p-4 lg:p-5 shadow-xl">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-red-950/80 border border-red-500/40 flex items-center justify-center text-red-400">
            <Bell className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white tracking-tight">
              Disaster Early-Warning Broadcasts
            </h3>
            <p className="text-xs text-slate-400">
              Active community alerts, multi-lingual hazard warnings, and emergency response directives
            </p>
          </div>
        </div>
        <span className="text-xs font-mono text-slate-400 bg-slate-800 px-2.5 py-1 rounded">
          {alerts.length} Warnings Recorded
        </span>
      </div>

      <div className="space-y-3">
        {alerts.map((alert) => {
          const localized = alert.translations?.[currentLanguage] || alert.translations?.en || {
            title: alert.title,
            message: alert.title,
          };
          const isCritical = alert.severity === 'CRITICAL';
          const isActive = alert.status === 'ACTIVE';

          return (
            <div
              key={alert.id}
              className={`p-4 rounded-xl border transition-all ${
                isCritical && isActive
                  ? 'bg-red-950/50 border-red-600 shadow-md shadow-red-950/30'
                  : 'bg-slate-950/70 border-slate-800'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/60 pb-2.5 mb-2.5">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-xs text-slate-400">{alert.id}</span>
                  <RiskBadge level={alert.severity} showScore={alert.riskScore} size="sm" />
                  <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                    alert.status === 'ACTIVE' ? 'bg-red-600 text-white' :
                    alert.status === 'ACKNOWLEDGED' ? 'bg-amber-950 text-amber-300 border border-amber-700' :
                    alert.status === 'DISPATCHED' ? 'bg-cyan-950 text-cyan-300 border border-cyan-700' :
                    'bg-emerald-950 text-emerald-300 border border-emerald-700'
                  }`}>
                    {alert.status}
                  </span>
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-400 font-mono">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Forecast: <strong className="text-amber-300">{alert.forecastWindow}</strong></span>
                </div>
              </div>

              <div className="space-y-1.5 mb-3">
                <h4 className="text-sm font-bold text-white tracking-tight">
                  {localized.title}
                </h4>
                <p className="text-xs text-slate-300 leading-relaxed font-sans">
                  {localized.message}
                </p>
              </div>

              {/* Recommendations */}
              {alert.recommendations && alert.recommendations.length > 0 && (
                <div className="bg-slate-900 p-2.5 rounded-lg border border-slate-800 text-xs mb-3">
                  <span className="text-[10px] font-mono font-bold text-slate-400 uppercase block mb-1">
                    Emergency Directives:
                  </span>
                  <ul className="list-disc list-inside text-slate-300 text-xs space-y-0.5">
                    {alert.recommendations.map((rec, i) => (
                      <li key={i}>{rec}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-2 pt-1">
                {alert.status === 'ACTIVE' && (
                  <button
                    onClick={() => updateAlertStatus(alert.id, 'ACKNOWLEDGED')}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 cursor-pointer"
                  >
                    Acknowledge
                  </button>
                )}
                {alert.status !== 'DISPATCHED' && alert.status !== 'RESOLVED' && (
                  <button
                    onClick={() => updateAlertStatus(alert.id, 'DISPATCHED')}
                    className="px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold cursor-pointer"
                  >
                    Dispatch Team
                  </button>
                )}
                {alert.status !== 'RESOLVED' && (
                  <button
                    onClick={() => updateAlertStatus(alert.id, 'RESOLVED')}
                    className="px-3 py-1.5 rounded-lg bg-emerald-900/60 hover:bg-emerald-800 text-emerald-200 text-xs font-bold border border-emerald-700 cursor-pointer"
                  >
                    Mark Resolved
                  </button>
                )}
              </div>

            </div>
          );
        })}
      </div>
    </div>
  );
};
