import React from 'react';
import { Play, RotateCcw, CloudRain, AlertTriangle, CheckCircle2, ChevronRight } from 'lucide-react';
import { useSentinel } from '../../context/SentinelContext';

export const SimulationController: React.FC = () => {
  const {
    simulationStage,
    isSimulating,
    runRainfallSimulation,
    resetSimulation,
  } = useSentinel();

  const stages = [
    { stage: 0, label: 'Base', rain: '40 mm', moisture: '45%', risk: '28 (LOW)', color: 'text-emerald-400' },
    { stage: 1, label: 'Stage 1', rain: '80 mm', moisture: '58%', risk: '42 (MOD)', color: 'text-yellow-400' },
    { stage: 2, label: 'Stage 2', rain: '120 mm', moisture: '72%', risk: '58 (HIGH)', color: 'text-amber-400' },
    { stage: 3, label: 'Stage 3', rain: '180 mm', moisture: '82%', risk: '87 (CRIT)', color: 'text-red-400' },
  ];

  return (
    <div className="bg-slate-900/90 rounded-xl border border-slate-800 p-4 shadow-xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-cyan-950 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
            <CloudRain className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white tracking-tight uppercase font-mono">
              Rainfall Landslide Simulation Demo
            </h3>
            <p className="text-xs text-slate-400">
              Live automated cascade: Rainfall &uarr; &rarr; Saturation &uarr; &rarr; NH-10 Critical &rarr; Road Blocked &rarr; Response Alert
            </p>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={runRainfallSimulation}
            disabled={isSimulating}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-bold text-xs shadow-md transition-all cursor-pointer ${
              isSimulating
                ? 'bg-amber-600/80 text-white cursor-wait'
                : simulationStage === 3
                ? 'bg-red-600 hover:bg-red-500 text-white shadow-red-950'
                : 'bg-cyan-600 hover:bg-cyan-500 text-white shadow-cyan-950'
            }`}
          >
            <Play className={`w-3.5 h-3.5 ${isSimulating ? 'animate-spin' : ''}`} />
            <span>{isSimulating ? 'SIMULATING...' : 'RUN RAINFALL SIMULATION'}</span>
          </button>

          <button
            onClick={resetSimulation}
            disabled={isSimulating}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs border border-slate-700 transition-all cursor-pointer disabled:opacity-50"
            title="Reset to Initial Baseline"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>RESET</span>
          </button>
        </div>
      </div>

      {/* Stage Stepper Display */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-slate-800/80">
        {stages.map((st) => {
          const isActive = simulationStage === st.stage;
          const isPassed = simulationStage > st.stage;

          return (
            <div
              key={st.stage}
              className={`p-2.5 rounded-lg border text-xs transition-all ${
                isActive
                  ? 'bg-cyan-950/60 border-cyan-500/80 shadow-xs'
                  : isPassed
                  ? 'bg-slate-950/80 border-slate-800 opacity-80'
                  : 'bg-slate-950/40 border-slate-850 opacity-50'
              }`}
            >
              <div className="flex items-center justify-between font-mono mb-1">
                <span className="font-bold text-slate-200">{st.label}</span>
                {isActive && <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping"></span>}
                {isPassed && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
              </div>
              <div className="text-[11px] text-slate-400 flex justify-between">
                <span>Rain: {st.rain}</span>
                <span>Moist: {st.moisture}</span>
              </div>
              <div className={`font-mono font-bold text-xs mt-1 ${st.color}`}>
                Risk: {st.risk}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
