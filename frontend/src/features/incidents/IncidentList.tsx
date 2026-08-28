import React, { useState } from 'react';
import { IncidentData, IncidentStatus } from '../../types';
import { RiskBadge } from '../../components/common/RiskBadge';
import { useSentinel } from '../../context/SentinelContext';
import { FileText, CheckCircle, Clock, ShieldAlert, Sparkles, Filter, ChevronRight, X } from 'lucide-react';

interface IncidentListProps {
  incidents: IncidentData[];
  onSelectIncident?: (incident: IncidentData) => void;
}

export const IncidentList: React.FC<IncidentListProps> = ({ incidents, onSelectIncident }) => {
  const { updateIncidentStatus } = useSentinel();
  const [selectedInc, setSelectedInc] = useState<IncidentData | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  const filtered = statusFilter === 'ALL'
    ? incidents
    : incidents.filter(i => i.status === statusFilter);

  const getStatusBadge = (status: IncidentStatus) => {
    switch (status) {
      case 'NEW':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold font-mono bg-blue-950 text-blue-300 border border-blue-700">NEW</span>;
      case 'VERIFYING':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold font-mono bg-purple-950 text-purple-300 border border-purple-700">VERIFYING</span>;
      case 'VERIFIED':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold font-mono bg-amber-950 text-amber-300 border border-amber-700">VERIFIED</span>;
      case 'DISPATCHED':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold font-mono bg-red-950 text-red-300 border border-red-700">DISPATCHED</span>;
      case 'RESOLVED':
        return <span className="px-2 py-0.5 rounded text-[10px] font-bold font-mono bg-emerald-950 text-emerald-300 border border-emerald-700">RESOLVED</span>;
    }
  };

  const handleRowClick = (inc: IncidentData) => {
    setSelectedInc(inc);
    if (onSelectIncident) onSelectIncident(inc);
  };

  return (
    <div className="bg-slate-900/80 rounded-xl border border-slate-800 p-4 lg:p-5 shadow-xl">
      
      {/* Header & Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4 mb-4">
        <div>
          <h3 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
            <FileText className="w-4 h-4 text-cyan-400" />
            <span>Active Incident Response Queue</span>
          </h3>
          <p className="text-xs text-slate-400">
            Real-time verified hazard reports & citizen ground verification
          </p>
        </div>

        {/* Filter */}
        <div className="flex items-center gap-2">
          <Filter className="w-3.5 h-3.5 text-slate-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1 text-xs text-slate-200 focus:outline-none"
          >
            <option value="ALL">All Statuses ({incidents.length})</option>
            <option value="NEW">New</option>
            <option value="VERIFYING">Verifying</option>
            <option value="VERIFIED">Verified</option>
            <option value="DISPATCHED">Dispatched</option>
            <option value="RESOLVED">Resolved</option>
          </select>
        </div>
      </div>

      {/* Table of Incidents */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-800 text-slate-400 font-mono uppercase text-[10px]">
              <th className="py-2.5 px-3">ID</th>
              <th className="py-2.5 px-3">Location</th>
              <th className="py-2.5 px-3">Type</th>
              <th className="py-2.5 px-3">Severity</th>
              <th className="py-2.5 px-3">Risk Score</th>
              <th className="py-2.5 px-3">Status</th>
              <th className="py-2.5 px-3">Reported</th>
              <th className="py-2.5 px-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {filtered.map((inc) => (
              <tr
                key={inc.id}
                onClick={() => handleRowClick(inc)}
                className={`hover:bg-slate-800/60 transition-colors cursor-pointer ${
                  selectedInc?.id === inc.id ? 'bg-slate-800/80' : ''
                }`}
              >
                <td className="py-3 px-3 font-mono font-bold text-cyan-400">{inc.id}</td>
                <td className="py-3 px-3">
                  <div className="font-semibold text-slate-200">{inc.locationName}</div>
                  <div className="text-[10px] text-slate-400">{inc.district}</div>
                </td>
                <td className="py-3 px-3 font-mono text-slate-300">{inc.type.replace('_', ' ')}</td>
                <td className="py-3 px-3">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    inc.severity === 'CRITICAL' ? 'bg-red-950 text-red-300' :
                    inc.severity === 'HIGH' ? 'bg-amber-950 text-amber-300' : 'bg-slate-800 text-slate-300'
                  }`}>
                    {inc.severity}
                  </span>
                </td>
                <td className="py-3 px-3 font-mono font-bold text-white">{inc.riskScore}/100</td>
                <td className="py-3 px-3">{getStatusBadge(inc.status)}</td>
                <td className="py-3 px-3 text-slate-400 font-mono text-[11px]">{inc.reportedAt}</td>
                <td className="py-3 px-3 text-right">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRowClick(inc);
                    }}
                    className="p-1 rounded text-slate-400 hover:text-cyan-300 hover:bg-slate-800"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Selected Incident Drawer Modal */}
      {selectedInc && (
        <div className="mt-4 p-4 rounded-xl bg-slate-950 border border-slate-700/80 space-y-3 animate-in fade-in duration-150">
          <div className="flex items-start justify-between border-b border-slate-800 pb-2">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-cyan-400">{selectedInc.id}</span>
                {getStatusBadge(selectedInc.status)}
                <RiskBadge level={selectedInc.severity} size="sm" />
              </div>
              <h4 className="text-sm font-bold text-white mt-1">{selectedInc.locationName}</h4>
            </div>
            <button
              onClick={() => setSelectedInc(null)}
              className="text-slate-400 hover:text-white p-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed font-sans">
            {selectedInc.description}
          </p>

          {/* AI DEMO ANALYSIS if image was uploaded */}
          {selectedInc.aiAnalysis && (
            <div className="p-3 rounded-lg bg-slate-900 border border-cyan-800/40 text-xs space-y-1.5">
              <div className="flex items-center gap-1.5 text-cyan-400 font-mono font-bold text-[11px]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>AI DEMO ANALYSIS (Confidence: {selectedInc.aiAnalysis.confidence}%)</span>
              </div>
              <ul className="list-disc list-inside text-slate-300 text-[11px]">
                {selectedInc.aiAnalysis.detectedFeatures.map((f, i) => (
                  <li key={i}>{f}</li>
                ))}
              </ul>
              <div className="text-[11px] text-amber-300 font-semibold pt-0.5">
                {selectedInc.aiAnalysis.recommendedAction}
              </div>
            </div>
          )}

          {/* Status action buttons */}
          <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-slate-900">
            {selectedInc.status !== 'VERIFIED' && selectedInc.status !== 'DISPATCHED' && selectedInc.status !== 'RESOLVED' && (
              <button
                onClick={() => {
                  updateIncidentStatus(selectedInc.id, 'VERIFIED');
                  setSelectedInc({ ...selectedInc, status: 'VERIFIED' });
                }}
                className="px-3 py-1.5 rounded-lg bg-amber-900/60 hover:bg-amber-800 text-amber-200 text-xs font-bold border border-amber-700 cursor-pointer"
              >
                Mark Verified
              </button>
            )}
            {selectedInc.status !== 'DISPATCHED' && selectedInc.status !== 'RESOLVED' && (
              <button
                onClick={() => {
                  updateIncidentStatus(selectedInc.id, 'DISPATCHED');
                  setSelectedInc({ ...selectedInc, status: 'DISPATCHED' });
                }}
                className="px-3.5 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold cursor-pointer"
              >
                Dispatch Response Unit
              </button>
            )}
            {selectedInc.status !== 'RESOLVED' && (
              <button
                onClick={() => {
                  updateIncidentStatus(selectedInc.id, 'RESOLVED');
                  setSelectedInc({ ...selectedInc, status: 'RESOLVED' });
                }}
                className="px-3 py-1.5 rounded-lg bg-emerald-900/60 hover:bg-emerald-800 text-emerald-200 text-xs font-bold border border-emerald-700 cursor-pointer"
              >
                Mark Resolved
              </button>
            )}
          </div>
        </div>
      )}

    </div>
  );
};
