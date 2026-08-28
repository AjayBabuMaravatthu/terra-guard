import React, { useState } from 'react';
import { 
  BrainCircuit, 
  Sparkles, 
  HelpCircle, 
  CheckCircle2, 
  AlertTriangle, 
  ShieldAlert, 
  Sliders, 
  RefreshCw, 
  Info,
  MapPin,
  TrendingUp,
  Activity,
  Layers
} from 'lucide-react';
import { useSentinel } from '../../context/SentinelContext';
import { calculateRiskPrediction } from '../../utils/aiPredictionEngine';
import { LocationData } from '../../types';

export const AiPredictionEngine: React.FC = () => {
  const { locations, selectedLocation, setSelectedLocation } = useSentinel();
  const [activeLocId, setActiveLocId] = useState<string>(selectedLocation?.id || locations[0].id);

  const currentLocation = locations.find(l => l.id === activeLocId) || locations[0];

  // Calculate explainable prediction for this location
  const prediction = calculateRiskPrediction({
    rainfall24h: currentLocation.rainfall24h,
    soilMoisture: currentLocation.soilMoisture,
    slopeAngle: currentLocation.slopeAngle,
    elevation: currentLocation.elevation,
    historicalLandslides: currentLocation.historicalIncidents,
    terrainVulnerability: currentLocation.terrainVulnerability,
    satelliteChange: currentLocation.satelliteChange
  });

  const handleLocationChange = (locId: string) => {
    setActiveLocId(locId);
    const found = locations.find(l => l.id === locId);
    if (found) setSelectedLocation(found);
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
              Prototype AI Risk Engine
            </span>
            <span className="text-xs text-slate-400 font-mono">Model v2.4 (Explainable XAI)</span>
          </div>
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <BrainCircuit className="w-6 h-6 text-cyan-400" />
            <span>Sub-Himalayan AI Risk Prediction & XAI Decomposition</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">
            Synthesizes multi-source hydrological, geotechnical, and remote sensing telemetry to calculate deterministic failure probability with transparent factor attribution.
          </p>
        </div>

        {/* Location Dropdown Switcher */}
        <div className="w-full md:w-72 space-y-1">
          <label className="text-[11px] font-semibold text-slate-300 flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-cyan-400" />
            <span>Select Monitored NER Zone</span>
          </label>
          <select
            value={activeLocId}
            onChange={(e) => handleLocationChange(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded-xl p-2.5 focus:border-cyan-500 focus:outline-none cursor-pointer"
          >
            {locations.map(loc => (
              <option key={loc.id} value={loc.id}>
                {loc.name} ({loc.district}, {loc.state}) - Risk {loc.riskScore}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Grid: Prediction Score + Factor Bars + Explainable Reasoning */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Col: Prediction Summary Card */}
        <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <span className="text-xs font-mono uppercase text-slate-400">Target Zone Telemetry</span>
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                {currentLocation.id}
              </span>
            </div>

            <div>
              <h3 className="text-lg font-bold text-slate-100">{currentLocation.name}</h3>
              <p className="text-xs text-slate-400">{currentLocation.district}, {currentLocation.state}</p>
            </div>

            {/* Big Risk Score Gauge */}
            <div className={`p-5 rounded-xl border text-center relative overflow-hidden ${
              isCrit 
                ? 'bg-rose-950/50 border-rose-800 text-rose-100' 
                : isHigh 
                ? 'bg-orange-950/50 border-orange-800 text-orange-100'
                : 'bg-slate-800/60 border-slate-700 text-slate-200'
            }`}>
              <div className="text-xs font-mono uppercase tracking-wider opacity-80 mb-1">
                AI Landslide Risk Score
              </div>
              <div className="text-5xl font-black font-mono tracking-tight my-2">
                {prediction.riskScore}
                <span className="text-lg font-normal text-slate-400">/100</span>
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-950/80 border border-slate-700 text-xs font-bold uppercase tracking-wider">
                <span className={`w-2 h-2 rounded-full ${isCrit ? 'bg-rose-500 animate-ping' : 'bg-cyan-400'}`}></span>
                <span>Level: {prediction.riskLevel}</span>
              </div>
            </div>

            {/* Confidence & Timing */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-3 rounded-lg bg-slate-950/70 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Prediction Confidence</span>
                <span className="font-mono font-bold text-cyan-400 text-base">{prediction.confidence}%</span>
              </div>
              <div className="p-3 rounded-lg bg-slate-950/70 border border-slate-800">
                <span className="text-[10px] text-slate-400 block">Calculated At</span>
                <span className="font-mono font-bold text-slate-200 text-base">{prediction.calculatedAt}</span>
              </div>
            </div>
          </div>

          {/* Model Weights Summary Box */}
          <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 text-[11px] space-y-1.5">
            <div className="font-semibold text-slate-300 flex items-center justify-between">
              <span>Model Weight Distribution</span>
              <span className="text-[10px] text-slate-500 font-mono">100% TOTAL</span>
            </div>
            <div className="grid grid-cols-3 gap-1 text-[10px] font-mono text-slate-400">
              <div>Rain: <strong>25%</strong></div>
              <div>Moisture: <strong>20%</strong></div>
              <div>Slope: <strong>20%</strong></div>
              <div>History: <strong>15%</strong></div>
              <div>Terrain: <strong>10%</strong></div>
              <div>InSAR: <strong>10%</strong></div>
            </div>
          </div>
        </div>

        {/* Center & Right 2 Cols: Explainable AI "Why this prediction?" & Factor Bars */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Explainable AI Decomposition Card */}
          <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-cyan-400" />
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200">
                  Explainable AI: Why This Prediction?
                </h3>
              </div>
              <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950 px-2 py-0.5 rounded border border-cyan-800">
                Attribution Analysis
              </span>
            </div>

            {/* Synthesized Plain English Reasoning Box */}
            <div className="p-4 rounded-xl bg-cyan-950/30 border border-cyan-800/80 text-cyan-100 text-xs sm:text-sm leading-relaxed">
              <p className="font-medium">
                "{prediction.explanation}"
              </p>
            </div>

            {/* Contributing Factor Contribution Bars (Prompt Requirement 9) */}
            <div className="space-y-3.5">
              <div className="text-xs font-semibold text-slate-300 flex items-center justify-between">
                <span>Contributing Geotechnical Factors</span>
                <span className="text-[10px] text-slate-400 font-mono">Weight & Relative Influence</span>
              </div>

              <div className="space-y-3">
                {prediction.factors.map((factor, idx) => (
                  <div key={idx} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-200 flex items-center gap-1.5">
                        <span>{factor.name}</span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          ({factor.value} {factor.unit})
                        </span>
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-slate-400 font-mono">Weight: {factor.weight}%</span>
                        <span className="font-mono font-bold text-cyan-400 text-xs w-10 text-right">
                          {factor.contribution}%
                        </span>
                      </div>
                    </div>

                    {/* Progress Visual Bar */}
                    <div className="w-full h-2.5 rounded-full bg-slate-950 border border-slate-800 overflow-hidden flex">
                      <div 
                        className={`h-full rounded-full transition-all duration-500 ${
                          factor.normalizedScore >= 75
                            ? 'bg-gradient-to-r from-amber-500 to-rose-500'
                            : factor.normalizedScore >= 50
                            ? 'bg-gradient-to-r from-cyan-500 to-amber-500'
                            : 'bg-gradient-to-r from-cyan-600 to-teal-400'
                        }`}
                        style={{ width: `${Math.max(8, factor.normalizedScore)}%` }}
                      />
                    </div>

                    <p className="text-[10px] text-slate-400 leading-snug">
                      {factor.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Recommended Action Protocol Card */}
          <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
              <AlertTriangle className="w-5 h-5 text-amber-400" />
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200">
                Recommended Action & Decision Checklist
              </h3>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 text-xs leading-relaxed text-slate-200">
              <strong>Primary Directive:</strong> {prediction.recommendedAction}
            </div>

            <div className="space-y-2">
              <span className="text-xs font-semibold text-slate-400 block">Mitigation Step Protocol:</span>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                {prediction.mitigationSteps.map((step, idx) => (
                  <div key={idx} className="p-2.5 rounded-lg bg-slate-950/80 border border-slate-800/80 flex items-start gap-2 text-slate-300">
                    <CheckCircle2 className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" />
                    <span>{step}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
