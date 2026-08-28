import React from 'react';
import { SensorData } from '../../types';
import { useSentinel } from '../../context/SentinelContext';
import { Radio, RefreshCw, Battery, Thermometer, Droplets, Compass, AlertCircle } from 'lucide-react';

interface SensorDashboardProps {
  sensors: SensorData[];
}

export const SensorDashboard: React.FC<SensorDashboardProps> = ({ sensors }) => {
  const { simulateSensorUpdate, isUpdatingSensors } = useSentinel();

  return (
    <div className="bg-slate-900/80 rounded-xl border border-slate-800 p-4 lg:p-5 shadow-xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-cyan-950 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
            <Radio className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-white tracking-tight">
                Sub-Surface Telemetry & IoT Sensor Grid
              </h3>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                SIMULATED SENSOR DATA
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Real-time inclinometer tilt, volumetric soil moisture probes, and solar battery telemetry
            </p>
          </div>
        </div>

        <button
          onClick={simulateSensorUpdate}
          disabled={isUpdatingSensors}
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs shadow-md shadow-cyan-950 transition-all cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isUpdatingSensors ? 'animate-spin' : ''}`} />
          <span>SIMULATE UPDATE</span>
        </button>
      </div>

      {/* Sensor Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3">
        {sensors.map((sensor) => {
          const isCritical = sensor.status === 'CRITICAL';
          const isWarning = sensor.status === 'WARNING';

          return (
            <div
              key={sensor.id}
              className={`p-3 rounded-xl border transition-all ${
                isCritical
                  ? 'bg-red-950/40 border-red-700/80 shadow-md shadow-red-950/20'
                  : isWarning
                  ? 'bg-amber-950/30 border-amber-700/70'
                  : 'bg-slate-950/70 border-slate-800/80'
              }`}
            >
              <div className="flex items-center justify-between border-b border-slate-800/60 pb-2 mb-2">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
                  <span className="font-mono font-black text-white text-xs">{sensor.id}</span>
                </div>
                <span className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold ${
                  isCritical ? 'bg-red-600 text-white' :
                  isWarning ? 'bg-amber-500 text-slate-950' : 'bg-emerald-950 text-emerald-300 border border-emerald-700'
                }`}>
                  {sensor.status}
                </span>
              </div>

              <div className="text-xs font-semibold text-slate-200 truncate mb-2.5" title={sensor.locationName}>
                {sensor.locationName}
              </div>

              <div className="grid grid-cols-2 gap-1.5 text-xs">
                <div className="bg-slate-900/80 p-1.5 rounded border border-slate-800">
                  <div className="flex items-center gap-1 text-[10px] text-slate-400">
                    <Droplets className="w-3 h-3 text-blue-400" /> Moisture
                  </div>
                  <div className="font-mono font-bold text-slate-100 mt-0.5">{sensor.soilMoisture}%</div>
                </div>

                <div className="bg-slate-900/80 p-1.5 rounded border border-slate-800">
                  <div className="flex items-center gap-1 text-[10px] text-slate-400">
                    <Compass className="w-3 h-3 text-amber-400" /> Tilt Angle
                  </div>
                  <div className="font-mono font-bold text-slate-100 mt-0.5">{sensor.tiltAngle}°</div>
                </div>

                <div className="bg-slate-900/80 p-1.5 rounded border border-slate-800">
                  <div className="flex items-center gap-1 text-[10px] text-slate-400">
                    <Thermometer className="w-3 h-3 text-rose-400" /> Temp
                  </div>
                  <div className="font-mono font-bold text-slate-100 mt-0.5">{sensor.temperature}°C</div>
                </div>

                <div className="bg-slate-900/80 p-1.5 rounded border border-slate-800">
                  <div className="flex items-center gap-1 text-[10px] text-slate-400">
                    <Battery className="w-3 h-3 text-emerald-400" /> Battery
                  </div>
                  <div className="font-mono font-bold text-slate-100 mt-0.5">{sensor.battery}%</div>
                </div>
              </div>

              <div className="mt-2 text-[10px] text-slate-500 font-mono text-right">
                Updated {sensor.lastUpdate}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
