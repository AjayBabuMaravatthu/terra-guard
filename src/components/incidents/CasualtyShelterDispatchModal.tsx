import React, { useState, useEffect } from 'react';
import { 
  X, 
  HeartPulse, 
  Building2, 
  Send, 
  AlertTriangle, 
  Skull, 
  ShieldAlert, 
  BedDouble, 
  Phone, 
  Radio, 
  CheckCircle2, 
  Clock, 
  Ambulance,
  Activity,
  Layers,
  FileText,
  ArrowLeft
} from 'lucide-react';
import { useSentinel } from '../../context/SentinelContext';
import { IncidentData, CasualtyData, EmergencyInfrastructure } from '../../types';

interface Props {
  isOpen: boolean;
  incident: IncidentData | null;
  onClose: () => void;
}

export const CasualtyShelterDispatchModal: React.FC<Props> = ({
  isOpen,
  incident,
  onClose
}) => {
  const {
    notifyNearbyShelters,
    updateIncidentCasualties,
    getNearbyShelters
  } = useSentinel();

  const [injuredCount, setInjuredCount] = useState<number>(0);
  const [deceasedCount, setDeceasedCount] = useState<number>(0);
  const [trappedCount, setTrappedCount] = useState<number>(0);
  const [criticalCount, setCriticalCount] = useState<number>(0);
  const [selectedNeeds, setSelectedNeeds] = useState<string[]>(['Trauma Stabilization', 'Ambulance Transport']);
  const [triageNotes, setTriageNotes] = useState<string>('');
  const [urgency, setUrgency] = useState<'IMMEDIATE_TRAUMA' | 'STANDBY_MASS_CASUALTY' | 'MORTUARY_PROTOCOL' | 'ROUTINE_FIRST_AID'>('IMMEDIATE_TRAUMA');
  const [selectedShelterIds, setSelectedShelterIds] = useState<string[]>([]);
  const [operatorNotes, setOperatorNotes] = useState<string>('');
  const [isTransmitting, setIsTransmitting] = useState<boolean>(false);
  const [transmissionSuccess, setTransmissionSuccess] = useState<boolean>(false);

  const medicalNeedsOptions = [
    'Trauma Stabilization',
    'Ambulance Transport',
    'Oxygen & Ventilation',
    'Orthopedic Splints',
    'Blood Units Type O-',
    'Stretcher Evacuation',
    'Pediatric Emergency',
    'Mortuary Protocol'
  ];

  // Sync state when active incident changes
  useEffect(() => {
    if (incident) {
      const c = incident.casualties;
      setInjuredCount(c?.injuredCount || (incident.severity === 'CRITICAL' ? 2 : 0));
      setDeceasedCount(c?.deceasedCount || 0);
      setTrappedCount(c?.trappedOrMissingCount || 0);
      setCriticalCount(c?.criticalTriageCount || 0);
      setSelectedNeeds(c?.medicalNeeds || ['Trauma Stabilization', 'Ambulance Transport']);
      setTriageNotes(c?.triageNotes || '');
      setUrgency(c?.deceasedCount && c.deceasedCount > 0 ? 'MORTUARY_PROTOCOL' : 'IMMEDIATE_TRAUMA');
      setTransmissionSuccess(false);

      // Auto-select 2 nearest shelters
      const nearby = getNearbyShelters(incident.lat, incident.lng);
      if (nearby.length > 0) {
        setSelectedShelterIds(nearby.slice(0, 2).map(s => s.id));
      }
    }
  }, [incident, getNearbyShelters]);

  if (!isOpen || !incident) return null;

  const nearbyShelters = getNearbyShelters(incident.lat, incident.lng);

  const toggleShelter = (id: string) => {
    setSelectedShelterIds(prev => 
      prev.includes(id) ? prev.filter(sId => sId !== id) : [...prev, id]
    );
  };

  const toggleMedicalNeed = (need: string) => {
    setSelectedNeeds(prev => 
      prev.includes(need) ? prev.filter(n => n !== need) : [...prev, need]
    );
  };

  const handleTransmit = () => {
    if (selectedShelterIds.length === 0) return;

    setIsTransmitting(true);

    const casualtyPayload: CasualtyData = {
      injuredCount,
      deceasedCount,
      trappedOrMissingCount: trappedCount,
      criticalTriageCount: criticalCount,
      medicalNeeds: selectedNeeds,
      triageNotes: triageNotes.trim() || undefined,
      shelterAlertSent: true
    };

    setTimeout(() => {
      notifyNearbyShelters(
        incident.id,
        casualtyPayload,
        selectedShelterIds,
        urgency,
        operatorNotes.trim() || undefined
      );

      setIsTransmitting(false);
      setTransmissionSuccess(true);

      setTimeout(() => {
        onClose();
      }, 1400);
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm animate-in fade-in">
      <div className="w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl p-6 text-slate-100 space-y-5">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-white flex items-center gap-1 text-xs font-semibold transition-colors"
              title="Back to incident list"
            >
              <ArrowLeft className="w-4 h-4 text-cyan-400" />
              <span className="hidden sm:inline">Back</span>
            </button>

            <div className="w-10 h-10 rounded-xl bg-rose-950/80 border border-rose-700 flex items-center justify-center text-rose-400">
              <HeartPulse className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-100">
                  Casualty Information & Shelter Dispatch
                </h3>
                <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-rose-950 border border-rose-800 text-rose-300 font-bold">
                  {incident.id}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Transmit live injury/fatality counts and bed reservations to nearby shelters & hospitals
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Incident Summary strip */}
        <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div>
            <span className="text-[10px] text-slate-400 uppercase font-mono block">Incident Location</span>
            <span className="font-bold text-slate-100 flex items-center gap-1.5">
              <span>{incident.flag || '📍'}</span>
              <span>{incident.locationName}</span>
              <span className="text-slate-400 font-normal">({incident.district}, {incident.state})</span>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-slate-800 text-cyan-400 border border-slate-700">
              {incident.type.replace('_', ' ')}
            </span>
            <span className={`text-[10px] uppercase font-mono font-bold px-2 py-0.5 rounded ${
              incident.severity === 'CRITICAL' ? 'bg-rose-600 text-white' : 'bg-orange-600 text-white'
            }`}>
              {incident.severity}
            </span>
          </div>
        </div>

        {/* Casualty Counters */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-slate-200">
            1. Casualty & Triage Census (Injuries / Fatalities / Trapped)
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-xl bg-slate-950/90 border border-rose-900/60 space-y-1">
              <label className="block text-xs font-bold text-rose-300 flex items-center gap-1.5">
                <HeartPulse className="w-4 h-4 text-rose-400" />
                <span>Injured Count</span>
              </label>
              <input 
                type="number" 
                min="0" 
                max="250"
                value={injuredCount}
                onChange={(e) => setInjuredCount(Math.max(0, parseInt(e.target.value) || 0))}
                className="w-full bg-slate-900 border border-slate-700 text-rose-200 font-black text-lg rounded-xl p-2 focus:border-rose-500 focus:outline-none"
              />
              <span className="text-[10px] text-rose-400/70 block">Requiring first-aid or trauma care</span>
            </div>

            <div className="p-3 rounded-xl bg-slate-950/90 border border-slate-700/80 space-y-1">
              <label className="block text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <Skull className="w-4 h-4 text-slate-400" />
                <span>Deceased Count</span>
              </label>
              <input 
                type="number" 
                min="0" 
                max="250"
                value={deceasedCount}
                onChange={(e) => setDeceasedCount(Math.max(0, parseInt(e.target.value) || 0))}
                className="w-full bg-slate-900 border border-slate-700 text-slate-100 font-black text-lg rounded-xl p-2 focus:border-slate-400 focus:outline-none"
              />
              <span className="text-[10px] text-slate-400 block">Confirmed deceased on-scene</span>
            </div>

            <div className="p-3 rounded-xl bg-slate-950/90 border border-amber-900/60 space-y-1">
              <label className="block text-xs font-bold text-amber-300 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                <span>Trapped / Missing</span>
              </label>
              <input 
                type="number" 
                min="0" 
                max="250"
                value={trappedCount}
                onChange={(e) => setTrappedCount(Math.max(0, parseInt(e.target.value) || 0))}
                className="w-full bg-slate-900 border border-slate-700 text-amber-200 font-black text-lg rounded-xl p-2 focus:border-amber-500 focus:outline-none"
              />
              <span className="text-[10px] text-amber-400/70 block">Under rubble / debris search</span>
            </div>

            <div className="p-3 rounded-xl bg-slate-950/90 border border-red-900/60 space-y-1">
              <label className="block text-xs font-bold text-red-300 flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-red-400" />
                <span>Critical / ICU Triage</span>
              </label>
              <input 
                type="number" 
                min="0" 
                max="250"
                value={criticalCount}
                onChange={(e) => setCriticalCount(Math.max(0, parseInt(e.target.value) || 0))}
                className="w-full bg-slate-900 border border-slate-700 text-red-200 font-black text-lg rounded-xl p-2 focus:border-red-500 focus:outline-none"
              />
              <span className="text-[10px] text-red-400/70 block">Ventilator / advanced life support</span>
            </div>
          </div>
        </div>

        {/* Medical Needs & Urgency Level */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-200">
              2. Medical Care & Emergency Logistics
            </label>
            <div className="flex flex-wrap gap-1.5">
              {medicalNeedsOptions.map(need => (
                <button
                  type="button"
                  key={need}
                  onClick={() => toggleMedicalNeed(need)}
                  className={`text-[11px] font-semibold px-2.5 py-1.5 rounded-lg border transition-all ${
                    selectedNeeds.includes(need)
                      ? 'bg-rose-950 border-rose-500 text-rose-100 shadow-sm'
                      : 'bg-slate-950/60 border-slate-700 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {selectedNeeds.includes(need) ? '✓ ' : '+ '}{need}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold text-slate-200">
              3. Shelter Urgency Protocol
            </label>
            <select
              value={urgency}
              onChange={(e) => setUrgency(e.target.value as any)}
              className="w-full bg-slate-950 border border-slate-700 text-slate-100 rounded-xl p-2.5 text-xs font-semibold focus:border-cyan-500 focus:outline-none"
            >
              <option value="IMMEDIATE_TRAUMA">🚨 Immediate Trauma (Surge Beds & Resuscitation)</option>
              <option value="STANDBY_MASS_CASUALTY">⚠️ Standby Mass Casualty (Activate Field Hospital)</option>
              <option value="MORTUARY_PROTOCOL">⚰️ Mortuary Protocol (Cold Storage & Coroner Hold)</option>
              <option value="ROUTINE_FIRST_AID">🩹 Routine First Aid (Minor Wound Treatment)</option>
            </select>
            <input 
              type="text"
              value={triageNotes}
              onChange={(e) => setTriageNotes(e.target.value)}
              placeholder="Triage notes (e.g. 2 compound femur fractures, 1 head concussion)..."
              className="w-full bg-slate-950 border border-slate-700 text-slate-200 rounded-xl p-2 text-xs focus:border-cyan-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Nearby Shelters & Hospitals Selection */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
              <Building2 className="w-4 h-4 text-cyan-400" />
              <span>4. Target Nearby Shelters & Hospitals (Select Recipients)</span>
            </label>
            <span className="text-[10px] text-slate-400">
              {selectedShelterIds.length} shelter(s) selected
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-56 overflow-y-auto pr-1">
            {nearbyShelters.slice(0, 6).map(shelter => {
              const isSelected = selectedShelterIds.includes(shelter.id);
              return (
                <div
                  key={shelter.id}
                  onClick={() => toggleShelter(shelter.id)}
                  className={`p-3 rounded-xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-cyan-950/40 border-cyan-500 ring-1 ring-cyan-500/30'
                      : 'bg-slate-950/60 border-slate-800 opacity-70 hover:opacity-100'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-1.5">
                    <div className="flex items-center gap-2">
                      <input 
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => {}}
                        className="rounded border-slate-700 text-cyan-600 focus:ring-cyan-500"
                      />
                      <span className="font-bold text-slate-100 text-xs truncate max-w-[190px]">
                        {shelter.name}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono text-cyan-400 font-bold shrink-0">
                      {shelter.distanceKm} km away
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5 text-[10px] text-slate-300 pt-1 border-t border-slate-800">
                    <div className="bg-slate-900 p-1 rounded text-center">
                      <span className="text-slate-400 block text-[9px]">Trauma Beds</span>
                      <strong className="text-emerald-400 font-mono">{shelter.traumaBeds || 15}</strong>
                    </div>
                    <div className="bg-slate-900 p-1 rounded text-center">
                      <span className="text-slate-400 block text-[9px]">ICU Beds</span>
                      <strong className="text-cyan-400 font-mono">{shelter.icuBeds || 4}</strong>
                    </div>
                    <div className="bg-slate-900 p-1 rounded text-center">
                      <span className="text-slate-400 block text-[9px]">Ambulances</span>
                      <strong className="text-amber-400 font-mono">{shelter.ambulancesAvailable || 2}</strong>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1.5">
                    <span className="flex items-center gap-1 truncate">
                      <Phone className="w-3 h-3 text-slate-500" />
                      <span>{shelter.contact}</span>
                    </span>
                    <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-slate-900 text-slate-300">
                      {shelter.type}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Operator Dispatch Notes */}
        <div className="space-y-1">
          <label className="block text-xs font-bold text-slate-300">
            5. Urgent Transmission Note to Shelter Command
          </label>
          <input 
            type="text"
            value={operatorNotes}
            onChange={(e) => setOperatorNotes(e.target.value)}
            placeholder="e.g. Prepare triage reception team at East Gate, coordinate with local traffic police..."
            className="w-full bg-slate-950 border border-slate-700 text-slate-200 rounded-xl p-2.5 text-xs focus:border-cyan-500 focus:outline-none"
          />
        </div>

        {/* Dispatch Action & Confirmation */}
        <div className="pt-2">
          {transmissionSuccess ? (
            <div className="p-3 rounded-xl bg-emerald-950 border border-emerald-600 text-emerald-200 text-xs font-bold flex items-center justify-center gap-2 animate-in fade-in">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              <span>Casualty telemetry transmitted successfully to selected shelters!</span>
            </div>
          ) : (
            <button
              onClick={handleTransmit}
              disabled={isTransmitting || selectedShelterIds.length === 0}
              className={`w-full py-3 rounded-xl text-white font-black text-xs uppercase tracking-wider shadow-xl transition-all flex items-center justify-center gap-2 ${
                selectedShelterIds.length === 0
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  : 'bg-gradient-to-r from-rose-600 via-red-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 shadow-rose-950/50 active:scale-98'
              }`}
            >
              {isTransmitting ? (
                <>
                  <Activity className="w-4 h-4 animate-spin text-rose-200" />
                  <span>Transmitting via CAP v1.2, VHF & SMS Protocols...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>
                    Transmit Casualty Telemetry to {selectedShelterIds.length} Shelter(s) / Hospital(s)
                  </span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
