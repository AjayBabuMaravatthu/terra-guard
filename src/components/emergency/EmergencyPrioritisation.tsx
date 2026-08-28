import React, { useState } from 'react';
import { 
  ShieldAlert, 
  Hospital, 
  Home, 
  Truck, 
  MapPin, 
  Send, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  Users, 
  Flame,
  ArrowRight,
  HeartPulse,
  Building2,
  BedDouble,
  Phone
} from 'lucide-react';
import { useSentinel } from '../../context/SentinelContext';
import { EmergencyPriority } from '../../types';

export const EmergencyPrioritisation: React.FC = () => {
  const { 
    priorities, 
    villages, 
    infrastructure, 
    setSelectedLocation, 
    locations, 
    setCurrentView,
    notifyNearbyShelters,
    triggerNotification
  } = useSentinel();
  
  const [dispatchedMap, setDispatchedMap] = useState<Record<string, boolean>>({});
  const [shelterAlertedMap, setShelterAlertedMap] = useState<Record<string, boolean>>({});

  const handleDispatchTeam = (priorityId: string) => {
    setDispatchedMap(prev => ({ ...prev, [priorityId]: true }));
    triggerNotification({
      recipient: 'DISTRICT_AUTHORITY',
      recipientLabel: 'NDRF Quick Reaction Force',
      title: 'NDRF Task Force Mobilized',
      message: `Emergency response unit dispatched to Priority Zone ${priorityId}.`,
      channel: 'VHF_RADIO',
      severity: 'HIGH'
    });
  };

  const handleAlertNearbyShelter = (item: EmergencyPriority) => {
    setShelterAlertedMap(prev => ({ ...prev, [item.id]: true }));
    
    // Find matching or nearest shelter
    const nearby = infrastructure.filter(inf => inf.type === 'SHELTER' || inf.type === 'HOSPITAL').slice(0, 2);
    
    notifyNearbyShelters(
      `PRIORITY-${item.id}`,
      {
        injuredCount: Math.round(item.populationAffected * 0.02),
        deceasedCount: 0,
        trappedOrMissingCount: 0,
        criticalTriageCount: Math.round(item.populationAffected * 0.005),
        medicalNeeds: ['Evacuation Reception', 'Trauma Stabilization', 'Clean Water & Blankets'],
        shelterAlertSent: true,
        triageNotes: `Pre-emptive mass evacuation readiness for ${item.targetName} (${item.populationAffected.toLocaleString()} citizens).`
      },
      nearby.map(s => s.id),
      'STANDBY_MASS_CASUALTY',
      `Evacuation protocol activated for ${item.targetName}. Reserve beds and trauma readiness.`
    );
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-rose-950/30 to-slate-900 border border-slate-800 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs uppercase font-mono px-2 py-0.5 rounded bg-rose-950 text-rose-300 border border-rose-800 font-bold">
              Automated Resource Allocation
            </span>
            <span className="text-xs text-slate-400 font-mono">Weighted Vulnerability & Shelter Logistics</span>
          </div>
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <ShieldAlert className="w-6 h-6 text-rose-500" />
            <span>Emergency Response & Evacuation Matrix</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Ranks endangered habitations dynamically by combining landslide failure probability, population density, isolation risk, and distance to critical emergency shelters and trauma care.
          </p>
        </div>

        <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs font-mono text-slate-300">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping"></span>
          <span>{priorities.length} Critical Zones Monitored</span>
        </div>
      </div>

      {/* Priority Cards Stack */}
      <div className="space-y-4">
        {priorities.map((item) => {
          const isDispatched = dispatchedMap[item.id];
          const isShelterAlerted = shelterAlertedMap[item.id];
          const isRank1 = item.rank === 1;
          const isRank2 = item.rank === 2;

          return (
            <div
              key={item.id}
              className={`p-5 rounded-2xl border transition-all shadow-xl ${
                isRank1
                  ? 'bg-rose-950/40 border-rose-700/80 shadow-rose-950/30'
                  : isRank2
                  ? 'bg-orange-950/30 border-orange-700/70'
                  : 'bg-slate-900/80 border-slate-800'
              }`}
            >
              <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5">
                
                {/* Left Priority & Demographics */}
                <div className="space-y-2.5 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono font-black text-xs px-3 py-1 rounded-lg bg-slate-950 text-cyan-400 border border-slate-700">
                      PRIORITY {item.rank}
                    </span>
                    <h3 className="text-base font-bold text-slate-100">
                      {item.targetName}
                    </h3>
                    <span className="text-xs text-slate-400">
                      ({item.district}, {item.state})
                    </span>

                    {/* Risk Badge */}
                    <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-rose-950 text-rose-300 border border-rose-800 flex items-center gap-1">
                      <Flame className="w-3.5 h-3.5" />
                      Risk: {item.riskScore}/100
                    </span>

                    {isShelterAlerted && (
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800 flex items-center gap-1 font-bold">
                        <Building2 className="w-3 h-3 text-emerald-400" />
                        <span>Shelters Pre-Alerted</span>
                      </span>
                    )}
                  </div>

                  {/* Geotechnical & Demographic Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-xs">
                    <div className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800/90">
                      <span className="text-[10px] text-slate-400 flex items-center gap-1">
                        <Users className="w-3 h-3 text-cyan-400" />
                        Population at Risk
                      </span>
                      <span className="font-mono font-bold text-slate-100 text-sm">
                        {item.populationAffected.toLocaleString()}
                      </span>
                    </div>

                    <div className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800/90">
                      <span className="text-[10px] text-slate-400 flex items-center gap-1">
                        <Truck className="w-3 h-3 text-amber-400" />
                        Road Lifeline Status
                      </span>
                      <span className={`font-mono font-bold text-xs ${
                        item.roadStatus === 'BLOCKED' ? 'text-rose-400' : 'text-amber-400'
                      }`}>
                        {item.roadStatus.replace('_', ' ')}
                      </span>
                    </div>

                    <div className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800/90">
                      <span className="text-[10px] text-slate-400 flex items-center gap-1">
                        <Hospital className="w-3 h-3 text-rose-400" />
                        Nearest Hospital
                      </span>
                      <span className="font-mono font-bold text-slate-100 text-sm">
                        {item.distanceToHospitalKm} km
                      </span>
                    </div>

                    <div className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800/90">
                      <span className="text-[10px] text-slate-400 flex items-center gap-1">
                        <Home className="w-3 h-3 text-emerald-400" />
                        Shelter Distance
                      </span>
                      <span className="font-mono font-bold text-emerald-400 text-sm">
                        {item.distanceToShelterKm} km
                      </span>
                    </div>
                  </div>

                  {/* Recommended Action Box */}
                  <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800/80 text-xs">
                    <span className="text-slate-400 font-semibold">Action Directive: </span>
                    <span className="text-slate-200">{item.recommendedAction}</span>
                  </div>
                </div>

                {/* Right Action Buttons */}
                <div className="flex flex-col sm:flex-row lg:flex-col gap-2 min-w-[210px] shrink-0">
                  {isDispatched ? (
                    <div className="p-2.5 rounded-xl bg-emerald-950/80 border border-emerald-700 text-emerald-300 text-xs font-bold flex items-center gap-2 justify-center">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <span>Rescue Unit Dispatched</span>
                    </div>
                  ) : (
                    <button
                      onClick={() => handleDispatchTeam(item.id)}
                      className="py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-rose-950/50 transition-all active:scale-95"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>Dispatch Response Team</span>
                    </button>
                  )}

                  {/* Alert Shelters Button */}
                  {isShelterAlerted ? (
                    <div className="p-2 rounded-xl bg-cyan-950/80 border border-cyan-700 text-cyan-300 text-xs font-semibold flex items-center gap-1.5 justify-center">
                      <Building2 className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Shelters Standing By</span>
                    </div>
                  ) : (
                    <button
                      onClick={() => handleAlertNearbyShelter(item)}
                      className="py-2 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-rose-800/60 text-rose-200 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Building2 className="w-3.5 h-3.5 text-rose-400" />
                      <span>Notify Nearby Shelters</span>
                    </button>
                  )}

                  <button
                    onClick={() => {
                      const foundLoc = locations.find(l => l.name.includes(item.targetName.split(' ')[0]));
                      if (foundLoc) setSelectedLocation(foundLoc);
                      setCurrentView('map');
                    }}
                    className="py-2 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Focus on GIS Map</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
