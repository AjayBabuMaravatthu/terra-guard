import React from 'react';
import { ResponsePriority } from '../../types';
import { RiskBadge, RoadStatusBadge } from '../../components/common/RiskBadge';
import { ShieldAlert, Users, Navigation, AlertTriangle } from 'lucide-react';

interface ResponsePriorityListProps {
  priorities: ResponsePriority[];
}

export const ResponsePriorityList: React.FC<ResponsePriorityListProps> = ({ priorities }) => {
  return (
    <div className="bg-slate-900/80 rounded-xl border border-slate-800 p-4 lg:p-5 shadow-xl">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
        <div>
          <h3 className="text-base font-bold text-white tracking-tight flex items-center gap-2 font-display">
            <ShieldAlert className="w-4 h-4 text-red-400" />
            <span>Emergency Response Priority Matrix</span>
          </h3>
          <p className="text-xs text-slate-400">
            Automated ranking by Risk Score + Road Severance + Population Density
          </p>
        </div>
        <span className="text-[11px] font-mono text-cyan-400 font-semibold px-2 py-0.5 rounded bg-cyan-950/80 border border-cyan-800">
          AUTO-RANKED
        </span>
      </div>

      <div className="space-y-3">
        {priorities.map((item, index) => {
          const isTopPriority = index === 0;

          return (
            <div
              key={item.id}
              className={`p-4 rounded-xl border transition-all ${
                isTopPriority
                  ? 'bg-gradient-to-r from-red-950/70 via-slate-900 to-slate-900 border-red-600/70 shadow-lg shadow-red-950/30'
                  : 'bg-slate-950/70 border-slate-800/80 hover:border-slate-700'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2.5">
                  <span className={`px-2.5 py-0.5 rounded text-xs font-mono font-black tracking-wider ${
                    isTopPriority ? 'bg-red-600 text-white shadow-xs' : 'bg-slate-800 text-slate-300'
                  }`}>
                    PRIORITY {item.rank}
                  </span>
                  <h4 className="text-sm font-bold text-white">
                    {item.villageName} <span className="text-xs text-slate-400 font-normal">({item.district})</span>
                  </h4>
                </div>

                <div className="flex items-center gap-2">
                  <RiskBadge level={item.riskScore >= 70 ? 'CRITICAL' : item.riskScore >= 50 ? 'HIGH' : 'MODERATE'} showScore={item.riskScore} size="sm" />
                  <RoadStatusBadge status={item.roadStatus} />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-2 border-t border-slate-800/60 mt-2">
                <div className="flex items-center gap-1.5 text-slate-400">
                  <Users className="w-3.5 h-3.5 text-slate-400" />
                  <span>Population Affected: <strong className="text-slate-200">{item.populationAffected.toLocaleString()}</strong></span>
                </div>
                <div className="flex items-center gap-1.5 text-amber-300 font-medium">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                  <span>Action: {item.recommendedAction}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
