import React, { useState } from 'react';
import { 
  AlertTriangle, 
  CheckCircle2, 
  ShieldAlert, 
  PlusCircle, 
  Filter, 
  Search, 
  Clock, 
  MapPin, 
  Eye, 
  ExternalLink,
  Flame,
  ArrowUpRight,
  Truck,
  HeartPulse,
  Building2,
  BedDouble,
  Send,
  Skull,
  Ambulance,
  Activity,
  Radio,
  FileSpreadsheet,
  ArrowLeft
} from 'lucide-react';
import { useSentinel } from '../../context/SentinelContext';
import { IncidentData, IncidentSeverity, IncidentStatus } from '../../types';
import { CasualtyShelterDispatchModal } from './CasualtyShelterDispatchModal';

export const IncidentManagement: React.FC = () => {
  const {
    incidents,
    verifyIncident,
    escalateIncident,
    resolveIncident,
    setIsCitizenModalOpen,
    shelterDispatches,
    infrastructure,
    setCurrentView
  } = useSentinel();

  const [activeTab, setActiveTab] = useState<'INCIDENTS' | 'SHELTER_DISPATCHES'>('INCIDENTS');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedSeverity, setSelectedSeverity] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [selectedCasualtyFilter, setSelectedCasualtyFilter] = useState<'ALL' | 'WITH_CASUALTIES' | 'SHELTER_NOTIFIED'>('ALL');
  
  // Casualty modal management
  const [modalIncident, setModalIncident] = useState<IncidentData | null>(null);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  const handleOpenCasualtyModal = (inc: IncidentData) => {
    setModalIncident(inc);
    setIsModalOpen(true);
  };

  const filteredIncidents = incidents.filter(inc => {
    const matchesSearch = inc.locationName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          inc.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          inc.district.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          inc.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSeverity = selectedSeverity === 'ALL' || inc.severity === selectedSeverity;
    const matchesStatus = selectedStatus === 'ALL' || inc.status === selectedStatus;
    
    let matchesCasualty = true;
    if (selectedCasualtyFilter === 'WITH_CASUALTIES') {
      matchesCasualty = !!(inc.casualties && (inc.casualties.injuredCount > 0 || inc.casualties.deceasedCount > 0 || (inc.casualties.trappedOrMissingCount || 0) > 0));
    } else if (selectedCasualtyFilter === 'SHELTER_NOTIFIED') {
      matchesCasualty = !!(inc.casualties?.shelterAlertSent || (inc.dispatches && inc.dispatches.length > 0));
    }

    return matchesSearch && matchesSeverity && matchesStatus && matchesCasualty;
  });

  // Calculate stats
  const totalInjured = incidents.reduce((sum, inc) => sum + (inc.casualties?.injuredCount || 0), 0);
  const totalDeceased = incidents.reduce((sum, inc) => sum + (inc.casualties?.deceasedCount || 0), 0);
  const totalTrapped = incidents.reduce((sum, inc) => sum + (inc.casualties?.trappedOrMissingCount || 0), 0);
  const totalDispatchedShelters = shelterDispatches.length;

  return (
    <div className="space-y-6 pb-12">
      
      {/* Top Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-slate-950 border border-slate-800 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs uppercase font-mono px-2 py-0.5 rounded bg-amber-950 text-amber-400 border border-amber-800 font-bold">
              Emergency Operations Feed
            </span>
            <span className="text-xs text-slate-400 font-mono">Real-time Ground Truth & Shelter Dispatch</span>
          </div>
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <AlertTriangle className="w-6 h-6 text-amber-400" />
            <span>Incident Management & Shelter Dispatch Network</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Integrates crowd-sourced citizen alerts, casualty/fatality reporting, and direct telemetry dispatch to regional emergency shelters and trauma facilities.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setCurrentView('overview')}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 hover:text-white font-bold text-xs flex items-center gap-1.5 transition-colors"
            title="Return to Main Overview Dashboard"
          >
            <ArrowLeft className="w-4 h-4 text-cyan-400" />
            <span>Back to Overview</span>
          </button>

          <button
            onClick={() => setIsCitizenModalOpen(true)}
            className="px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-cyan-950/40 active:scale-95 transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Report Incident</span>
          </button>
        </div>
      </div>

      {/* KPI Overview Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400 font-medium">Active Incidents</span>
            <AlertTriangle className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-black text-slate-100 font-mono">{incidents.length}</div>
          <span className="text-[10px] text-slate-500 block">Across global mountain sectors</span>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/90 border border-rose-900/50 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs text-rose-300 font-medium">Injured Persons</span>
            <HeartPulse className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl font-black text-rose-300 font-mono">{totalInjured}</div>
          <span className="text-[10px] text-rose-400/70 block">Triage care & hospital transport</span>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-700/80 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-300 font-medium">Deceased / Fatalities</span>
            <Skull className="w-4 h-4 text-slate-400" />
          </div>
          <div className="text-2xl font-black text-slate-100 font-mono">{totalDeceased}</div>
          <span className="text-[10px] text-slate-400 block">Mortuary protocol engaged</span>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/90 border border-emerald-900/50 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs text-emerald-300 font-medium">Shelter Dispatches</span>
            <Building2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-emerald-300 font-mono">{totalDispatchedShelters}</div>
          <span className="text-[10px] text-emerald-400/70 block">Live alerts sent to nearby hubs</span>
        </div>
      </div>

      {/* Tabs Switcher */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
        <button
          onClick={() => setActiveTab('INCIDENTS')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
            activeTab === 'INCIDENTS'
              ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-950/50'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
          }`}
        >
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>Incident Registry ({filteredIncidents.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('SHELTER_DISPATCHES')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
            activeTab === 'SHELTER_DISPATCHES'
              ? 'bg-rose-600 text-white shadow-lg shadow-rose-950/50'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
          }`}
        >
          <Building2 className="w-3.5 h-3.5" />
          <span>Shelter & Hospital Telemetry Logs ({shelterDispatches.length})</span>
        </button>
      </div>

      {activeTab === 'INCIDENTS' ? (
        <>
          {/* Filter and Search Bar */}
          <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 flex-1 min-w-[240px]">
              <Search className="w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search by location, corridor, or incident ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1.5">
                <span className="text-slate-400">Casualty Filter:</span>
                <select
                  value={selectedCasualtyFilter}
                  onChange={(e) => setSelectedCasualtyFilter(e.target.value as any)}
                  className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-200 focus:outline-none cursor-pointer"
                >
                  <option value="ALL">All Incidents</option>
                  <option value="WITH_CASUALTIES">🚨 With Casualties / Injured</option>
                  <option value="SHELTER_NOTIFIED">🏥 Shelters Notified</option>
                </select>
              </div>

              <div className="flex items-center gap-1.5">
                <span className="text-slate-400">Severity:</span>
                <select
                  value={selectedSeverity}
                  onChange={(e) => setSelectedSeverity(e.target.value)}
                  className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-200 focus:outline-none cursor-pointer"
                >
                  <option value="ALL">All Severities</option>
                  <option value="CRITICAL">Critical</option>
                  <option value="HIGH">High</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="LOW">Low</option>
                </select>
              </div>

              <div className="flex items-center gap-1.5">
                <span className="text-slate-400">Status:</span>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-200 focus:outline-none cursor-pointer"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="UNVERIFIED">Unverified</option>
                  <option value="VERIFIED">Verified</option>
                  <option value="TEAM_DISPATCHED">Team Dispatched</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="RESOLVED">Resolved</option>
                </select>
              </div>
            </div>
          </div>

          {/* Incident List */}
          <div className="space-y-4">
            {filteredIncidents.length === 0 ? (
              <div className="text-center py-12 rounded-xl bg-slate-900/40 border border-slate-800 text-slate-500 text-xs">
                No matching incidents found
              </div>
            ) : (
              filteredIncidents.map((inc) => {
                const isCrit = inc.severity === 'CRITICAL';
                const isHigh = inc.severity === 'HIGH';
                const hasCasualties = inc.casualties && (inc.casualties.injuredCount > 0 || inc.casualties.deceasedCount > 0 || (inc.casualties.trappedOrMissingCount || 0) > 0);
                const dispatches = inc.dispatches || shelterDispatches.filter(d => d.incidentId === inc.id);

                return (
                  <div
                    key={inc.id}
                    className={`p-5 rounded-2xl border transition-all shadow-lg ${
                      isCrit
                        ? 'bg-rose-950/25 border-rose-800/80 hover:border-rose-600'
                        : isHigh
                        ? 'bg-orange-950/20 border-orange-800/70 hover:border-orange-600'
                        : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
                      
                      {/* Left Info */}
                      <div className="space-y-2 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono font-bold text-xs px-2 py-0.5 rounded bg-slate-950 border border-slate-700 text-cyan-400">
                            {inc.id}
                          </span>
                          <span className="font-bold text-slate-100 text-sm flex items-center gap-1.5">
                            <span>{inc.flag || '📍'}</span>
                            <span>{inc.locationName}</span>
                          </span>
                          <span className="text-xs text-slate-400">
                            ({inc.district}, {inc.state}, {inc.country})
                          </span>

                          {/* Severity Pill */}
                          <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded uppercase ${
                            isCrit ? 'bg-rose-600 text-white' : isHigh ? 'bg-orange-600 text-white' : 'bg-amber-600 text-slate-950'
                          }`}>
                            {inc.severity}
                          </span>

                          {/* Status Pill */}
                          <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                            inc.status === 'VERIFIED'
                              ? 'bg-emerald-950 text-emerald-300 border-emerald-700'
                              : inc.status === 'UNVERIFIED'
                              ? 'bg-amber-950 text-amber-300 border-amber-700 animate-pulse'
                              : inc.status === 'IN_PROGRESS' || inc.status === 'TEAM_DISPATCHED'
                              ? 'bg-cyan-950 text-cyan-300 border-cyan-700'
                              : 'bg-slate-800 text-slate-400 border-slate-700'
                          }`}>
                            {inc.status.replace('_', ' ')}
                          </span>
                        </div>

                        <p className="text-xs text-slate-300 leading-relaxed max-w-3xl">
                          {inc.description}
                        </p>

                        {/* CASUALTY & SHELTER STATUS BAR */}
                        {hasCasualties ? (
                          <div className="p-3 rounded-xl bg-slate-950/90 border border-rose-900/60 space-y-2 max-w-3xl">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <span className="p-1 rounded-md bg-rose-950 text-rose-400 border border-rose-800">
                                  <HeartPulse className="w-3.5 h-3.5" />
                                </span>
                                <span className="font-bold text-xs text-rose-200">
                                  Casualty Report:
                                </span>
                                <span className="text-xs font-mono font-bold text-rose-300">
                                  {inc.casualties?.injuredCount || 0} Injured
                                </span>
                                <span className="text-slate-500">•</span>
                                <span className="text-xs font-mono font-bold text-slate-200">
                                  {inc.casualties?.deceasedCount || 0} Deceased
                                </span>
                                {(inc.casualties?.trappedOrMissingCount || 0) > 0 && (
                                  <>
                                    <span className="text-slate-500">•</span>
                                    <span className="text-xs font-mono font-bold text-amber-300">
                                      {inc.casualties?.trappedOrMissingCount} Trapped
                                    </span>
                                  </>
                                )}
                              </div>

                              <div className="flex items-center gap-1.5">
                                {inc.casualties?.shelterAlertSent ? (
                                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800 flex items-center gap-1">
                                    <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                                    <span>Nearby Shelters Notified</span>
                                  </span>
                                ) : (
                                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-800">
                                    Shelters Pending Notification
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* Medical Needs & Triage Notes */}
                            {inc.casualties?.medicalNeeds && inc.casualties.medicalNeeds.length > 0 && (
                              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                                <span className="text-[10px] text-slate-400">Required:</span>
                                {inc.casualties.medicalNeeds.map(need => (
                                  <span key={need} className="text-[10px] font-medium px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-rose-200">
                                    {need}
                                  </span>
                                ))}
                              </div>
                            )}

                            {inc.casualties?.triageNotes && (
                              <div className="text-[11px] text-slate-400 bg-slate-900/60 p-2 rounded-lg border border-slate-800">
                                <span className="text-slate-300 font-semibold">Triage Note:</span> {inc.casualties.triageNotes}
                              </div>
                            )}

                            {/* Dispatched Shelters Pills */}
                            {dispatches.length > 0 && (
                              <div className="space-y-1 pt-1 border-t border-slate-800/80">
                                <span className="text-[10px] text-slate-400 uppercase font-mono block">Transmitted Shelter Dispatches:</span>
                                <div className="flex flex-wrap gap-2">
                                  {dispatches.map(d => (
                                    <div key={d.id} className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 flex items-center gap-2">
                                      <Building2 className="w-3 h-3 text-cyan-400" />
                                      <span className="font-semibold text-slate-200">{d.shelterName}</span>
                                      <span className="text-[10px] font-mono text-cyan-400">({d.distanceKm} km)</span>
                                      <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800">
                                        {d.status.replace(/_/g, ' ')}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
                            <span>No human casualties reported at this time.</span>
                          </div>
                        )}

                        <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-400 pt-1">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" />
                            <span>Reported: {inc.reportedTime || inc.reportedAt || 'Recent'}</span>
                          </span>
                          <span>Source: <strong className="text-slate-200">{inc.source}</strong></span>
                          {inc.verifiedBy && (
                            <span>Verified by: <strong className="text-emerald-400">{inc.verifiedBy}</strong></span>
                          )}
                        </div>
                      </div>

                      {/* Right Action Controls */}
                      <div className="flex flex-col sm:flex-row lg:flex-col gap-2 shrink-0 self-stretch lg:self-center">
                        {/* Shelter Dispatch Action Button */}
                        <button
                          onClick={() => handleOpenCasualtyModal(inc)}
                          className="px-3.5 py-2 rounded-xl bg-rose-600/90 hover:bg-rose-500 text-white text-xs font-bold transition-all shadow-md shadow-rose-950/40 flex items-center justify-center gap-1.5 active:scale-95"
                        >
                          <HeartPulse className="w-4 h-4" />
                          <span>{hasCasualties ? 'Update / Notify Shelters' : 'Report Casualties & Notify Shelters'}</span>
                        </button>

                        <div className="flex items-center gap-2">
                          {inc.status === 'UNVERIFIED' && (
                            <button
                              onClick={() => verifyIncident(inc.id, 'SDMA Command Officer')}
                              className="flex-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors shadow-sm"
                            >
                              Verify
                            </button>
                          )}

                          {inc.status !== 'RESOLVED' && (
                            <>
                              <button
                                onClick={() => escalateIncident(inc.id)}
                                className="flex-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-rose-300 text-xs font-bold border border-rose-900/60 transition-colors"
                              >
                                Escalate
                              </button>
                              <button
                                onClick={() => resolveIncident(inc.id)}
                                className="flex-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium border border-slate-700 transition-colors"
                              >
                                Resolve
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </>
      ) : (
        /* SHELTER DISPATCH STREAM VIEW */
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-100 text-sm flex items-center gap-2">
                <Building2 className="w-4 h-4 text-cyan-400" />
                <span>Live Shelter & Hospital Telemetry Stream</span>
              </h3>
              <p className="text-xs text-slate-400">
                All casualty and bed reservation dispatches transmitted across CAP v1.2, VHF Radio, and Emergency SMS networks
              </p>
            </div>
            <span className="font-mono text-xs text-emerald-400 font-bold bg-emerald-950 px-3 py-1 rounded-lg border border-emerald-800">
              {shelterDispatches.length} Dispatches Active
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3.5">
            {shelterDispatches.length === 0 ? (
              <div className="text-center py-12 rounded-xl bg-slate-900/40 border border-slate-800 text-slate-500 text-xs">
                No shelter dispatches logged yet
              </div>
            ) : (
              shelterDispatches.map((disp) => (
                <div 
                  key={disp.id}
                  className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-slate-700 transition-all space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-slate-800">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-xs px-2 py-0.5 rounded bg-slate-950 text-cyan-400 border border-slate-700 font-bold">
                        {disp.id}
                      </span>
                      <span className="font-bold text-slate-100 text-sm">
                        Incident: {disp.incidentLocation}
                      </span>
                      <span className="font-mono text-xs text-slate-400">
                        ({disp.incidentId})
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded ${
                        disp.urgency === 'IMMEDIATE_TRAUMA'
                          ? 'bg-rose-600 text-white'
                          : disp.urgency === 'MORTUARY_PROTOCOL'
                          ? 'bg-purple-600 text-white'
                          : 'bg-amber-600 text-slate-950'
                      }`}>
                        {disp.urgency.replace(/_/g, ' ')}
                      </span>

                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800 font-bold">
                        {disp.status.replace(/_/g, ' ')}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                    <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 space-y-1">
                      <span className="text-[10px] text-slate-400 uppercase font-mono block">Recipient Shelter / Hub</span>
                      <div className="font-bold text-slate-100 flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                        <span>{disp.shelterName}</span>
                      </div>
                      <div className="text-[11px] text-slate-400">
                        Distance: <strong className="text-cyan-400 font-mono">{disp.distanceKm} km</strong> from incident coordinates
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-950/70 border border-rose-900/40 space-y-1">
                      <span className="text-[10px] text-rose-400 uppercase font-mono block">Casualty Census Transmitted</span>
                      <div className="flex items-center gap-3 text-sm font-mono font-bold">
                        <span className="text-rose-300">{disp.casualtyInfo.injuredCount} Injured</span>
                        <span className="text-slate-300">{disp.casualtyInfo.deceasedCount} Deceased</span>
                        {(disp.casualtyInfo.trappedOrMissingCount || 0) > 0 && (
                          <span className="text-amber-300">{disp.casualtyInfo.trappedOrMissingCount} Trapped</span>
                        )}
                      </div>
                      {disp.casualtyInfo.medicalNeeds && (
                        <div className="text-[10px] text-slate-400 truncate">
                          Needs: {disp.casualtyInfo.medicalNeeds.join(', ')}
                        </div>
                      )}
                    </div>

                    <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 space-y-1">
                      <span className="text-[10px] text-slate-400 uppercase font-mono block">Action Required</span>
                      <p className="text-[11px] text-slate-200 font-medium">
                        {disp.actionRequired}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-400 pt-1">
                    <div className="flex items-center gap-3">
                      <span>Broadcast Channels: <strong className="text-slate-200">{disp.channels.join(' • ')}</strong></span>
                    </div>
                    <span>Dispatched: <strong className="text-slate-300">{disp.dispatchedAt}</strong></span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Casualty & Shelter Dispatch Modal */}
      <CasualtyShelterDispatchModal
        isOpen={isModalOpen}
        incident={modalIncident}
        onClose={() => {
          setIsModalOpen(false);
          setModalIncident(null);
        }}
      />
    </div>
  );
};
