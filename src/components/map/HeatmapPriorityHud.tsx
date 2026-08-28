import React, { useState } from 'react';
import { 
  Flame, 
  ShieldAlert, 
  Cpu, 
  Radio, 
  Crosshair, 
  Sliders, 
  ChevronDown, 
  ChevronUp, 
  AlertTriangle, 
  CheckCircle2, 
  Users, 
  Hospital, 
  Sparkles,
  Layers,
  ArrowRight,
  TrendingUp,
  Activity
} from 'lucide-react';
import { HeatmapHotspot, HeatmapFilterMode } from '../../types';
import { useSentinel } from '../../context/SentinelContext';

interface HeatmapPriorityHudProps {
  hotspots: HeatmapHotspot[];
  selectedHotspot: HeatmapHotspot | null;
  onSelectHotspot: (hotspot: HeatmapHotspot) => void;
  onFocusHotspot: (lat: number, lng: number, zoom?: number) => void;
  filterMode: HeatmapFilterMode;
  setFilterMode: (mode: HeatmapFilterMode) => void;
  heatmapIntensity: number;
  setHeatmapIntensity: (val: number) => void;
  radiusMultiplier: number;
  setRadiusMultiplier: (val: number) => void;
  pulseEnabled: boolean;
  setPulseEnabled: (val: boolean) => void;
}

export const HeatmapPriorityHud: React.FC<HeatmapPriorityHudProps> = ({
  hotspots,
  selectedHotspot,
  onSelectHotspot,
  onFocusHotspot,
  filterMode,
  setFilterMode,
  heatmapIntensity,
  setHeatmapIntensity,
  radiusMultiplier,
  setRadiusMultiplier,
  pulseEnabled,
  setPulseEnabled
}) => {
  const { 
    mapLayers, 
    toggleMapLayer, 
    triggerNotification, 
    openCasualtyModal, 
    incidents,
    setShowAlternativeRoute
  } = useSentinel();

  const [isCollapsed, setIsCollapsed] = useState<boolean>(false);
  const [showSettings, setShowSettings] = useState<boolean>(false);

  // Filter hotspots according to mode
  const filteredHotspots = hotspots.filter(h => {
    if (filterMode === 'RESCUE_ONLY') return h.category === 'RESCUE_ZONE' || h.category === 'COMPOUND_HOTSPOT';
    if (filterMode === 'SENSORS_ONLY') return h.category === 'SENSOR_CLUSTER' || h.category === 'COMPOUND_HOTSPOT';
    if (filterMode === 'CRITICAL_URGENCY') return h.urgencyScore >= 75;
    return true;
  });

  const rescueCount = hotspots.filter(h => h.category === 'RESCUE_ZONE' || h.category === 'COMPOUND_HOTSPOT').length;
  const sensorCount = hotspots.filter(h => h.category === 'SENSOR_CLUSTER' || h.category === 'COMPOUND_HOTSPOT').length;
  const criticalCount = hotspots.filter(h => h.urgencyScore >= 75).length;

  const handleQuickDispatch = (hotspot: HeatmapHotspot, e: React.MouseEvent) => {
    e.stopPropagation();
    
    // Find matching incident if any
    const matchingInc = incidents.find(i => 
      i.locationName.toLowerCase().includes(hotspot.name.toLowerCase()) || 
      hotspot.name.toLowerCase().includes(i.locationName.toLowerCase())
    );

    if (matchingInc) {
      openCasualtyModal(matchingInc);
    } else {
      triggerNotification({
        recipient: 'FIELD_OFFICER',
        recipientLabel: 'DEOC Tactical Commander',
        title: `Priority Dispatch: ${hotspot.name}`,
        message: `Priority SAR units dispatched to Urgency Rank [${hotspot.urgencyScore}%]. Protocol active.`,
        channel: 'VHF_RADIO',
        severity: 'HIGH'
      });
    }
  };

  return (
    <div className="absolute top-3 left-3 z-20 max-w-[340px] sm:max-w-[380px] w-full bg-slate-900/95 backdrop-blur-xl border border-slate-700/90 rounded-2xl shadow-2xl overflow-hidden transition-all duration-300">
      
      {/* Header Banner */}
      <div className="p-3.5 bg-gradient-to-r from-slate-900 via-slate-900 to-slate-950 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="relative flex items-center justify-center">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-rose-600 via-orange-600 to-amber-500 flex items-center justify-center text-white shadow-md shadow-rose-950/50">
              <Flame className="w-4 h-4 animate-pulse" />
            </div>
            {pulseEnabled && (
              <div className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping"></div>
            )}
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h3 className="text-xs font-bold text-white tracking-wide uppercase font-mono">
                Real-Time Risk Heatmap
              </h3>
              <span className="text-[9px] px-1.5 py-0.2 rounded bg-rose-950/80 border border-rose-700 text-rose-300 font-mono font-bold">
                LIVE
              </span>
            </div>
            <p className="text-[10px] text-slate-400">
              Active Rescue Zones & Dense Sensor Alerts
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => setShowSettings(!showSettings)}
            className={`p-1.5 rounded-lg border transition-colors ${
              showSettings 
                ? 'bg-cyan-950 border-cyan-700 text-cyan-300' 
                : 'bg-slate-800/80 border-slate-700 text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
            title="Heatmap Settings & Controls"
          >
            <Sliders className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-1.5 rounded-lg bg-slate-800/80 border border-slate-700 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            title={isCollapsed ? "Expand Matrix" : "Collapse Matrix"}
          >
            {isCollapsed ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Expandable Heatmap Visual Settings Panel */}
      {showSettings && !isCollapsed && (
        <div className="p-3 bg-slate-950/90 border-b border-slate-800 text-xs space-y-2.5 animate-in fade-in">
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-300">
            <span className="flex items-center gap-1.5">
              <Sliders className="w-3 h-3 text-cyan-400" />
              Thermal Visualization Tuning
            </span>
            <span className="text-[10px] text-slate-500 font-mono">Shader v2.4</span>
          </div>

          {/* Intensity Slider */}
          <div className="space-y-1">
            <div className="flex justify-between text-[10px] text-slate-400">
              <span>Heat Radiance Intensity</span>
              <span className="font-mono text-cyan-400 font-bold">{Math.round(heatmapIntensity * 100)}%</span>
            </div>
            <input
              type="range"
              min="0.2"
              max="1.0"
              step="0.05"
              value={heatmapIntensity}
              onChange={(e) => setHeatmapIntensity(parseFloat(e.target.value))}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-500"
            />
          </div>

          {/* Radius Multiplier Slider */}
          <div className="space-y-1">
            <div className="flex justify-between text-[10px] text-slate-400">
              <span>Cluster Radial Spread</span>
              <span className="font-mono text-cyan-400 font-bold">{radiusMultiplier.toFixed(1)}x</span>
            </div>
            <input
              type="range"
              min="0.6"
              max="1.8"
              step="0.1"
              value={radiusMultiplier}
              onChange={(e) => setRadiusMultiplier(parseFloat(e.target.value))}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-500"
            />
          </div>

          {/* Layer Sub-Toggles */}
          <div className="grid grid-cols-2 gap-1.5 pt-1">
            <button
              onClick={() => toggleMapLayer('rescueZonesHeatmap')}
              className={`px-2 py-1.5 rounded-lg border text-[10px] font-semibold flex items-center justify-between transition-all ${
                mapLayers.rescueZonesHeatmap
                  ? 'bg-rose-950/70 border-rose-700 text-rose-200'
                  : 'bg-slate-900 border-slate-800 text-slate-500'
              }`}
            >
              <span className="flex items-center gap-1">
                <ShieldAlert className="w-3 h-3 text-rose-400" />
                Rescue Layer
              </span>
              <span className="text-[9px] font-mono">{mapLayers.rescueZonesHeatmap ? 'ON' : 'OFF'}</span>
            </button>

            <button
              onClick={() => toggleMapLayer('denseSensorHeatmap')}
              className={`px-2 py-1.5 rounded-lg border text-[10px] font-semibold flex items-center justify-between transition-all ${
                mapLayers.denseSensorHeatmap
                  ? 'bg-amber-950/70 border-amber-700 text-amber-200'
                  : 'bg-slate-900 border-slate-800 text-slate-500'
              }`}
            >
              <span className="flex items-center gap-1">
                <Cpu className="w-3 h-3 text-amber-400" />
                Sensor Layer
              </span>
              <span className="text-[9px] font-mono">{mapLayers.denseSensorHeatmap ? 'ON' : 'OFF'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Content Body */}
      {!isCollapsed && (
        <div className="p-3 space-y-2.5">
          
          {/* Quick Filter Switcher Pills */}
          <div className="grid grid-cols-4 gap-1 text-[10px]">
            <button
              onClick={() => setFilterMode('ALL')}
              className={`py-1 px-1.5 rounded-lg font-medium text-center transition-all ${
                filterMode === 'ALL'
                  ? 'bg-cyan-600 text-white font-bold shadow-sm'
                  : 'bg-slate-800/80 text-slate-400 hover:text-slate-200'
              }`}
            >
              All ({hotspots.length})
            </button>

            <button
              onClick={() => setFilterMode('RESCUE_ONLY')}
              className={`py-1 px-1.5 rounded-lg font-medium text-center transition-all flex items-center justify-center gap-1 ${
                filterMode === 'RESCUE_ONLY'
                  ? 'bg-rose-600 text-white font-bold shadow-sm'
                  : 'bg-slate-800/80 text-slate-400 hover:text-slate-200'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-rose-400"></span>
              <span>Rescue ({rescueCount})</span>
            </button>

            <button
              onClick={() => setFilterMode('SENSORS_ONLY')}
              className={`py-1 px-1.5 rounded-lg font-medium text-center transition-all flex items-center justify-center gap-1 ${
                filterMode === 'SENSORS_ONLY'
                  ? 'bg-amber-600 text-white font-bold shadow-sm'
                  : 'bg-slate-800/80 text-slate-400 hover:text-slate-200'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
              <span>Sensors ({sensorCount})</span>
            </button>

            <button
              onClick={() => setFilterMode('CRITICAL_URGENCY')}
              className={`py-1 px-1.5 rounded-lg font-medium text-center transition-all flex items-center justify-center gap-1 ${
                filterMode === 'CRITICAL_URGENCY'
                  ? 'bg-fuchsia-600 text-white font-bold shadow-sm'
                  : 'bg-slate-800/80 text-slate-400 hover:text-slate-200'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-fuchsia-400"></span>
              <span>&gt;75% ({criticalCount})</span>
            </button>
          </div>

          {/* Priority Ranking List */}
          <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
            {filteredHotspots.length === 0 ? (
              <div className="p-4 text-center text-slate-500 text-xs">
                No active hotspots match filter.
              </div>
            ) : (
              filteredHotspots.map((hotspot, idx) => {
                const isSelected = selectedHotspot?.id === hotspot.id;
                const isRescue = hotspot.category === 'RESCUE_ZONE';
                const isSensor = hotspot.category === 'SENSOR_CLUSTER';
                const isCompound = hotspot.category === 'COMPOUND_HOTSPOT';

                return (
                  <div
                    key={hotspot.id}
                    onClick={() => {
                      onSelectHotspot(hotspot);
                      onFocusHotspot(hotspot.lat, hotspot.lng, 10);
                    }}
                    className={`p-2.5 rounded-xl border transition-all cursor-pointer group ${
                      isSelected
                        ? 'bg-slate-800 border-cyan-500 shadow-md ring-1 ring-cyan-500/50'
                        : 'bg-slate-950/70 hover:bg-slate-800/70 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2 min-w-0">
                        {/* Rank Badge */}
                        <div className={`w-5 h-5 rounded-md flex items-center justify-center font-mono font-bold text-[10px] shrink-0 ${
                          idx === 0 
                            ? 'bg-rose-600 text-white shadow-sm' 
                            : idx === 1 
                            ? 'bg-orange-600 text-white' 
                            : 'bg-slate-800 text-slate-300'
                        }`}>
                          #{idx + 1}
                        </div>

                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs">{hotspot.flag}</span>
                            <h4 className="text-xs font-bold text-slate-100 truncate group-hover:text-cyan-300 transition-colors">
                              {hotspot.name}
                            </h4>
                          </div>

                          <div className="text-[10px] text-slate-400 flex items-center gap-1.5 mt-0.5">
                            {isCompound && (
                              <span className="text-fuchsia-400 font-bold flex items-center gap-0.5">
                                ⚡ Multi-Hazard Compound
                              </span>
                            )}
                            {isRescue && (
                              <span className="text-rose-400 font-semibold flex items-center gap-0.5">
                                🚨 Rescue Zone ({hotspot.casualtyData?.injuredCount || 0} Inj, {hotspot.casualtyData?.trappedOrMissingCount || 0} Trap)
                              </span>
                            )}
                            {isSensor && (
                              <span className="text-amber-400 font-semibold flex items-center gap-0.5">
                                📡 {hotspot.sensorCount} Alarm Sensors ({hotspot.avgMoisture}% Moisty)
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Urgency Score Metric */}
                      <div className="text-right shrink-0">
                        <div className={`text-xs font-mono font-black ${
                          hotspot.urgencyScore >= 80 
                            ? 'text-rose-400' 
                            : hotspot.urgencyScore >= 60 
                            ? 'text-orange-400' 
                            : 'text-amber-400'
                        }`}>
                          {hotspot.urgencyScore}%
                        </div>
                        <div className="text-[9px] uppercase font-mono text-slate-500">Urgency</div>
                      </div>
                    </div>

                    {/* Progress Bar & Quick Action */}
                    <div className="mt-2 pt-1.5 border-t border-slate-800/80 flex items-center justify-between gap-2">
                      <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            hotspot.urgencyScore >= 80
                              ? 'bg-gradient-to-r from-orange-500 to-rose-600'
                              : 'bg-gradient-to-r from-yellow-500 to-orange-500'
                          }`}
                          style={{ width: `${hotspot.urgencyScore}%` }}
                        />
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onFocusHotspot(hotspot.lat, hotspot.lng, 11);
                          }}
                          className="px-2 py-0.5 rounded bg-slate-800 hover:bg-cyan-900/60 hover:text-cyan-200 border border-slate-700 text-[10px] text-slate-300 flex items-center gap-1 transition-colors"
                          title="Center Map on this Hotspot"
                        >
                          <Crosshair className="w-2.5 h-2.5 text-cyan-400" />
                          <span>Pinpoint</span>
                        </button>

                        <button
                          onClick={(e) => handleQuickDispatch(hotspot, e)}
                          className="px-2 py-0.5 rounded bg-rose-950/80 hover:bg-rose-900 border border-rose-700 text-[10px] font-bold text-rose-200 flex items-center gap-1 transition-colors"
                          title="Trigger Immediate Action Protocol"
                        >
                          <ShieldAlert className="w-2.5 h-2.5" />
                          <span>Action</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Quick Stats Bar */}
          <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[10px] text-slate-400 font-mono">
            <span className="flex items-center gap-1 text-slate-300">
              <Activity className="w-3 h-3 text-cyan-400" />
              <span>Prioritization Matrix: Live</span>
            </span>
            <span className="text-cyan-400 font-bold">
              {filteredHotspots.length} Priority Epicenters
            </span>
          </div>

        </div>
      )}
    </div>
  );
};
