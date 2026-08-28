import React from 'react';
import { RoadData } from '../../types';
import { RoadStatusBadge, RiskBadge } from '../../components/common/RiskBadge';
import { Route, Navigation, AlertCircle, CheckCircle2, ArrowRight } from 'lucide-react';

interface RoadConnectivityViewProps {
  roads: RoadData[];
}

export const RoadConnectivityView: React.FC<RoadConnectivityViewProps> = ({ roads }) => {
  return (
    <div className="bg-slate-900/80 rounded-xl border border-slate-800 p-4 lg:p-5 shadow-xl">
      
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3 mb-4">
        <div>
          <h3 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
            <Route className="w-4 h-4 text-cyan-400" />
            <span>North East Strategic Highway Corridors</span>
          </h3>
          <p className="text-xs text-slate-400">
            Real-time highway accessibility and automated rerouting pathways
          </p>
        </div>
        <span className="text-[10px] font-mono text-slate-400 px-2 py-0.5 rounded bg-slate-800 border border-slate-700">
          PROTOTYPE ROUTE RECOMMENDATION
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {roads.map((road) => {
          const isBlocked = road.status === 'BLOCKED';
          const isPartial = road.status === 'PARTIALLY_BLOCKED';

          return (
            <div
              key={road.id}
              className={`p-3.5 rounded-xl border transition-all ${
                isBlocked
                  ? 'bg-red-950/40 border-red-800/80 shadow-md shadow-red-950/20'
                  : isPartial
                  ? 'bg-amber-950/30 border-amber-800/70'
                  : 'bg-slate-950/60 border-slate-800/80'
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded text-xs font-mono font-bold bg-slate-800 text-cyan-300 border border-slate-700">
                    {road.code}
                  </span>
                  <span className="text-xs font-semibold text-slate-200 truncate">{road.name}</span>
                </div>
                <RoadStatusBadge status={road.status} />
              </div>

              {/* Alternative Route if blocked or partially blocked */}
              {road.alternateRoute && (
                <div className="mt-2.5 p-2 rounded-lg bg-slate-900 border border-slate-800 text-xs">
                  <div className="flex items-center gap-1 text-[11px] font-mono font-bold text-amber-300 mb-0.5">
                    <Navigation className="w-3 h-3" />
                    <span>Suggested Alternate Route</span>
                  </div>
                  <p className="text-slate-300 text-[11px] font-sans flex items-center gap-1.5">
                    <ArrowRight className="w-3 h-3 text-cyan-400 shrink-0" />
                    <span>{road.alternateRoute}</span>
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>

    </div>
  );
};
