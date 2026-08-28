import React from 'react';
import { useSentinel } from '../context/SentinelContext';
import { RiskBadge, RoadStatusBadge } from '../components/common/RiskBadge';
import { RiskMap } from '../components/map/RiskMap';
import { ExplainableAiPanel } from '../features/risk/ExplainableAiPanel';
import { SimulationController } from '../features/simulation/SimulationController';
import { CriticalAlertBanner } from '../features/alerts/CriticalAlertBanner';
import { WeatherWidget } from '../features/weather/WeatherWidget';
import { SensorDashboard } from '../features/sensors/SensorDashboard';
import {
  AlertOctagon,
  AlertTriangle,
  Bell,
  Route,
  ArrowRight,
  Activity,
} from 'lucide-react';

export const OverviewPage: React.FC = () => {
  const {
    locations,
    roads,
    sensors,
    incidents,
    villages,
    weather,
    selectedLocation,
    setSelectedLocation,
    highestRiskLocation,
    criticalLocationCount,
    highLocationCount,
    activeAlertCount,
    blockedRoadCount,
    setCurrentTab,
  } = useSentinel();

  // Active highlighted location (either user selected or default highest risk NH-10)
  const activeFocusLocation = selectedLocation || highestRiskLocation || locations[0];

  return (
    <div className="space-y-6">
      
      {/* Critical Alert Broadcast Banner (appears when critical) */}
      <CriticalAlertBanner />

      {/* Primary Rainfall Disaster Simulation Controller */}
      <SimulationController />

      {/* KPI Cards Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
        
        {/* Critical Zones */}
        <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800 hover:border-red-900/60 transition-all shadow-lg">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-mono font-semibold uppercase">Critical Zones</span>
            <div className="w-7 h-7 rounded-lg bg-red-950/80 border border-red-700/60 flex items-center justify-center text-red-400">
              <AlertOctagon className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl lg:text-3xl font-black text-white font-mono">
            {criticalLocationCount}
          </div>
          <div className="text-[11px] text-red-400 mt-1 flex items-center gap-1 font-mono">
            <span>Immediate slope hazard</span>
          </div>
        </div>

        {/* High Risk Zones */}
        <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800 hover:border-amber-900/60 transition-all shadow-lg">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-mono font-semibold uppercase">High Risk Zones</span>
            <div className="w-7 h-7 rounded-lg bg-amber-950/80 border border-amber-700/60 flex items-center justify-center text-amber-400">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl lg:text-3xl font-black text-white font-mono">
            {highLocationCount}
          </div>
          <div className="text-[11px] text-amber-400 mt-1 flex items-center gap-1 font-mono">
            <span>Elevated saturation</span>
          </div>
        </div>

        {/* Active Alerts */}
        <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800 hover:border-cyan-900/60 transition-all shadow-lg">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-mono font-semibold uppercase">Active Alerts</span>
            <div className="w-7 h-7 rounded-lg bg-cyan-950/80 border border-cyan-700/60 flex items-center justify-center text-cyan-400">
              <Bell className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl lg:text-3xl font-black text-white font-mono">
            {activeAlertCount}
          </div>
          <div className="text-[11px] text-cyan-400 mt-1 flex items-center gap-1 font-mono">
            <span>Public advisories active</span>
          </div>
        </div>

        {/* Blocked Roads */}
        <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800 hover:border-red-900/60 transition-all shadow-lg">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-mono font-semibold uppercase">Blocked Roads</span>
            <div className="w-7 h-7 rounded-lg bg-rose-950/80 border border-rose-700/60 flex items-center justify-center text-rose-400">
              <Route className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl lg:text-3xl font-black text-white font-mono">
            {blockedRoadCount}
          </div>
          <div className="text-[11px] text-rose-400 mt-1 flex items-center gap-1 font-mono">
            <span>Strategic corridors cut</span>
          </div>
        </div>

      </div>

      {/* Main Grid: Interactive Map & Highest Risk Spotlight */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left 7 Cols: Interactive Map Canvas */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
              <Activity className="w-4 h-4 text-cyan-400" />
              <span>North East Regional Risk Map</span>
            </h3>
            <button
              onClick={() => setCurrentTab('map')}
              className="text-xs text-cyan-400 hover:text-cyan-300 font-semibold flex items-center gap-1 cursor-pointer"
            >
              Full GIS Center <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <RiskMap
            locations={locations}
            roads={roads}
            sensors={sensors}
            incidents={incidents}
            villages={villages}
            selectedLocation={selectedLocation}
            onSelectLocation={setSelectedLocation}
            heightClass="h-[420px] lg:h-[480px]"
          />
        </div>

        {/* Right 5 Cols: Highest-Risk Spotlight & Explainable AI */}
        <div className="lg:col-span-5 space-y-4">
          
          {/* Spotlight Card */}
          {activeFocusLocation && (
            <div className="bg-slate-900/90 rounded-xl border border-slate-800 p-4 lg:p-5 shadow-xl space-y-4">
              <div className="flex items-start justify-between gap-2 border-b border-slate-800 pb-3">
                <div>
                  <span className="text-[10px] font-mono text-red-400 font-bold uppercase tracking-wider block">
                    HIGHEST-RISK LOCATION SPOTLIGHT
                  </span>
                  <h3 className="text-lg font-black text-white tracking-tight">
                    {activeFocusLocation.name}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {activeFocusLocation.district}, {activeFocusLocation.state}
                  </p>
                </div>
                <RiskBadge level={activeFocusLocation.riskLevel} showScore={activeFocusLocation.riskScore} size="md" />
              </div>

              {/* Environmental Metrics */}
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                  <div className="text-[10px] text-slate-400 font-mono">Rainfall (24h)</div>
                  <div className="font-mono font-black text-cyan-400 text-sm mt-0.5">{activeFocusLocation.rainfall24h} mm</div>
                </div>
                <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                  <div className="text-[10px] text-slate-400 font-mono">Soil Moisture</div>
                  <div className="font-mono font-black text-blue-400 text-sm mt-0.5">{activeFocusLocation.soilMoisture}%</div>
                </div>
                <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800">
                  <div className="text-[10px] text-slate-400 font-mono">Slope Angle</div>
                  <div className="font-mono font-black text-amber-400 text-sm mt-0.5">{activeFocusLocation.slopeAngle}°</div>
                </div>
              </div>

              {/* Prediction & Protocol */}
              <div className="space-y-2 text-xs bg-slate-950/80 p-3 rounded-lg border border-slate-800">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 font-mono text-[11px]">AI Forecast Window:</span>
                  <span className="text-red-300 font-mono font-bold">High risk in next 6 hours</span>
                </div>
                <div className="pt-2 border-t border-slate-900">
                  <span className="text-[10px] font-mono text-cyan-400 uppercase font-bold block mb-0.5">
                    Recommended Immediate Action
                  </span>
                  <p className="text-slate-200 leading-snug">
                    {activeFocusLocation.recommendedAction}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Weather Widget */}
          <WeatherWidget weather={weather} />

        </div>

      </div>

      {/* Explainable AI Deep Dive Section */}
      {activeFocusLocation && (
        <div className="grid grid-cols-1 gap-6">
          <ExplainableAiPanel location={activeFocusLocation} />
        </div>
      )}

      {/* IoT Sensor Cluster Grid Preview */}
      <SensorDashboard sensors={sensors} />

    </div>
  );
};
