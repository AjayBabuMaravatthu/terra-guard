import React from 'react';
import { useSentinel } from '../context/SentinelContext';
import { IncidentList } from '../features/incidents/IncidentList';
import { IncidentData } from '../types';
import { FileWarning, PlusCircle } from 'lucide-react';

export const IncidentsPage: React.FC = () => {
  const { incidents, openReportModal } = useSentinel();

  const verifiedCount = incidents.filter((i: IncidentData) => i.status === 'VERIFIED').length;
  const dispatchedCount = incidents.filter((i: IncidentData) => i.status === 'DISPATCHED').length;
  const resolvedCount = incidents.filter((i: IncidentData) => i.status === 'RESOLVED').length;

  return (
    <div className="space-y-6">
      
      {/* Header with KPI chips & Report Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-3">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <FileWarning className="w-5 h-5 text-amber-400" />
            <span>Incident Management & Ground Verification</span>
          </h2>
          <p className="text-xs text-slate-400">
            Field responder reports, citizen hazard alerts, and multi-agency response workflows
          </p>
        </div>

        <button
          onClick={openReportModal}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow-lg shadow-red-950 transition-all cursor-pointer shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          <span>SUBMIT NEW REPORT</span>
        </button>
      </div>

      {/* Stats Summary Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 text-center">
          <div className="text-[10px] font-mono uppercase text-slate-400">Total Reports</div>
          <div className="text-xl font-black text-white font-mono mt-0.5">{incidents.length}</div>
        </div>
        <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 text-center">
          <div className="text-[10px] font-mono uppercase text-slate-400">Verified By NDRF</div>
          <div className="text-xl font-black text-amber-300 font-mono mt-0.5">{verifiedCount}</div>
        </div>
        <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 text-center">
          <div className="text-[10px] font-mono uppercase text-slate-400">Units Dispatched</div>
          <div className="text-xl font-black text-red-400 font-mono mt-0.5">{dispatchedCount}</div>
        </div>
        <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 text-center">
          <div className="text-[10px] font-mono uppercase text-slate-400">Resolved / Cleared</div>
          <div className="text-xl font-black text-emerald-400 font-mono mt-0.5">{resolvedCount}</div>
        </div>
      </div>

      {/* Main Incident List Table */}
      <IncidentList incidents={incidents} />

    </div>
  );
};
