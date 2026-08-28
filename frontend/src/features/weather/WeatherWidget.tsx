import React from 'react';
import { WeatherData } from '../../types';
import { CloudRain, Droplets, Wind, Thermometer, Sun } from 'lucide-react';

interface WeatherWidgetProps {
  weather: WeatherData;
}

export const WeatherWidget: React.FC<WeatherWidgetProps> = ({ weather }) => {
  return (
    <div className="bg-slate-900/80 rounded-xl border border-slate-800 p-4 shadow-xl">
      <div className="flex items-center justify-between border-b border-slate-800 pb-2.5 mb-3">
        <div className="flex items-center gap-2">
          <CloudRain className="w-4 h-4 text-cyan-400" />
          <h3 className="text-xs font-mono font-bold text-slate-200 uppercase tracking-wider">
            Meteorological Telemetry
          </h3>
        </div>
        <span className="text-[10px] font-mono text-slate-400 bg-slate-800 px-2 py-0.5 rounded">
          DEMO WEATHER DATA
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2 mb-3">
        <div className="bg-slate-950/70 p-2.5 rounded-lg border border-slate-800 text-center">
          <div className="text-[10px] text-slate-400 font-mono flex items-center justify-center gap-1">
            <CloudRain className="w-3 h-3 text-cyan-400" /> 24h Rain
          </div>
          <div className="text-base font-black text-white font-mono mt-0.5">{weather.rainfall} mm</div>
        </div>

        <div className="bg-slate-950/70 p-2.5 rounded-lg border border-slate-800 text-center">
          <div className="text-[10px] text-slate-400 font-mono flex items-center justify-center gap-1">
            <Droplets className="w-3 h-3 text-blue-400" /> Humidity
          </div>
          <div className="text-base font-black text-white font-mono mt-0.5">{weather.humidity}%</div>
        </div>

        <div className="bg-slate-950/70 p-2.5 rounded-lg border border-slate-800 text-center">
          <div className="text-[10px] text-slate-400 font-mono flex items-center justify-center gap-1">
            <Thermometer className="w-3 h-3 text-amber-400" /> Temp
          </div>
          <div className="text-base font-black text-white font-mono mt-0.5">{weather.temperature}°C</div>
        </div>
      </div>

      {/* Mini Forecast Bars */}
      <div className="space-y-1.5">
        <div className="text-[10px] font-mono text-slate-400 uppercase">Precipitation Forecast (Next 12h)</div>
        <div className="grid grid-cols-4 gap-1.5 text-center">
          {weather.forecast.map((fc, i) => (
            <div key={i} className="bg-slate-950/60 p-1.5 rounded border border-slate-850 text-xs">
              <div className="text-[10px] text-slate-400 font-mono">{fc.time}</div>
              <div className="font-mono font-bold text-cyan-300 text-xs mt-0.5">{fc.rainMm} mm</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
