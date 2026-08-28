import React, { useState } from 'react';
import { 
  Sliders, 
  Play, 
  RotateCcw, 
  Sparkles, 
  BrainCircuit, 
  AlertTriangle, 
  CheckCircle2, 
  Flame, 
  CloudRain, 
  Droplets, 
  Compass, 
  Clock, 
  Layers
} from 'lucide-react';
import { calculateRiskPrediction } from '../../utils/aiPredictionEngine';

export const WhatIfSimulator: React.FC = () => {
  const [params, setParams] = useState({
    rainfall24h: 180,
    soilMoisture: 82,
    slopeAngle: 38,
    elevation: 1100,
    historicalLandslides: 7,
    terrainVulnerability: 80,
    satelliteChange: 75
  });

  const [activeScenario, setActiveScenario] = useState<string>('custom');

  const prediction = calculateRiskPrediction({
    rainfall24h: params.rainfall24h,
    soilMoisture: params.soilMoisture,
    slopeAngle: params.slopeAngle,
    elevation: params.elevation,
    historicalLandslides: params.historicalLandslides,
    terrainVulnerability: params.terrainVulnerability,
    satelliteChange: params.satelliteChange
  });

  const loadScenario = (name: string, p: typeof params) => {
    setActiveScenario(name);
    setParams(p);
  };

  const isCrit = prediction.riskScore >= 70;
  const isHigh = prediction.riskScore >= 50 && prediction.riskScore < 70;

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-cyan-950/40 to-slate-900 border border-slate-800 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs uppercase font-mono px-2 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-800 font-bold">
              Interactive Geotechnical Sandbox
            </span>
            <span className="text-xs text-slate-400 font-mono">Sensitivity Analysis Engine</span>
          </div>
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <Sliders className="w-6 h-6 text-cyan-400" />
            <span>"What-If" Multi-Variable Scenario Simulator</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Manipulate hydrological, topographic, and geotechnical variables in real-time to simulate cloudburst scenarios and inspect the resulting AI risk threshold.
          </p>
        </div>

        {/* Preset Quick Scenarios */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => loadScenario('dry', { rainfall24h: 12, soilMoisture: 22, slopeAngle: 22, elevation: 800, historicalLandslides: 1, terrainVulnerability: 25, satelliteChange: 10 })}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeScenario === 'dry' ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            1. Dry Season (Low)
          </button>
          <button
            onClick={() => loadScenario('monsoon', { rainfall24h: 85, soilMoisture: 58, slopeAngle: 32, elevation: 1100, historicalLandslides: 3, terrainVulnerability: 50, satelliteChange: 40 })}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeScenario === 'monsoon' ? 'bg-yellow-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            2. Monsoonal (Mod)
          </button>
          <button
            onClick={() => loadScenario('storm', { rainfall24h: 175, soilMoisture: 80, slopeAngle: 38, elevation: 1200, historicalLandslides: 7, terrainVulnerability: 80, satelliteChange: 75 })}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeScenario === 'storm' ? 'bg-orange-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            3. Heavy Storm (High)
          </button>
          <button
            onClick={() => loadScenario('cloudburst', { rainfall24h: 270, soilMoisture: 95, slopeAngle: 46, elevation: 1500, historicalLandslides: 9, terrainVulnerability: 95, satelliteChange: 90 })}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeScenario === 'cloudburst' ? 'bg-rose-600 text-white animate-pulse' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            4. Cloudburst (Critical)
          </button>
        </div>
      </div>

      {/* Main Sandbox Grid: Sliders on Left, Live Output on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left 7 Cols: Sliders Control Panel */}
        <div className="lg:col-span-7 p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200 flex items-center gap-2">
              <Sliders className="w-4 h-4 text-cyan-400" />
              <span>Input Simulation Parameters</span>
            </h3>
            <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950 px-2 py-0.5 rounded border border-cyan-800">
              Live Interactivity
            </span>
          </div>

          <div className="space-y-4">
            
            {/* Slider 1: Rainfall */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-200 flex items-center gap-1.5">
                  <CloudRain className="w-4 h-4 text-cyan-400" />
                  <span>24-Hour Rainfall Intensity (25% Weight)</span>
                </span>
                <span className="font-mono font-bold text-cyan-400 text-sm">
                  {params.rainfall24h} mm
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="300"
                value={params.rainfall24h}
                onChange={(e) => {
                  setParams({ ...params, rainfall24h: Number(e.target.value) });
                  setActiveScenario('custom');
                }}
                className="w-full accent-cyan-500 bg-slate-950 rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                <span>0 mm (Dry)</span>
                <span>100 mm (Warning)</span>
                <span>300 mm (Extreme)</span>
              </div>
            </div>

            {/* Slider 2: Soil Moisture */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-200 flex items-center gap-1.5">
                  <Droplets className="w-4 h-4 text-emerald-400" />
                  <span>Soil Moisture Saturation (20% Weight)</span>
                </span>
                <span className="font-mono font-bold text-emerald-400 text-sm">
                  {params.soilMoisture}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={params.soilMoisture}
                onChange={(e) => {
                  setParams({ ...params, soilMoisture: Number(e.target.value) });
                  setActiveScenario('custom');
                }}
                className="w-full accent-emerald-500 bg-slate-950 rounded-lg cursor-pointer"
              />
            </div>

            {/* Slider 3: Slope Angle */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-200 flex items-center gap-1.5">
                  <Compass className="w-4 h-4 text-amber-400" />
                  <span>Hillside Slope Gradient (20% Weight)</span>
                </span>
                <span className="font-mono font-bold text-amber-400 text-sm">
                  {params.slopeAngle}°
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="60"
                value={params.slopeAngle}
                onChange={(e) => {
                  setParams({ ...params, slopeAngle: Number(e.target.value) });
                  setActiveScenario('custom');
                }}
                className="w-full accent-amber-500 bg-slate-950 rounded-lg cursor-pointer"
              />
            </div>

            {/* Slider 4: Historical Landslides */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-200">Historical Landslide Incidents (15% Weight)</span>
                <span className="font-mono font-bold text-slate-200 text-sm">
                  {params.historicalLandslides} events
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="10"
                value={params.historicalLandslides}
                onChange={(e) => {
                  setParams({ ...params, historicalLandslides: Number(e.target.value) });
                  setActiveScenario('custom');
                }}
                className="w-full accent-cyan-500 bg-slate-950 rounded-lg cursor-pointer"
              />
            </div>

            {/* Slider 5: Terrain Vulnerability */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-200">Terrain & Lithology Vulnerability (10% Weight)</span>
                <span className="font-mono font-bold text-slate-200 text-sm">
                  {params.terrainVulnerability}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={params.terrainVulnerability}
                onChange={(e) => {
                  setParams({ ...params, terrainVulnerability: Number(e.target.value) });
                  setActiveScenario('custom');
                }}
                className="w-full accent-cyan-500 bg-slate-950 rounded-lg cursor-pointer"
              />
            </div>

            {/* Slider 6: InSAR Satellite Change */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-200">InSAR Surface Deformation Index (10% Weight)</span>
                <span className="font-mono font-bold text-slate-200 text-sm">
                  {params.satelliteChange}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={params.satelliteChange}
                onChange={(e) => {
                  setParams({ ...params, satelliteChange: Number(e.target.value) });
                  setActiveScenario('custom');
                }}
                className="w-full accent-purple-500 bg-slate-950 rounded-lg cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Right 5 Cols: Real-Time Recalculated Output */}
        <div className="lg:col-span-5 space-y-5">
          
          {/* Main Score Result Card */}
          <div className={`p-6 rounded-2xl border text-center shadow-2xl transition-all ${
            isCrit 
              ? 'bg-rose-950/50 border-rose-800 text-rose-100' 
              : isHigh 
              ? 'bg-orange-950/50 border-orange-800 text-orange-100'
              : 'bg-slate-900/90 border-slate-800 text-slate-200'
          }`}>
            <span className="text-xs uppercase font-mono tracking-wider opacity-80">
              Simulated Landslide Hazard Index
            </span>
            <div className="text-6xl font-black font-mono my-3">
              {prediction.riskScore}
              <span className="text-base font-normal text-slate-400">/100</span>
            </div>
            
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-950 border border-slate-700 text-xs font-black uppercase tracking-wider">
              <span className={`w-2.5 h-2.5 rounded-full ${isCrit ? 'bg-rose-500 animate-ping' : 'bg-cyan-400'}`}></span>
              <span>Classification: {prediction.riskLevel}</span>
            </div>

            <p className="text-xs text-slate-300 mt-4 leading-relaxed px-2 italic">
              "{prediction.explanation}"
            </p>
          </div>

          {/* Contributing Factors Live Breakdown */}
          <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Factor Contribution Percentages
            </h4>

            <div className="space-y-2 text-xs">
              {prediction.factors.map((f, i) => (
                <div key={i} className="flex items-center justify-between">
                  <span className="text-slate-400">{f.name}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-24 h-2 rounded-full bg-slate-950 overflow-hidden">
                      <div 
                        className="h-full bg-cyan-500 rounded-full"
                        style={{ width: `${Math.min(100, f.contribution * 3)}%` }}
                      />
                    </div>
                    <span className="font-mono font-bold text-slate-200 w-8 text-right">
                      {f.contribution}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
