import React from 'react';
import { LayoutDashboard, MapPin, FileWarning, LifeBuoy, Activity, Radio, AlertOctagon } from 'lucide-react';
import { useSentinel } from '../../context/SentinelContext';
import { AppNavTab } from '../../types';

export const Sidebar: React.FC = () => {
  const { currentTab, setCurrentTab, alerts, incidents, criticalLocationCount } = useSentinel();

  const activeAlertCount = alerts.filter(a => a.status === 'ACTIVE').length;
  const activeIncidentCount = incidents.filter(i => i.status !== 'RESOLVED').length;

  const navItems: { id: AppNavTab; label: string; icon: React.ReactNode; badge?: number; badgeColor?: string }[] = [
    {
      id: 'overview',
      label: 'Overview',
      icon: <LayoutDashboard className="w-4 h-4" />,
    },
    {
      id: 'map',
      label: 'Risk Map',
      icon: <MapPin className="w-4 h-4" />,
      badge: criticalLocationCount > 0 ? criticalLocationCount : undefined,
      badgeColor: 'bg-red-500/20 text-red-400 border-red-500/40',
    },
    {
      id: 'incidents',
      label: 'Incidents',
      icon: <FileWarning className="w-4 h-4" />,
      badge: activeIncidentCount > 0 ? activeIncidentCount : undefined,
      badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    },
    {
      id: 'response',
      label: 'Response',
      icon: <LifeBuoy className="w-4 h-4" />,
      badge: activeAlertCount > 0 ? activeAlertCount : undefined,
      badgeColor: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
    },
  ];

  return (
    <aside className="w-full md:w-64 bg-slate-900/60 border-b md:border-b-0 md:border-r border-slate-800 p-3 md:p-4 flex md:flex-col justify-between shrink-0">
      <div className="w-full">
        <div className="text-[11px] font-mono font-semibold text-slate-400 tracking-wider uppercase px-3 mb-2 hidden md:block">
          Operations
        </div>
        
        <nav className="flex md:flex-col gap-1.5 w-full">
          {navItems.map((item) => {
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setCurrentTab(item.id)}
                className={`flex-1 md:flex-none flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all cursor-pointer ${
                  isActive
                    ? 'bg-cyan-950/80 text-cyan-300 border border-cyan-500/50 shadow-xs shadow-cyan-950'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-3">
                  {item.icon}
                  <span className="font-semibold">{item.label}</span>
                </div>
                {item.badge !== undefined && (
                  <span className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold border hidden sm:inline-block ${item.badgeColor}`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Core Flow reminder on bottom of desktop sidebar */}
      <div className="hidden md:block mt-6 p-3 rounded-lg bg-slate-950 border border-slate-800/80">
        <div className="text-[10px] font-mono font-bold text-cyan-400 uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
          <Activity className="w-3.5 h-3.5" />
          <span>Core Mission Flow</span>
        </div>
        <div className="text-[11px] font-mono text-slate-400 leading-relaxed">
          MONITOR &rarr; PREDICT &rarr; WARN &rarr; REPORT &rarr; RESPOND
        </div>
      </div>
    </aside>
  );
};
