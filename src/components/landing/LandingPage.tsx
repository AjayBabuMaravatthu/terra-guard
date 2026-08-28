import React from 'react';
import { 
  ShieldAlert, 
  Play, 
  ArrowRight, 
  BrainCircuit, 
  Map, 
  Radio, 
  Activity, 
  CheckCircle2, 
  Compass, 
  Cpu, 
  ChevronRight,
  TrendingUp,
  Flame,
  Shield,
  Clock,
  Sparkles,
  Globe2,
  Satellite,
  Gauge
} from 'lucide-react';
import { useSentinel } from '../../context/SentinelContext';

export const LandingPage: React.FC = () => {
  const { setCurrentView, startGuidedDemo, runDisasterSimulation, setSelectedGlobalRegion } = useSentinel();

  const hotspotRegions = [
    { key: 'ALPS' as const, name: 'European Alps', flag: '🇨🇭', countries: 'Switzerland, France, Italy', risk: 'Glacial & Rockfall Surge' },
    { key: 'ANDES' as const, name: 'Andes Cordillera', flag: '🇵🇪', countries: 'Peru, Chile, Colombia', risk: 'Glacial Outburst & Mudflows' },
    { key: 'HIMALAYAS' as const, name: 'Himalayas & Karakoram', flag: '🇮🇳', countries: 'India, Nepal, Bhutan', risk: 'Monsoon Debris & Slope Failure' },
    { key: 'RING_OF_FIRE' as const, name: 'Pacific Ring of Fire', flag: '🇯🇵', countries: 'Japan, Indonesia, Philippines', risk: 'Typhoon & Seismic Liquefaction' },
    { key: 'NORTH_AMERICA' as const, name: 'Pacific Coast & Rockies', flag: '🇺🇸', countries: 'USA (CA/WA/OR), Canada (BC)', risk: 'Atmospheric Rivers & Coastal Slips' },
    { key: 'AFRICAN_RIFT' as const, name: 'East African Rift', flag: '🇺🇬', countries: 'Uganda, Kenya, Rwanda, DRC', risk: 'Volcanic Soil & Escarpment Slump' }
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col relative overflow-hidden selection:bg-cyan-500/30 selection:text-cyan-200">
      
      {/* Background Topo & Grid Lines */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(14,116,144,0.25),rgba(255,255,255,0))] pointer-events-none" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-20 pointer-events-none" />

      {/* Top Navbar */}
      <nav className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 flex items-center justify-between z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 via-blue-600 to-indigo-700 flex items-center justify-center shadow-lg shadow-cyan-500/20 ring-1 ring-cyan-400/40">
            <ShieldAlert className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-lg tracking-tight text-white">TERRA GUARD</span>
              <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-800 font-bold">
                UNDRR / WMO Ready
              </span>
            </div>
            <span className="text-xs text-slate-400">Global Multi-Hazard Terrain Intelligence & Early Warning Platform</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              setCurrentView('overview');
              startGuidedDemo();
            }}
            className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-200 transition-all"
          >
            <Play className="w-3.5 h-3.5 fill-current text-cyan-400" />
            <span>Interactive Demo</span>
          </button>

          <button
            onClick={() => setCurrentView('overview')}
            className="flex items-center gap-2 px-5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-xs font-bold text-white shadow-lg shadow-cyan-950 transition-all active:scale-95"
          >
            <span>Launch Command Center</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 sm:px-6 pt-6 pb-16 z-10 max-w-6xl mx-auto text-center">
        
        {/* Eyebrow badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/90 border border-cyan-500/30 text-cyan-300 text-xs font-semibold mb-6 shadow-xl backdrop-blur-md">
          <Satellite className="w-3.5 h-3.5 text-cyan-400" />
          <span>Copernicus Sentinel-1 InSAR + NASA GPM IMERG + LoRaWAN Telemetry</span>
        </div>

        {/* Hero Title */}
        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight text-white max-w-5xl leading-[1.1]">
          TERRA <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-teal-300 to-blue-500">GUARD</span>
        </h1>

        {/* Subtitle */}
        <p className="mt-4 text-xl sm:text-2xl font-bold text-slate-200 max-w-3xl">
          Planetary Disaster Monitoring, Slope Stability & Early Warning Platform
        </p>

        {/* Description quote */}
        <p className="mt-4 text-base sm:text-lg text-slate-400 max-w-3xl leading-relaxed">
          Unifying satellite radar interferometry, ground sensor mesh networks, and explainable AI physics to forecast slope failures and protect vulnerable communities worldwide.
        </p>

        {/* Primary Call to Actions */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <button
            onClick={() => setCurrentView('overview')}
            className="px-7 py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-black text-sm tracking-wide shadow-xl shadow-cyan-500/20 flex items-center gap-2.5 transition-all transform hover:-translate-y-0.5 active:scale-95"
          >
            <span>Open Global Command Center</span>
            <ArrowRight className="w-4 h-4 text-slate-950" />
          </button>

          <button
            onClick={() => {
              setCurrentView('overview');
              startGuidedDemo();
            }}
            className="px-7 py-3.5 rounded-xl bg-slate-900/90 hover:bg-slate-800/90 border border-slate-700 text-slate-200 font-bold text-sm shadow-xl flex items-center gap-2.5 transition-all active:scale-95"
          >
            <Play className="w-4 h-4 text-cyan-400 fill-current" />
            <span>Run 3-Min Global Disaster Simulation</span>
          </button>
        </div>

        {/* Global Hotspot Quick Selectors */}
        <div className="mt-12 w-full">
          <div className="text-xs uppercase tracking-widest text-slate-400 font-mono mb-4 flex items-center justify-center gap-2">
            <Globe2 className="w-4 h-4 text-cyan-400" />
            <span>Active International Geotechnical Hotspots</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {hotspotRegions.map(region => (
              <button
                key={region.key}
                onClick={() => {
                  setSelectedGlobalRegion(region.key);
                  setCurrentView('overview');
                }}
                className="p-3 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-800 hover:border-cyan-500/50 text-left transition-all group"
              >
                <div className="text-xl mb-1">{region.flag}</div>
                <div className="text-xs font-bold text-slate-100 group-hover:text-cyan-300 transition-colors truncate">
                  {region.name}
                </div>
                <div className="text-[10px] text-slate-400 truncate mt-0.5">{region.countries}</div>
              </button>
            ))}
          </div>
        </div>

        {/* 3 Main Feature Cards */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-5 w-full text-left">
          
          {/* Card 1: Multi-Satellite & IoT Sensor Fusion */}
          <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800/90 backdrop-blur-md hover:border-cyan-500/50 transition-all group">
            <div className="w-12 h-12 rounded-xl bg-cyan-950/80 border border-cyan-700/60 flex items-center justify-center text-cyan-400 mb-4 group-hover:scale-105 transition-transform">
              <BrainCircuit className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-100 mb-2">Global AI Prediction Engine</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Integrates NASA GPM precipitation, InSAR line-of-sight displacement velocities, borehole piezometers, and digital elevation models into explainable 0–100 risk indexes.
            </p>
          </div>

          {/* Card 2: Interactive 3D/2D Geospatial GIS */}
          <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800/90 backdrop-blur-md hover:border-cyan-500/50 transition-all group">
            <div className="w-12 h-12 rounded-xl bg-emerald-950/80 border border-emerald-700/60 flex items-center justify-center text-emerald-400 mb-4 group-hover:scale-105 transition-transform">
              <Map className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-100 mb-2">Geospatial Terrain Intelligence</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Interactive high-precision mapping with real-time risk heatmaps, LoRaWAN sensor nodes, blocked transport corridors, and instant automated alternate evacuation routes.
            </p>
          </div>

          {/* Card 3: Multi-Agency Protocol & Common Alerting Protocol */}
          <div className="p-6 rounded-2xl bg-slate-900/70 border border-slate-800/90 backdrop-blur-md hover:border-cyan-500/50 transition-all group">
            <div className="w-12 h-12 rounded-xl bg-rose-950/80 border border-rose-700/60 flex items-center justify-center text-rose-400 mb-4 group-hover:scale-105 transition-transform">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-100 mb-2">Emergency Response Prioritization</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Automated ranking of critical zones, automated dispatch recommendations for national rescue agencies (Swiss FOCP, NDRF, Cal OES, INDECI), and offline-resilient field logging.
            </p>
          </div>
        </div>

        {/* Workflow Diagram Strip */}
        <div className="mt-12 w-full p-4 rounded-xl bg-slate-900/40 border border-slate-800/60 flex flex-wrap items-center justify-around gap-2 text-[11px] font-mono text-slate-400">
          <span className="text-cyan-400 font-bold">1. SENSE (Satellites & IoT)</span>
          <span>→</span>
          <span className="text-cyan-400 font-bold">2. ANALYSE (Physics + ML)</span>
          <span>→</span>
          <span className="text-cyan-400 font-bold">3. PREDICT (Risk Scores)</span>
          <span>→</span>
          <span className="text-cyan-400 font-bold">4. MAP (GIS Overlays)</span>
          <span>→</span>
          <span className="text-cyan-400 font-bold">5. WARN (CAP Alerts)</span>
          <span>→</span>
          <span className="text-cyan-400 font-bold">6. VERIFY (Field & Drone)</span>
          <span>→</span>
          <span className="text-cyan-400 font-bold">7. RESPOND (Evacuation)</span>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 py-6 text-center text-xs text-slate-500 z-10 px-4">
        TERRA GUARD • Global Multi-Hazard Terrain Intelligence & Early Warning Architecture • Aligned with UNDRR Early Warnings for All (EW4All) & WMO CAP Standards
      </footer>
    </div>
  );
};
