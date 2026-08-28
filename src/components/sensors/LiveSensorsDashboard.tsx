import React from 'react';
import { 
  Cpu, 
  RefreshCw, 
  Activity, 
  Battery, 
  Thermometer, 
  Compass, 
  Droplets, 
  AlertCircle, 
  CheckCircle2, 
  Wifi, 
  Sparkles,
  MapPin
} from 'lucide-react';
import { useSentinel } from '../../context/SentinelContext';
import { SensorData } from '../../types';

export const LiveSensorsDashboard: React.FC = () => {
  const {
    sensors,
    simulateLiveSensorUpdate,
    selectedSensor,
    setSelectedSensor,
    setCurrentView
  } = useSentinel();

  const criticalSensors = sensors.filter(s => s.status === 'CRITICAL').length;
  const warningSensors = sensors.filter(s => s.status === 'WARNING').length;
  const optimalSensors = sensors.filter(s => s.status === 'OPTIMAL').length;

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header with Live Trigger */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-slate-950 border border-slate-800 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs uppercase font-mono px-2 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-800 font-bold">
              Sub-Surface Telemetry Network
            </span>
            <span className="text-xs text-slate-400 font-mono">12 Active Nodes (LoRaWAN / InSAR Synced)</span>
          </div>
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <Cpu className="w-6 h-6 text-cyan-400" />
            <span>IoT Soil Moisture & Ground Tilt Sensor Array</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Solar-powered wireless inclinometers measuring volumetric soil water content, pore pressure, and continuous structural vector shift across high-risk NER hillsides.
          </p>
        </div>

        <button
          onClick={simulateLiveSensorUpdate}
          className="px-5 py-3 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-cyan-950/40 active:scale-95 transition-all"
        >
          <RefreshCw className="w-4 h-4 animate-spin-reverse" />
          <span>Simulate Live Update</span>
        </button>
      </div>

      {/* Quick Telemetry KPI Counters */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 block">Total IoT Nodes</span>
            <span className="text-2xl font-black font-mono text-slate-100">{sensors.length}</span>
          </div>
          <Cpu className="w-6 h-6 text-cyan-400" />
        </div>

        <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 block">Optimal / Stable</span>
            <span className="text-2xl font-black font-mono text-emerald-400">{optimalSensors}</span>
          </div>
          <CheckCircle2 className="w-6 h-6 text-emerald-500" />
        </div>

        <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 block">Warning Threshold</span>
            <span className="text-2xl font-black font-mono text-amber-400">{warningSensors}</span>
          </div>
          <AlertCircle className="w-6 h-6 text-amber-500" />
        </div>

        <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-xs text-slate-400 block">Critical Breaches</span>
            <span className="text-2xl font-black font-mono text-rose-500">{criticalSensors}</span>
          </div>
          <Activity className="w-6 h-6 text-rose-500 animate-pulse" />
        </div>
      </div>

      {/* Sensor Grid (12 Sensors) */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {sensors.map((sensor) => {
          const isCrit = sensor.status === 'CRITICAL';
          const isWarn = sensor.status === 'WARNING';

          return (
            <div
              key={sensor.id}
              onClick={() => setSelectedSensor(sensor)}
              className={`p-4 rounded-xl border transition-all cursor-pointer space-y-3.5 shadow-lg ${
                isCrit
                  ? 'bg-rose-950/40 border-rose-800 hover:border-rose-600'
                  : isWarn
                  ? 'bg-amber-950/30 border-amber-800/80 hover:border-amber-600'
                  : 'bg-slate-900/80 border-slate-800 hover:border-cyan-500/50'
              }`}
            >
              {/* Card Header */}
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-xs px-2 py-0.5 rounded bg-slate-950 border border-slate-700 text-cyan-400">
                    {sensor.id}
                  </span>
                  <span className="font-bold text-slate-100 text-xs truncate max-w-[160px]">
                    {sensor.name}
                  </span>
                </div>

                <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded uppercase flex items-center gap-1 ${
                  isCrit
                    ? 'bg-rose-600 text-white animate-pulse'
                    : isWarn
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                }`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${isCrit ? 'bg-white' : 'bg-current'}`}></span>
                  {sensor.status}
                </span>
              </div>

              {/* Location Tag */}
              <div className="flex items-center gap-1.5 text-xs text-slate-400">
                <MapPin className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0" />
                <span className="truncate">{sensor.locationName}</span>
              </div>

              {/* 3 Metric Gauges */}
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="p-2 rounded-lg bg-slate-950/70 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Soil Moisture</span>
                  <span className={`font-mono font-bold text-sm ${sensor.soilMoisture > 75 ? 'text-rose-400' : 'text-cyan-400'}`}>
                    {sensor.soilMoisture}%
                  </span>
                </div>
                <div className="p-2 rounded-lg bg-slate-950/70 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Tilt Angle</span>
                  <span className={`font-mono font-bold text-sm ${sensor.tiltAngle > 3.5 ? 'text-amber-400' : 'text-slate-200'}`}>
                    {sensor.tiltAngle}°
                  </span>
                </div>
                <div className="p-2 rounded-lg bg-slate-950/70 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Temp</span>
                  <span className="font-mono font-bold text-sm text-slate-300">
                    {sensor.temperature}°C
                  </span>
                </div>
              </div>

              {/* Moisture Trend Sparkline */}
              <div className="p-2 rounded-lg bg-slate-950/50 border border-slate-800/80">
                <div className="flex items-center justify-between text-[9px] text-slate-400 mb-1">
                  <span>Moisture Saturation Trend</span>
                  <span className="font-mono">{sensor.soilMoisture}% curr</span>
                </div>
                <div className="flex items-end gap-1 h-6 pt-1">
                  {sensor.moistureHistory.map((val, i) => (
                    <div key={i} className="flex-1 bg-slate-800 rounded-t overflow-hidden h-full flex items-end">
                      <div 
                        className={`w-full transition-all duration-300 ${val > 75 ? 'bg-rose-500' : val > 60 ? 'bg-amber-500' : 'bg-cyan-500'}`}
                        style={{ height: `${(val / 100) * 100}%` }}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Card Footer */}
              <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1">
                <div className="flex items-center gap-1">
                  <Battery className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{sensor.battery}% Battery</span>
                </div>
                <span>Sync: {sensor.lastUpdate}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
