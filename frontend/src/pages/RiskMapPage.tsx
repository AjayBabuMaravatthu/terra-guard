import React from 'react';
import { useSentinel } from '../context/SentinelContext';
import { RiskMap } from '../components/map/RiskMap';
import { ExplainableAiPanel } from '../features/risk/ExplainableAiPanel';
import { WhatIfSimulator } from '../features/risk/WhatIfSimulator';
import { MapPin } from 'lucide-react';

export const RiskMapPage: React.FC = () => {
  const {
    locations,
    roads,
    sensors,
    incidents,
    villages,
    selectedLocation,
    setSelectedLocation,
    highestRiskLocation,
  } = useSentinel();

  const activeLoc = selectedLocation || highestRiskLocation || locations[0];

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
            <MapPin className="w-5 h-5 text-cyan-400" />
            <span>Geospatial Risk Mapping & GIS Command Center</span>
          </h2>
          <p className="text-xs text-slate-400">
            Real-time sub-Himalayan landslide susceptibility zones, IoT telemetry nodes, and transport lifelines
          </p>
        </div>
      </div>

      {/* Main Map */}
      <RiskMap
        locations={locations}
        roads={roads}
        sensors={sensors}
        incidents={incidents}
        villages={villages}
        selectedLocation={selectedLocation}
        onSelectLocation={setSelectedLocation}
        heightClass="h-[520px] lg:h-[620px]"
      />

      {/* Bottom Grid: Explainable AI & What-If Simulator */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {activeLoc && <ExplainableAiPanel location={activeLoc} />}
        <WhatIfSimulator />
      </div>

    </div>
  );
};
