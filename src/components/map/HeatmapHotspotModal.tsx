import React from 'react';
import { 
  X, 
  Flame, 
  ShieldAlert, 
  Cpu, 
  MapPin, 
  Users, 
  Hospital, 
  Radio, 
  AlertTriangle, 
  Navigation, 
  CheckCircle2, 
  Sparkles,
  ArrowRight,
  TrendingUp,
  Activity,
  HeartPulse,
  Send,
  Sliders
} from 'lucide-react';
import { HeatmapHotspot } from '../../types';
import { useSentinel } from '../../context/SentinelContext';

interface HeatmapHotspotModalProps {
  hotspot: HeatmapHotspot;
  onClose: () => void;
  onCenterMap: (lat: number, lng: number, zoom?: number) => void;
}

export const HeatmapHotspotModal: React.FC<HeatmapHotspotModalProps> = ({
  hotspot,
  onClose,
  onCenterMap
}) => {
  const { 
    triggerNotification, 
    openCasualtyModal, 
    incidents, 
    setShowAlternativeRoute,
    unitSystem 
  } = useSentinel();

  const isRescue = hotspot.category === 'RESCUE_ZONE';
  const isSensor = hotspot.category === 'SENSOR_CLUSTER';
  const isCompound = hotspot.category === 'COMPOUND_HOTSPOT';

  const casualties = hotspot.casualtyData || { injuredCount: 0, deceasedCount: 0, trappedOrMissingCount: 0 };
  const injured = casualties.injuredCount || 0;
  const trapped = casualties.trappedOrMissingCount || 0;
  const deceased = casualties.deceasedCount || 0;

  const matchingIncident = incidents.find(i => 
    i.locationName.toLowerCase().includes(hotspot.name.toLowerCase()) || 
    hotspot.name.toLowerCase().includes(i.locationName.toLowerCase())
  );

  const handleOpenCasualtyTriage = () => {
    if (matchingIncident) {
      openCasualtyModal(matchingIncident);
    } else {
      // Trigger notification
      triggerNotification({
        recipient: 'FIELD_OFFICER',
        recipientLabel: 'DEOC Medical Desk',
        title: `Casualty Triage Active: ${hotspot.name}`,
        message: `Triage protocol active. Immediate SAR teams assigned.`,
        channel: 'SMS',
        severity: 'HIGH'
      });
    }
  };

  const handleBroadcastCapWarning = () => {
    triggerNotification({
      recipient: 'CITIZEN_SMS',
      recipientLabel: 'Cell Broadcast Alert',
      title: `URGENT EVACUATION WARNING: ${hotspot.name}`,
      message: `Emergency Alert: Active landslide / unstable slope risk in ${hotspot.name}. Move to higher stable ground immediately!`,
      channel: 'CAP_BROADCAST',
      severity: 'CRITICAL'
    });
  };

  const handleActivateDetour = () => {
    setShowAlternativeRoute(true);
    triggerNotification({
      recipient: 'DISTRICT_AUTHORITY',
      recipientLabel: 'Highway Traffic Division',
      title: `Emergency Detour Activated`,
      message: `Bypass route enabled for traffic diversion around ${hotspot.name}.`,
      channel: 'APP_PUSH',
      severity: 'MEDIUM'
    });
  };

  return (
    <div className="absolute bottom-3 right-3 z-30 w-80 md:w-96 max-h-[85vh] overflow-y-auto bg-slate-900/98 backdrop-blur-2xl border border-slate-700/90 rounded-2xl p-4 shadow-2xl animate-in fade-in slide-in-from-bottom-2 duration-200">
      
      {/* Header */}
      <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2.5">
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-white shadow-lg ${
            isCompound
              ? 'bg-gradient-to-br from-fuchsia-600 to-rose-600 animate-pulse'
              : isRescue
              ? 'bg-gradient-to-br from-rose-600 to-red-600'
              : 'bg-gradient-to-br from-amber-500 to-orange-600'
          }`}>
            {isCompound ? <Flame className="w-5 h-5" /> : isRescue ? <ShieldAlert className="w-5 h-5" /> : <Cpu className="w-5 h-5" />}
          </div>
          <div>
            <span className={`text-[10px] font-mono font-bold uppercase tracking-wider px-1.5 py-0.5 rounded border ${
              isCompound
                ? 'bg-fuchsia-950 border-fuchsia-700 text-fuchsia-300'
                : isRescue
                ? 'bg-rose-950 border-rose-700 text-rose-300'
                : 'bg-amber-950 border-amber-700 text-amber-300'
            }`}>
              {isCompound ? '⚡ Multi-Hazard Epicenter' : isRescue ? '🚨 Active Rescue Zone' : '📡 Dense Sensor Cluster'}
            </span>
            <h3 className="text-sm font-bold text-white flex items-center gap-1.5 mt-0.5">
              <span>{hotspot.flag}</span>
              <span className="truncate">{hotspot.name}</span>
            </h3>
          </div>
        </div>

        <button
          onClick={onClose}
          className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="mt-3 space-y-3 text-xs">
        
        {/* Urgency Rank Header */}
        <div className={`p-3 rounded-xl border flex items-center justify-between ${
          hotspot.urgencyScore >= 80
            ? 'bg-rose-950/50 border-rose-800/80 text-rose-200'
            : hotspot.urgencyScore >= 60
            ? 'bg-orange-950/50 border-orange-800/80 text-orange-200'
            : 'bg-amber-950/50 border-amber-800/80 text-amber-200'
        }`}>
          <div>
            <div className="text-[10px] uppercase font-mono tracking-wider opacity-80">
              Immediate Prioritization Index
            </div>
            <div className="text-lg font-black tracking-tight">
              {hotspot.urgencyScore >= 85 ? 'TIER 1 • MASS RESCUE' : hotspot.urgencyScore >= 65 ? 'TIER 2 • HIGH THREAT' : 'TIER 3 • MONITORING'}
            </div>
          </div>

          <div className="text-right">
            <div className="text-2xl font-black font-mono">
              {hotspot.urgencyScore}<span className="text-xs font-normal opacity-70">/100</span>
            </div>
            <div className="text-[9px] uppercase font-mono opacity-80">Combined Score</div>
          </div>
        </div>

        {/* Rescue & Casualty Metrics (if Rescue or Compound) */}
        {(isRescue || isCompound || (injured + trapped + deceased > 0)) && (
          <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-200">
              <span className="flex items-center gap-1.5 text-rose-400">
                <HeartPulse className="w-3.5 h-3.5" />
                Casualty & Triage Breakdown
              </span>
              <span className="text-[10px] font-mono text-slate-400">{injured + trapped + deceased} Total Victims</span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="p-2 rounded-lg bg-rose-950/40 border border-rose-900/60">
                <span className="text-[10px] text-rose-400 block font-semibold">Trapped</span>
                <span className="text-base font-black text-rose-200 font-mono">{trapped}</span>
              </div>
              <div className="p-2 rounded-lg bg-amber-950/40 border border-amber-900/60">
                <span className="text-[10px] text-amber-400 block font-semibold">Injured</span>
                <span className="text-base font-black text-amber-200 font-mono">{injured}</span>
              </div>
              <div className="p-2 rounded-lg bg-slate-900 border border-slate-800">
                <span className="text-[10px] text-slate-400 block font-semibold">Deceased</span>
                <span className="text-base font-black text-slate-300 font-mono">{deceased}</span>
              </div>
            </div>

            {hotspot.assignedUnits && hotspot.assignedUnits.length > 0 && (
              <div className="pt-1.5 border-t border-slate-800/80 text-[11px] text-slate-300 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                <span className="truncate"><b>Deployed:</b> {hotspot.assignedUnits.join(', ')}</span>
              </div>
            )}
          </div>
        )}

        {/* Telemetry & Sensor Density (if Sensor or Compound) */}
        {(isSensor || isCompound || hotspot.sensorCount) && (
          <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-200">
              <span className="flex items-center gap-1.5 text-amber-400">
                <Cpu className="w-3.5 h-3.5" />
                Telemetry Cluster Readings
              </span>
              <span className="text-[10px] font-mono text-cyan-400">{hotspot.sensorCount || 2} Sensors Active</span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-center">
              <div className="p-2 rounded-lg bg-slate-900 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Avg Soil Moisture</span>
                <span className="text-base font-black text-cyan-400 font-mono">{hotspot.avgMoisture || 84}%</span>
              </div>
              <div className="p-2 rounded-lg bg-slate-900 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Peak Tilt Angle</span>
                <span className="text-base font-black text-amber-400 font-mono">{hotspot.maxTiltAngle || 16.4}°</span>
              </div>
            </div>
          </div>
        )}

        {/* Nearest Facility Connection */}
        {hotspot.nearestFacility && (
          <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between text-[11px]">
            <div className="flex items-center gap-2">
              <Hospital className="w-4 h-4 text-rose-400" />
              <div>
                <div className="text-slate-200 font-semibold">{hotspot.nearestFacility.name}</div>
                <div className="text-[10px] text-slate-400">Trauma Receiving Center</div>
              </div>
            </div>
            <div className="font-mono text-cyan-400 font-bold">
              {hotspot.nearestFacility.distanceKm} km
            </div>
          </div>
        )}

        {/* AI Action Protocol Recommendation */}
        <div className="p-3 rounded-xl bg-gradient-to-r from-cyan-950/40 to-blue-950/40 border border-cyan-800/80">
          <div className="flex items-center gap-1.5 text-cyan-300 font-bold mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Priority Tactical Action</span>
          </div>
          <p className="text-slate-300 text-[11px] leading-relaxed">
            {hotspot.recommendedAction}
          </p>
        </div>

        {/* Operational Dispatch Action Grid */}
        <div className="space-y-1.5 pt-1">
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={handleOpenCasualtyTriage}
              className="py-2 px-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 font-bold text-white shadow-md shadow-rose-950/50 flex items-center justify-center gap-1.5 transition-all text-xs"
            >
              <HeartPulse className="w-3.5 h-3.5" />
              <span>Casualty Triage</span>
            </button>

            <button
              onClick={handleBroadcastCapWarning}
              className="py-2 px-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 font-bold text-white shadow-md shadow-amber-950/50 flex items-center justify-center gap-1.5 transition-all text-xs"
            >
              <Radio className="w-3.5 h-3.5" />
              <span>CAP SMS Alert</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onCenterMap(hotspot.lat, hotspot.lng, 12)}
              className="flex-1 py-1.5 px-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-medium flex items-center justify-center gap-1 text-[11px] transition-colors"
            >
              <MapPin className="w-3 h-3 text-cyan-400" />
              <span>Center Hotspot</span>
            </button>

            <button
              onClick={handleActivateDetour}
              className="flex-1 py-1.5 px-2 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-medium flex items-center justify-center gap-1 text-[11px] transition-colors"
            >
              <Navigation className="w-3 h-3 text-emerald-400" />
              <span>Trigger Detour</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
