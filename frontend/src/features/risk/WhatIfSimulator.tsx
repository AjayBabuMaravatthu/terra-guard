import React, { useState } from 'react';
import { api } from '../../services/api';
import { RiskPredictionResult, RiskCalculationInput } from '../../types';
import { RiskBadge } from '../../components/common/RiskBadge';
import { Sliders, Calculator, ShieldCheck, AlertCircle, RefreshCw } from 'lucide-react';

export const WhatIfSimulator: React.FC = () => {
  const [params, setParams] = useState<RiskCalculationInput>({
    rainfall: 140,
    soilMoisture: 75,
    slope: 35,
    historicalActivity: 8,
    terrainVulnerability: 70,
  });

  const [result, setResult] = useState<RiskPredictionResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [hasCalculated, setHasCalculated] = useState(false);

  const handleCalculate = async () => {
    setIsLoading(true);
    try {
      // Validate inputs
      const safeParams: RiskCalculationInput = {
        rainfall: Math.max(0, Math.min(300, Number(params.rainfall) || 0)),
        soilMoisture: Math.max(0, Math.min(100, Number(params.soilMoisture) || 0)),
        slope: Math.max(0, Math.min(60, Number(params.slope) || 0)),
        historicalActivity: Math.max(0, Math.min(20, Number(params.historicalActivity) || 0)),
        terrainVulnerability: Math.max(0, Math.min(100, Number(params.terrainVulnerability) || 0)),
      };

      const res = await api.calculateRisk(safeParams);
      setResult(res);
      setHasCalculated(true);
    } catch (err) {
      console.error('Failed to calculate what-if simulation', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setParams({
      rainfall: 40,
      soilMoisture: 45,
      slope: 25,
      historicalActivity: 2,
      terrainVulnerability: 30,
    });
    setResult(null);
    setHasCalculated(false);
  };

  return (
    <div className="bg-slate-900/80 rounded-xl border border-slate-800 p-4 lg:p-6 shadow-xl">
      
      <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-5">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-indigo-950/80 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
            <Sliders className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white tracking-tight">
              Interactive What-If Scenario Simulator
            </h3>
            <p className="text-xs text-slate-400">
              Adjust geological & meteorological variables to simulate hypothetical landslide probability
            </p>
          </div>
        </div>
        <button
          onClick={handleReset}
          className="text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1 py-1 px-2.5 rounded bg-slate-800 hover:bg-slate-700 transition-colors"
        >
          <RefreshCw className="w-3 h-3" /> Reset
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Input Sliders Column */}
        <div className="lg:col-span-7 space-y-4">
          
          {/* Rainfall */}
          <div className="space-y-1.5 bg-slate-950/60 p-3 rounded-lg border border-slate-800/80">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-slate-300">24-Hour Cumulative Rainfall (mm)</span>
              <span className="font-mono text-cyan-400 font-bold">{params.rainfall} mm</span>
            </div>
            <input
              type="range"
              min={0}
              max={300}
              value={params.rainfall}
              onChange={(e) => setParams({ ...params, rainfall: Number(e.target.value) })}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-500"
            />
            <div className="flex justify-between text-[10px] text-slate-500 font-mono">
              <span>0 mm (Dry)</span>
              <span>150 mm (Heavy)</span>
              <span>300 mm (Extreme)</span>
            </div>
          </div>

          {/* Soil Moisture */}
          <div className="space-y-1.5 bg-slate-950/60 p-3 rounded-lg border border-slate-800/80">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-slate-300">Soil Saturation / Moisture (%)</span>
              <span className="font-mono text-blue-400 font-bold">{params.soilMoisture}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={params.soilMoisture}
              onChange={(e) => setParams({ ...params, soilMoisture: Number(e.target.value) })}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
            <div className="flex justify-between text-[10px] text-slate-500 font-mono">
              <span>0% (Parched)</span>
              <span>50% (Moist)</span>
              <span>100% (Fully Saturated)</span>
            </div>
          </div>

          {/* Slope Angle */}
          <div className="space-y-1.5 bg-slate-950/60 p-3 rounded-lg border border-slate-800/80">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-slate-300">Terrain Slope Angle (Degrees)</span>
              <span className="font-mono text-amber-400 font-bold">{params.slope}°</span>
            </div>
            <input
              type="range"
              min={0}
              max={60}
              value={params.slope}
              onChange={(e) => setParams({ ...params, slope: Number(e.target.value) })}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
            />
            <div className="flex justify-between text-[10px] text-slate-500 font-mono">
              <span>0° (Flat)</span>
              <span>30° (Moderate Hill)</span>
              <span>60° (Steep Cliff)</span>
            </div>
          </div>

          {/* Terrain Vulnerability & Historical Activity Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5 bg-slate-950/60 p-3 rounded-lg border border-slate-800/80">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-slate-300">Terrain Vulnerability</span>
                <span className="font-mono text-purple-400 font-bold">{params.terrainVulnerability}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={params.terrainVulnerability}
                onChange={(e) => setParams({ ...params, terrainVulnerability: Number(e.target.value) })}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-purple-500"
              />
            </div>

            <div className="space-y-1.5 bg-slate-950/60 p-3 rounded-lg border border-slate-800/80">
              <div className="flex justify-between text-xs font-semibold">
                <span className="text-slate-300">Historical Landslides</span>
                <span className="font-mono text-rose-400 font-bold">{params.historicalActivity}</span>
              </div>
              <input
                type="range"
                min={0}
                max={20}
                value={params.historicalActivity}
                onChange={(e) => setParams({ ...params, historicalActivity: Number(e.target.value) })}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-rose-500"
              />
            </div>
          </div>

          {/* Action Trigger */}
          <button
            onClick={handleCalculate}
            disabled={isLoading}
            className="w-full py-3 rounded-lg bg-cyan-600 hover:bg-cyan-500 active:scale-[0.99] text-white font-bold text-sm tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-cyan-950 transition-all cursor-pointer disabled:opacity-50"
          >
            <Calculator className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            <span>CALCULATE RISK</span>
          </button>
        </div>

        {/* Output Results Column */}
        <div className="lg:col-span-5 flex flex-col justify-between bg-slate-950/80 rounded-xl border border-slate-800 p-4">
          {hasCalculated && result ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <span className="text-xs font-mono uppercase text-slate-400 font-semibold">Predicted Risk Level</span>
                <RiskBadge level={result.riskLevel} size="md" />
              </div>

              <div className="text-center py-3 bg-slate-900/60 rounded-xl border border-slate-800/80">
                <div className="text-xs text-slate-400 font-mono uppercase mb-1">Calculated Score</div>
                <div className="text-4xl font-black text-white font-mono tracking-tight">
                  {result.riskScore}
                  <span className="text-sm font-normal text-slate-500"> / 100</span>
                </div>
                <div className="text-xs text-cyan-400 font-mono mt-1">
                  Confidence: {result.confidence}%
                </div>
              </div>

              {/* Contributing factors */}
              <div className="space-y-2">
                <div className="text-[11px] font-mono font-semibold uppercase text-slate-400">
                  Primary Drivers
                </div>
                {result.contributingFactors.slice(0, 3).map((f) => (
                  <div key={f.name} className="flex items-center justify-between text-xs py-1 border-b border-slate-900">
                    <span className="text-slate-300">{f.name}</span>
                    <span className="font-mono text-cyan-300 font-semibold">+{f.contribution} pts</span>
                  </div>
                ))}
              </div>

              {/* Recommended Action */}
              <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 text-xs">
                <span className="font-bold text-amber-300 block mb-1 font-mono uppercase text-[10px]">
                  Recommended Protocol
                </span>
                <p className="text-slate-300 leading-snug">{result.recommendedAction}</p>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-500 space-y-3">
              <Sliders className="w-10 h-10 stroke-1 text-slate-600" />
              <div>
                <p className="text-sm font-medium text-slate-300">Awaiting Simulation Input</p>
                <p className="text-xs text-slate-500 mt-1">
                  Adjust any parameters and press <b>CALCULATE RISK</b> to run the AI engine.
                </p>
              </div>
            </div>
          )}

          <div className="mt-4 pt-3 border-t border-slate-900 text-[10px] text-center font-mono text-slate-500">
            PROTOTYPE AI RISK ENGINE &bull; 0–100 SCALE
          </div>
        </div>

      </div>

    </div>
  );
};
