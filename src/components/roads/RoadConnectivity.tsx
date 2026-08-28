import React from 'react';
import { 
  Truck, 
  AlertTriangle, 
  CheckCircle2, 
  Navigation, 
  MapPin, 
  Clock, 
  ArrowRight, 
  ExternalLink,
  ShieldAlert,
  Layers,
  Compass
} from 'lucide-react';
import { useSentinel } from '../../context/SentinelContext';

export const RoadConnectivity: React.FC = () => {
  const { roads, showAlternativeRoute, setShowAlternativeRoute, setCurrentView } = useSentinel();

  const blockedCount = roads.filter(r => r.status === 'BLOCKED').length;
  const partialCount = roads.filter(r => r.status === 'PARTIALLY_BLOCKED').length;
  const openCount = roads.filter(r => r.status === 'OPEN').length;

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-amber-950/20 to-slate-900 border border-slate-800 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs uppercase font-mono px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-800 font-bold">
              Lifeline Arteries & Critical Corridors
            </span>
            <span className="text-xs text-slate-400 font-mono">BRO / NHIDCL Feed</span>
          </div>
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <Truck className="w-6 h-6 text-amber-400" />
            <span>North Eastern Strategic Highway & Passability Network</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Live passability tracking across essential sub-Himalayan trade and medical corridors with dynamic emergency bypass routing.
          </p>
        </div>

        {/* Status Counters */}
        <div className="flex items-center gap-2 text-xs font-mono">
          <span className="px-3 py-1.5 rounded-lg bg-rose-950/80 border border-rose-800 text-rose-300 font-bold">
            {blockedCount} Blocked
          </span>
          <span className="px-3 py-1.5 rounded-lg bg-amber-950/80 border border-amber-800 text-amber-300 font-bold">
            {partialCount} Partial
          </span>
          <span className="px-3 py-1.5 rounded-lg bg-emerald-950/80 border border-emerald-800 text-emerald-300 font-bold">
            {openCount} Open
          </span>
        </div>
      </div>

      {/* Alternative Route Highlight Feature Callout (NH-10 Sikkim) */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-cyan-950/60 via-slate-900 to-slate-900 border border-cyan-700/80 shadow-2xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-cyan-950 border border-cyan-500 flex items-center justify-center text-cyan-300">
              <Navigation className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-cyan-900 text-cyan-200 border border-cyan-600 font-bold">
                Emergency Detour Protocol
              </span>
              <h3 className="text-base font-bold text-slate-100 mt-0.5">
                NH-10 Critical Bypass: Siliguri ⇄ Gangtok via Lava / Pedong
              </h3>
            </div>
          </div>

          <button
            onClick={() => {
              setShowAlternativeRoute(!showAlternativeRoute);
              setCurrentView('map');
            }}
            className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold flex items-center gap-2 shadow-lg shadow-cyan-950/40 transition-all"
          >
            <Compass className="w-4 h-4" />
            <span>{showAlternativeRoute ? 'View Active Detour on Map' : 'Enable & View Detour on Map'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
            <span className="text-slate-400 block text-[10px]">Detour Waypoints</span>
            <span className="font-medium text-slate-200">
              Siliguri → Sevoke → Damdim → Gorubathan → Lava → Algarah → Pedong → Reshi → Pakyong → Gangtok
            </span>
          </div>

          <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
            <span className="text-slate-400 block text-[10px]">Logistical Overhead</span>
            <div className="flex items-center gap-2 mt-1">
              <span className="font-mono font-bold text-amber-400 text-sm">+42 km extra</span>
              <span className="text-slate-400">•</span>
              <span className="font-mono font-bold text-slate-200 text-sm">+1.8 hrs transit</span>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800">
            <span className="text-slate-400 block text-[10px]">Emergency Priority</span>
            <span className="text-cyan-300 font-medium">
              Authorized for medical supply convoys, petroleum tankers, and civilian evacuees.
            </span>
          </div>
        </div>
      </div>

      {/* Road Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {roads.map(road => {
          const isBlocked = road.status === 'BLOCKED';
          const isPartial = road.status === 'PARTIALLY_BLOCKED';

          return (
            <div
              key={road.id}
              className={`p-5 rounded-2xl border transition-all space-y-3.5 shadow-lg ${
                isBlocked
                  ? 'bg-rose-950/30 border-rose-800/80 hover:border-rose-600'
                  : isPartial
                  ? 'bg-amber-950/20 border-amber-800/70 hover:border-amber-600'
                  : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <span className="font-mono font-black text-xs px-2.5 py-1 rounded bg-slate-950 text-cyan-400 border border-slate-700">
                    {road.code}
                  </span>
                  <h4 className="font-bold text-slate-100 text-sm">{road.name}</h4>
                </div>

                <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded uppercase ${
                  isBlocked
                    ? 'bg-rose-600 text-white animate-pulse'
                    : isPartial
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                }`}>
                  {road.status.replace('_', ' ')}
                </span>
              </div>

              {/* Critical Section */}
              <div className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800 text-xs">
                <span className="text-[10px] text-slate-400 block mb-0.5">Critical Vulnerable Section</span>
                <span className="font-semibold text-slate-200">{road.criticalSection}</span>
              </div>

              {/* Traffic Impact Description */}
              <div className="text-xs text-slate-300 leading-relaxed">
                <span className="text-slate-400 font-semibold">Civic & Freight Impact: </span>
                {road.trafficImpact}
              </div>

              {/* Alternate Route Available Pill */}
              {road.alternateRoute && (
                <div className="flex items-center justify-between text-xs pt-1">
                  <span className="text-cyan-400 font-mono text-[11px]">
                    Detour: {road.alternateRoute.name} (+{road.alternateRoute.extraDistanceKm} km)
                  </span>
                  <button
                    onClick={() => {
                      setShowAlternativeRoute(true);
                      setCurrentView('map');
                    }}
                    className="text-cyan-300 hover:underline text-[11px] font-semibold"
                  >
                    View Map →
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
