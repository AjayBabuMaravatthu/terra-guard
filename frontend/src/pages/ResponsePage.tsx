import React from 'react';
import { useSentinel } from '../context/SentinelContext';
import { ResponsePriorityList } from '../features/response/ResponsePriorityList';
import { RoadConnectivityView } from '../features/response/RoadConnectivityView';
import { AlertCenter } from '../features/alerts/AlertCenter';
import { CriticalAlertBanner } from '../features/alerts/CriticalAlertBanner';
import { LifeBuoy } from 'lucide-react';

export const ResponsePage: React.FC = () => {
  const { priorities, roads, alerts } = useSentinel();

  return (
    <div className="space-y-6">
      
      {/* Broadcast Banner if active */}
      <CriticalAlertBanner />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <LifeBuoy className="w-5 h-5 text-cyan-400" />
            <span>Emergency Operations & Resource Dispatch</span>
          </h2>
          <p className="text-xs text-slate-400">
            Multi-tier prioritization, critical transport corridor status, and civil defense warning coordination
          </p>
        </div>
      </div>

      {/* Top Section: Prioritization Matrix */}
      <ResponsePriorityList priorities={priorities} />

      {/* Strategic Road Corridors & Alternate Routes */}
      <RoadConnectivityView roads={roads} />

      {/* Early-Warning Broadcasts */}
      <AlertCenter alerts={alerts} />

    </div>
  );
};
