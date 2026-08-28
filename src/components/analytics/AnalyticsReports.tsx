import React from 'react';
import { 
  FileText, 
  Download, 
  TrendingUp, 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  ShieldAlert, 
  Calendar, 
  Layers, 
  Share2,
  Printer
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  AreaChart, 
  Area 
} from 'recharts';
import { useSentinel } from '../../context/SentinelContext';

export const AnalyticsReports: React.FC = () => {
  const { locations, incidents, weather } = useSentinel();

  // Synthetic 24-hour historical risk trajectory
  const timelineHistory24h = [
    { time: '00:00', nh10Risk: 22, dimaHasaoRisk: 30, rainfallMm: 5 },
    { time: '04:00', nh10Risk: 26, dimaHasaoRisk: 32, rainfallMm: 12 },
    { time: '08:00', nh10Risk: 35, dimaHasaoRisk: 42, rainfallMm: 45 },
    { time: '12:00', nh10Risk: 58, dimaHasaoRisk: 55, rainfallMm: 110 },
    { time: '14:00', nh10Risk: 74, dimaHasaoRisk: 62, rainfallMm: 165 },
    { time: '16:00', nh10Risk: 87, dimaHasaoRisk: 68, rainfallMm: 195 },
    { time: '18:00', nh10Risk: 84, dimaHasaoRisk: 65, rainfallMm: 170 },
    { time: '22:00', nh10Risk: 79, dimaHasaoRisk: 60, rainfallMm: 130 }
  ];

  // Lifecycle Event Log (Sense -> Analyse -> Predict -> Map -> Warn -> Verify -> Respond)
  const disasterLifecycleEvents = [
    {
      time: '14:02 IST',
      phase: 'SENSE',
      title: 'Sensor Spike Detected on S-001 (Birik Dara)',
      desc: 'Soil moisture crossed 82% threshold; tilt deflection increased +4.2° in 10 minutes.',
      status: 'CRITICAL',
      badgeColor: 'bg-rose-950 text-rose-300 border-rose-800'
    },
    {
      time: '14:15 IST',
      phase: 'PREDICT',
      title: 'Deterministic AI Landslide Risk Index: 87/100',
      desc: 'Model factored 180mm 24h rainfall + 38° slope + pore pressure saturation.',
      status: 'HIGH RISK',
      badgeColor: 'bg-orange-950 text-orange-300 border-orange-800'
    },
    {
      time: '14:22 IST',
      phase: 'WARN',
      title: 'RED Emergency Alert Dispatched to 1,850 Citizens',
      desc: 'Multilingual SMS/App broadcasts transmitted in Nepali, Bengali, Hindi, Assamese & English.',
      status: 'BROADCAST',
      badgeColor: 'bg-rose-950 text-rose-300 border-rose-800'
    },
    {
      time: '14:30 IST',
      phase: 'VERIFY',
      title: 'Citizen Field Photo AI Verified (96% Confidence)',
      desc: 'Computer vision model confirmed 520 m³ rockfall debris blocking NH-10 completely.',
      status: 'VERIFIED',
      badgeColor: 'bg-emerald-950 text-emerald-300 border-emerald-800'
    },
    {
      time: '14:45 IST',
      phase: 'RESPOND',
      title: 'NDRF 2nd Battalion & BRO Bulldozer Detour Route Activated',
      desc: 'Emergency traffic diverted via Lava/Pedong (+42km); medical evacuation underway.',
      status: 'DEPLOYED',
      badgeColor: 'bg-cyan-950 text-cyan-300 border-cyan-800'
    }
  ];

  const handlePrintReport = () => {
    window.print();
  };

  return (
    <div className="space-y-6 pb-12">
      
      {/* Header Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-slate-950 border border-slate-800 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs uppercase font-mono px-2 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-800 font-bold">
              Situation Intelligence & Audit
            </span>
            <span className="text-xs text-slate-400 font-mono">ISO-DISASTER 2026 Registry</span>
          </div>
          <h2 className="text-xl font-black text-white flex items-center gap-2">
            <FileText className="w-6 h-6 text-cyan-400" />
            <span>Incident Analytics & Disaster Lifecycle SITREP</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Comprehensive audit report detailing temporal telemetry progression, hazard forecasting, and coordinated inter-agency emergency response actions.
          </p>
        </div>

        <button
          onClick={handlePrintReport}
          className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-xs flex items-center gap-2 transition-colors shadow-md"
        >
          <Printer className="w-4 h-4 text-cyan-400" />
          <span>Export Official SITREP</span>
        </button>
      </div>

      {/* 24-Hour Telemetry Trajectory Chart */}
      <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-800">
          <div>
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-cyan-400" />
              <span>24-Hour Landslide Risk Evolution (NH-10 vs SH-12)</span>
            </h3>
            <p className="text-xs text-slate-400">Comparing risk score trajectories as rainfall intensified over Sikkim and Assam</p>
          </div>
          <div className="flex items-center gap-4 text-xs font-mono">
            <span className="flex items-center gap-1.5 text-rose-400">
              <span className="w-3 h-0.5 bg-rose-500"></span> NH-10 Sikkim
            </span>
            <span className="flex items-center gap-1.5 text-amber-400">
              <span className="w-3 h-0.5 bg-amber-500"></span> SH-12 Assam
            </span>
            <span className="flex items-center gap-1.5 text-cyan-400">
              <span className="w-3 h-0.5 bg-cyan-500"></span> Rainfall (mm)
            </span>
          </div>
        </div>

        <div className="h-64 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={timelineHistory24h}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="time" stroke="#64748b" tick={{ fontSize: 11 }} />
              <YAxis stroke="#64748b" tick={{ fontSize: 11 }} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
              />
              <Line type="monotone" dataKey="nh10Risk" name="NH-10 Risk Score" stroke="#ef4444" strokeWidth={3} dot={{ r: 4 }} />
              <Line type="monotone" dataKey="dimaHasaoRisk" name="SH-12 Risk Score" stroke="#f59e0b" strokeWidth={2} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="rainfallMm" name="Rainfall (mm)" stroke="#06b6d4" strokeWidth={2} strokeDasharray="4 4" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Full Disaster Lifecycle Timeline (Sense -> Respond) */}
      <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-cyan-400" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-200">
              Incident Response Lifecycle Log: NH-10 Rockslide Event
            </h3>
          </div>
          <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950 px-2 py-0.5 rounded border border-cyan-800">
            End-to-End Chain of Custody
          </span>
        </div>

        <div className="space-y-4 relative before:absolute before:inset-0 before:left-3.5 before:w-0.5 before:bg-slate-800">
          {disasterLifecycleEvents.map((evt, idx) => (
            <div key={idx} className="relative flex items-start gap-4 pl-1">
              <div className="w-6 h-6 rounded-full bg-slate-950 border-2 border-cyan-500 flex items-center justify-center text-[10px] font-bold text-cyan-400 z-10">
                {idx + 1}
              </div>

              <div className="flex-1 p-4 rounded-xl bg-slate-950/70 border border-slate-800/90 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-slate-900 text-cyan-400 border border-slate-700">
                      {evt.phase}
                    </span>
                    <h4 className="font-bold text-slate-100 text-xs sm:text-sm">
                      {evt.title}
                    </h4>
                  </div>

                  <span className="text-[11px] font-mono text-slate-400">
                    {evt.time}
                  </span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  {evt.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
