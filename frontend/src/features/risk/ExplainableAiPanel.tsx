import React, { useEffect, useState } from 'react';
import { LocationData, RiskPredictionResult } from '../../types';
import { api } from '../../services/api';
import { RiskBadge } from '../../components/common/RiskBadge';
import { Brain, Info, HelpCircle, CheckCircle2, AlertTriangle, Sparkles } from 'lucide-react';

interface ExplainableAiPanelProps {
  location: LocationData;
}

export const ExplainableAiPanel: React.FC<ExplainableAiPanelProps> = ({ location }) => {
  const [prediction, setPrediction] = useState<RiskPredictionResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const fetchPrediction = async () => {
      setIsLoading(true);
      try {
        const res = await api.calculateRisk({
          rainfall: location.rainfall24h,
          soilMoisture: location.soilMoisture,
          slope: location.slopeAngle,
          historicalActivity: location.historicalIncidents,
          terrainVulnerability: location.terrainVulnerability,
        });
        if (isMounted) setPrediction(res);
      } catch (err) {
        console.error('Failed to calculate risk explanation', err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    fetchPrediction();
    return () => {
      isMounted = false;
    };
  }, [location.id, location.rainfall24h, location.soilMoisture, location.slopeAngle, location.historicalIncidents, location.terrainVulnerability]);

  return (
    <div className="bg-slate-900/80 rounded-xl border border-slate-800 p-4 lg:p-5 shadow-lg">
      
      {/* Header with Prototype AI Notice */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-cyan-950/80 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
            <Brain className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
              Explainable AI Intelligence
            </h3>
            <p className="text-xs text-slate-400">
              Factor contribution breakdown for <span className="text-cyan-300 font-semibold">{location.name}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-800 text-slate-300 border border-slate-700">
            PROTOTYPE AI RISK ENGINE
          </span>
          {prediction && (
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-cyan-950 text-cyan-300 border border-cyan-700/50">
              Confidence: {prediction.confidence}%
            </span>
          )}
        </div>
      </div>

      {/* Main Question & Assessment */}
      <div className="mb-4">
        <div className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider mb-1 flex items-center gap-1.5">
          <HelpCircle className="w-3.5 h-3.5 text-cyan-400" />
          <span>WHY IS THIS LOCATION AT RISK?</span>
        </div>
        <p className="text-sm text-slate-200 bg-slate-950/70 p-3 rounded-lg border border-slate-800 leading-relaxed font-sans">
          "{prediction?.explanation || 'Extreme rainfall combined with saturated soil and steep terrain is driving the elevated risk.'}"
        </p>
      </div>

      {/* Contributing Factor Breakdown Bars */}
      <div className="space-y-3 mb-4">
        <div className="text-xs font-mono font-semibold text-slate-400 uppercase tracking-wider">
          Contributing Factor Weights & Influence
        </div>

        {prediction?.contributingFactors.map((factor) => {
          const barWidth = Math.min(100, Math.max(5, factor.normalizedScore));
          let barColor = 'bg-cyan-500';
          if (factor.normalizedScore >= 75) barColor = 'bg-red-500';
          else if (factor.normalizedScore >= 50) barColor = 'bg-amber-500';
          else if (factor.normalizedScore >= 30) barColor = 'bg-yellow-500';

          return (
            <div key={factor.name} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300 font-medium">{factor.name} <span className="text-[10px] text-slate-500">({Math.round(factor.weight * 100)}% weight)</span></span>
                <span className="font-mono text-slate-300">
                  {factor.name === 'Rainfall' ? `${factor.value} mm` :
                   factor.name === 'Soil Moisture' || factor.name === 'Terrain Vulnerability' ? `${factor.value}%` :
                   factor.name === 'Slope' ? `${factor.value}°` :
                   `${factor.value} events`}
                  <span className="text-[10px] text-slate-500 ml-1.5">Impact: +{factor.contribution} pts</span>
                </span>
              </div>
              <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden border border-slate-800">
                <div
                  className={`h-full rounded-full ${barColor} transition-all duration-500 ease-out`}
                  style={{ width: `${barWidth}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Recommended Action Footer */}
      <div className="flex items-start gap-2.5 p-3 rounded-lg bg-cyan-950/40 border border-cyan-800/40 text-xs">
        <Sparkles className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold text-cyan-300 uppercase font-mono tracking-wider block mb-0.5">
            AI Recommended Response
          </span>
          <p className="text-slate-300">
            {prediction?.recommendedAction || location.recommendedAction}
          </p>
        </div>
      </div>

    </div>
  );
};
