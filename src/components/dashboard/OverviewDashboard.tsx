import React from 'react';
import { 
  ShieldAlert, 
  Flame, 
  Radio, 
  Truck, 
  Home, 
  Cpu, 
  CloudRain, 
  TrendingUp, 
  Play, 
  RotateCcw, 
  AlertTriangle, 
  Navigation, 
  Layers, 
  Clock, 
  ArrowRight,
  Database,
  Satellite,
  UserCheck,
  CheckCircle2,
  ChevronRight,
  Wind,
  Droplets,
  Thermometer,
  Gauge,
  Globe2
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { useSentinel } from '../../context/SentinelContext';
import { GisMap } from '../map/GisMap';

export const OverviewDashboard: React.FC = () => {
  const {
    criticalZonesCount,
    highRiskZonesCount,
    activeAlertsCount,
    blockedRoadsCount,
    atRiskVillagesCount,
    activeSensorsCount,
    simulationStage,
    isSimulating,
    runDisasterSimulation,
    resetSimulation,
    setSimulationStageManual,
    weather,
    locations,
    priorities,
    setCurrentView,
    setSelectedLocation,
    simulateLiveSensorUpdate,
    selectedGlobalRegion,
    setSelectedGlobalRegion,
    unitSystem
  } = useSentinel();

  // Filtered locations based on selected region
  const filteredLocations = selectedGlobalRegion === 'ALL'
    ? locations
    : locations.filter(l => l.globalRegion === selectedGlobalRegion);

  const activeFocusLocation = filteredLocations[0] || locations[0];

  return (
    <div className="space-y-6 pb-12">
      
      {/* Top Simulation Banner with 4-Stage Stepper */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-slate-950 border border-slate-800 shadow-xl flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-lg transition-colors ${
            simulationStage === 4 
              ? 'bg-rose-600 text-white animate-pulse' 
              : simulationStage === 3 
              ? 'bg-amber-600 text-white' 
              : 'bg-cyan-600 text-slate-950'
          }`}>
            <Flame className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs uppercase font-mono tracking-wider text-slate-400 font-bold">
                Global Disaster Simulation Engine
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-cyan-300 font-mono">
                {activeFocusLocation?.flag} {activeFocusLocation?.name} ({activeFocusLocation?.country || 'Global Hotspot'})
              </span>
            </div>
            <h2 className="text-base font-bold text-slate-100">
              {simulationStage === 1 && 'Stage 1: Baseline Weather (Risk 28 - LOW)'}
              {simulationStage === 2 && 'Stage 2: Severe Atmospheric Surge (Risk 52 - HIGH)'}
              {simulationStage === 3 && 'Stage 3: Extreme Precipitation & Saturated Soil (Risk 74 - HIGH)'}
              {simulationStage === 4 && 'Stage 4: Critical Failure & Landslide Displacement (Risk 87 - CRITICAL)'}
            </h2>
          </div>
        </div>

        {/* 4 Stages Visual Stepper */}
        <div className="flex flex-wrap items-center gap-2">
          {[
            { stage: 1 as const, label: '1. Baseline' },
            { stage: 2 as const, label: '2. Heavy Precip' },
            { stage: 3 as const, label: '3. Saturated Soil' },
            { stage: 4 as const, label: '4. Critical Slip' }
          ].map(s => (
            <button
              key={s.stage}
              onClick={() => setSimulationStageManual(s.stage)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all ${
                simulationStage === s.stage
                  ? s.stage === 4
                    ? 'bg-rose-600 text-white shadow-lg shadow-rose-900/50'
                    : 'bg-cyan-600 text-white shadow-lg shadow-cyan-900/40'
                  : 'bg-slate-800/80 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              {s.label}
            </button>
          ))}

          <button
            onClick={runDisasterSimulation}
            disabled={isSimulating}
            className="ml-2 px-4 py-1.5 rounded-lg bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-rose-950/40 transition-all active:scale-95 disabled:opacity-50"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>{isSimulating ? 'Simulating...' : 'Auto Run'}</span>
          </button>
        </div>
      </div>

      {/* Top 6 KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3.5">
        
        {/* KPI 1: Critical Zones */}
        <div 
          onClick={() => setCurrentView('map')}
          className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-rose-500/50 transition-all cursor-pointer group shadow-lg"
        >
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-semibold">Critical Zones</span>
            <ShieldAlert className="w-4 h-4 text-rose-500 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-2xl lg:text-3xl font-black font-mono text-rose-400">
            {criticalZonesCount}
          </div>
          <div className="text-[10px] text-slate-400 mt-1 flex items-center gap-1">
            <span className="text-rose-400">Score &ge; 70</span> • Phase Red
          </div>
        </div>

        {/* KPI 2: High Risk Zones */}
        <div 
          onClick={() => setCurrentView('map')}
          className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-orange-500/50 transition-all cursor-pointer group shadow-lg"
        >
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-semibold">High Risk Zones</span>
            <Flame className="w-4 h-4 text-orange-500 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-2xl lg:text-3xl font-black font-mono text-orange-400">
            {highRiskZonesCount}
          </div>
          <div className="text-[10px] text-slate-400 mt-1 flex items-center gap-1">
            <span className="text-orange-400">Score 50–69</span> • Active Creep
          </div>
        </div>

        {/* KPI 3: Active Alerts */}
        <div 
          onClick={() => setCurrentView('alerts')}
          className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-cyan-500/50 transition-all cursor-pointer group shadow-lg"
        >
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-semibold">Active Alerts</span>
            <Radio className="w-4 h-4 text-cyan-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-2xl lg:text-3xl font-black font-mono text-cyan-400">
            {activeAlertsCount}
          </div>
          <div className="text-[10px] text-slate-400 mt-1 flex items-center gap-1">
            <span>Multilingual CAP</span>
          </div>
        </div>

        {/* KPI 4: Blocked Roads */}
        <div 
          onClick={() => setCurrentView('roads')}
          className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-amber-500/50 transition-all cursor-pointer group shadow-lg"
        >
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-semibold">Blocked Corridors</span>
            <Truck className="w-4 h-4 text-amber-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-2xl lg:text-3xl font-black font-mono text-amber-400">
            {blockedRoadsCount}
          </div>
          <div className="text-[10px] text-slate-400 mt-1 flex items-center gap-1">
            <span className="text-cyan-400">Detour Routing Active</span>
          </div>
        </div>

        {/* KPI 5: At-Risk Settlements */}
        <div 
          onClick={() => setCurrentView('emergency')}
          className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-indigo-500/50 transition-all cursor-pointer group shadow-lg"
        >
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-semibold">At-Risk Towns</span>
            <Home className="w-4 h-4 text-indigo-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-2xl lg:text-3xl font-black font-mono text-indigo-300">
            {atRiskVillagesCount}
          </div>
          <div className="text-[10px] text-slate-400 mt-1 flex items-center gap-1">
            <span>Priority Evacuation Matrix</span>
          </div>
        </div>

        {/* KPI 6: Active Sensors */}
        <div 
          onClick={() => setCurrentView('sensors')}
          className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-emerald-500/50 transition-all cursor-pointer group shadow-lg"
        >
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-[11px] font-semibold">Active Sensors</span>
            <Cpu className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-2xl lg:text-3xl font-black font-mono text-emerald-400">
            {activeSensorsCount}
          </div>
          <div className="text-[10px] text-slate-400 mt-1 flex items-center gap-1">
            <span>Soil Piezometers & InSAR</span>
          </div>
        </div>
      </div>

      {/* Main Center Grid: Interactive GIS Map & Quick Operational Feeds */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Large GIS Risk Map */}
        <div className="lg:col-span-2 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <Layers className="w-4 h-4 text-cyan-400" />
                <span>Geospatial Risk Intelligence — Global Terrain Map</span>
              </h3>
            </div>
            <button
              onClick={() => setCurrentView('map')}
              className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 flex items-center gap-1 transition-colors"
            >
              <span>Full Screen Map</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <GisMap fullScreen={false} />
        </div>

        {/* Right 1 Col: Live Weather Simulation & Emergency Priorities */}
        <div className="space-y-6">
          
          {/* Weather Simulation Card with 12h Forecast Chart */}
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <CloudRain className="w-4 h-4 text-cyan-400" />
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                  Global GPM Precipitation Radar
                </h4>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-cyan-400">
                12h Forecast
              </span>
            </div>

            {/* Current Atmospheric Telemetry Metrics */}
            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Precipitation</span>
                <span className="font-mono font-bold text-base text-cyan-400">
                  {unitSystem === 'METRIC' ? `${weather.rainfallCurrentMm} mm` : `${(weather.rainfallCurrentMm / 25.4).toFixed(1)} in`}
                </span>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Relative Humidity</span>
                <span className="font-mono font-bold text-base text-slate-200">{weather.humidityPercent}%</span>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Wind Velocity</span>
                <span className="font-mono font-bold text-base text-slate-200">
                  {unitSystem === 'METRIC' ? `${weather.windSpeedKmh} km/h` : `${(weather.windSpeedKmh * 0.621371).toFixed(1)} mph`}
                </span>
              </div>
            </div>

            {/* 12-Hour Rainfall & Risk Curve Chart */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span>Rainfall Intensity vs. Projected Risk</span>
                <span className="text-cyan-400 font-mono">00:00 - 12:00 UTC</span>
              </div>

              <div className="h-36 w-full pt-1">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={weather.forecast12h}>
                    <defs>
                      <linearGradient id="rainGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.0}/>
                      </linearGradient>
                      <linearGradient id="riskGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ef4444" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="#ef4444" stopOpacity={0.0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="time" stroke="#64748b" tick={{ fontSize: 9 }} />
                    <YAxis stroke="#64748b" tick={{ fontSize: 9 }} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '11px' }}
                      formatter={(val: any, name: any) => [
                        name === 'rainfallMm' 
                          ? (unitSystem === 'METRIC' ? `${val} mm` : `${(val / 25.4).toFixed(2)} in`)
                          : `${val}/100 Risk`,
                        name === 'rainfallMm' ? 'Precipitation' : 'Projected Landslide Risk'
                      ] as [string, string]}
                    />
                    <Area type="monotone" dataKey="rainfallMm" stroke="#06b6d4" strokeWidth={2} fillOpacity={1} fill="url(#rainGrad)" />
                    <Area type="monotone" dataKey="projectedRiskScore" stroke="#ef4444" strokeWidth={2} fillOpacity={1} fill="url(#riskGrad)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <p className="text-[10px] text-slate-400 leading-snug">
                Excessive pore-water pressure triggers exponential slope shear degradation across vulnerable mountain cordilleras.
              </p>
            </div>
          </div>

          {/* Emergency Response Prioritisation Summary */}
          <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-rose-500" />
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                  Priority Response Matrix
                </h4>
              </div>
              <button
                onClick={() => setCurrentView('emergency')}
                className="text-[10px] text-cyan-400 font-semibold hover:underline"
              >
                View All
              </button>
            </div>

            <div className="space-y-2 max-h-56 overflow-y-auto">
              {priorities.slice(0, 3).map((item, idx) => (
                <div
                  key={item.id}
                  className={`p-3 rounded-xl border text-xs ${
                    idx === 0
                      ? 'bg-rose-950/60 border-rose-800/90 text-rose-100'
                      : idx === 1
                      ? 'bg-orange-950/50 border-orange-800/80 text-orange-100'
                      : 'bg-slate-800/80 border-slate-700 text-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-1.5">
                      <span>{item.flag}</span>
                      <span className="font-mono font-black text-xs px-2 py-0.5 rounded bg-slate-950/80 text-cyan-400 border border-slate-700">
                        PRIORITY {item.rank}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono">
                      Risk: <strong className="text-rose-400">{item.riskScore}/100</strong>
                    </span>
                  </div>

                  <div className="font-bold text-slate-100 text-sm">{item.targetName}</div>
                  <div className="text-[11px] text-slate-300 mt-0.5">
                    Pop: {item.populationAffected.toLocaleString()} • Corridor: <span className="font-semibold text-rose-400">{item.roadStatus}</span> • Hospital: {unitSystem === 'METRIC' ? `${item.distanceToHospitalKm} km` : `${(item.distanceToHospitalKm * 0.621371).toFixed(1)} mi`}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1 italic">
                    Action: {item.recommendedAction}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Integrated Data Sources Panel (Prompt Requirement 24) */}
      <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-800">
          <div>
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <Database className="w-4 h-4 text-cyan-400" />
              <span>Integrated International Data Sources & Remote Sensing Feeds</span>
            </h3>
            <p className="text-xs text-slate-400">
              Live ingest channels synthesized by the SENTINEL-GLOBAL deterministic risk fusion engine.
            </p>
          </div>

          <button
            onClick={simulateLiveSensorUpdate}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-cyan-300 flex items-center gap-1.5 transition-colors"
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>Simulate Telemetry Ingest</span>
          </button>
        </div>

        {/* 7 Integrated Data Source Badges */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
          {[
            { name: 'GPM Precipitation Radar', status: 'LIVE', desc: 'NASA GPM IMERG Constellation', color: 'text-cyan-400 border-cyan-800/80 bg-cyan-950/40' },
            { name: 'Soil Piezometers & Tilt', status: 'LIVE', desc: 'LoRaWAN Inclinometer Mesh', color: 'text-emerald-400 border-emerald-800/80 bg-emerald-950/40' },
            { name: 'Digital Elevation (DEM)', status: 'ACTIVE', desc: 'Copernicus & SRTM 30m Topo', color: 'text-slate-300 border-slate-700 bg-slate-800/50' },
            { name: 'Historical Landslide DB', status: 'INTEGRATED', desc: 'UNDRR / USGS 25-Yr Records', color: 'text-slate-300 border-slate-700 bg-slate-800/50' },
            { name: 'Satellite InSAR Velocities', status: 'LIVE', desc: 'Sentinel-1 & ALOS-2 Surface Creep', color: 'text-purple-300 border-purple-800/80 bg-purple-950/40' },
            { name: 'Citizen & Drone Reports', status: 'LIVE', desc: 'Mobile Field Portal & UN-SPIDER', color: 'text-amber-300 border-amber-800/80 bg-amber-950/40' },
            { name: 'Transport & Corridor Grid', status: 'LIVE', desc: 'OpenStreetMap & National Transit', color: 'text-blue-300 border-blue-800/80 bg-blue-950/40' }
          ].map((src, i) => (
            <div key={i} className={`p-3 rounded-xl border ${src.color} flex flex-col justify-between`}>
              <div className="flex items-center justify-between mb-1">
                <CheckCircle2 className="w-3.5 h-3.5 opacity-80" />
                <span className="text-[9px] font-mono font-bold px-1.5 py-0.2 rounded bg-slate-950 border border-slate-800 uppercase">
                  {src.status}
                </span>
              </div>
              <div>
                <div className="font-bold text-xs text-slate-100 leading-tight">{src.name}</div>
                <div className="text-[10px] text-slate-400 mt-0.5">{src.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
