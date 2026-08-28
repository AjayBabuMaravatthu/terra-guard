import React from 'react';
import { RiskLevel, Severity, RoadStatus, SensorStatus } from '../../types';

interface RiskBadgeProps {
  level: RiskLevel | string;
  size?: 'sm' | 'md' | 'lg';
  showScore?: number;
}

export const RiskBadge: React.FC<RiskBadgeProps> = ({ level, size = 'md', showScore }) => {
  const normLevel = (level || 'LOW').toUpperCase();

  let colors = 'bg-slate-800 text-slate-300 border-slate-700';
  if (normLevel === 'CRITICAL') {
    colors = 'bg-red-950/80 text-red-300 border-red-700/80 shadow-xs shadow-red-950';
  } else if (normLevel === 'HIGH') {
    colors = 'bg-amber-950/80 text-amber-300 border-amber-700/80';
  } else if (normLevel === 'MODERATE' || normLevel === 'MEDIUM') {
    colors = 'bg-yellow-950/80 text-yellow-300 border-yellow-700/80';
  } else if (normLevel === 'LOW' || normLevel === 'OPTIMAL') {
    colors = 'bg-emerald-950/80 text-emerald-300 border-emerald-700/80';
  }

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5 font-semibold',
    md: 'text-xs px-2.5 py-1 font-bold',
    lg: 'text-sm px-3.5 py-1.5 font-extrabold',
  }[size];

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-md border font-mono tracking-wider ${sizeClasses} ${colors}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${
        normLevel === 'CRITICAL' ? 'bg-red-400 animate-ping' :
        normLevel === 'HIGH' ? 'bg-amber-400' :
        normLevel === 'MODERATE' || normLevel === 'MEDIUM' ? 'bg-yellow-400' : 'bg-emerald-400'
      }`} />
      <span>{normLevel}</span>
      {typeof showScore === 'number' && (
        <span className="opacity-75 font-normal">({showScore}/100)</span>
      )}
    </span>
  );
};

export const RoadStatusBadge: React.FC<{ status: RoadStatus }> = ({ status }) => {
  if (status === 'BLOCKED') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-xs font-bold bg-red-900/60 text-red-300 border border-red-700/60">
        <span className="w-1.5 h-1.5 rounded-full bg-red-400"></span>
        BLOCKED
      </span>
    );
  }
  if (status === 'PARTIALLY_BLOCKED') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-xs font-bold bg-amber-900/60 text-amber-300 border border-amber-700/60">
        <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
        PARTIALLY BLOCKED
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-xs font-bold bg-emerald-900/60 text-emerald-300 border border-emerald-700/60">
      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
      OPEN
    </span>
  );
};
