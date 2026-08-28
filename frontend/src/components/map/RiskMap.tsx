import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { LocationData, RoadData, SensorData, IncidentData, VillageData } from '../../types';
import { RiskBadge, RoadStatusBadge } from '../common/RiskBadge';
import { MapPin, AlertCircle, Droplets, Mountain, Users, ShieldAlert, X } from 'lucide-react';

interface RiskMapProps {
  locations: LocationData[];
  roads: RoadData[];
  sensors: SensorData[];
  incidents: IncidentData[];
  villages: VillageData[];
  selectedLocation: LocationData | null;
  onSelectLocation: (loc: LocationData) => void;
  heightClass?: string;
}

export const RiskMap: React.FC<RiskMapProps> = ({
  locations,
  roads,
  sensors,
  incidents,
  villages,
  selectedLocation,
  onSelectLocation,
  heightClass = 'h-[480px] lg:h-[580px]',
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const [filterLayer, setFilterLayer] = useState<'all' | 'critical' | 'roads' | 'sensors' | 'incidents'>('all');

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;
    if (mapInstanceRef.current) return;

    // Northeast India Center
    const map = L.map(mapContainerRef.current, {
      center: [26.0, 92.5],
      zoom: 6.8,
      zoomControl: true,
      attributionControl: false,
    });

    // Dark Tile Layer (CartoDB Dark Matter or OSM fallback)
    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      maxZoom: 18,
      subdomains: 'abcd',
    }).addTo(map);

    markersLayerRef.current = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Update Markers
  useEffect(() => {
    const map = mapInstanceRef.current;
    const layer = markersLayerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();

    // 1. Plot Risk Locations
    if (filterLayer === 'all' || filterLayer === 'critical') {
      locations.forEach((loc) => {
        if (filterLayer === 'critical' && loc.riskLevel !== 'CRITICAL' && loc.riskLevel !== 'HIGH') {
          return;
        }

        const isSelected = selectedLocation?.id === loc.id;
        const color = loc.riskLevel === 'CRITICAL' ? '#ef4444' : loc.riskLevel === 'HIGH' ? '#f59e0b' : loc.riskLevel === 'MODERATE' ? '#eab308' : '#10b981';

        const customIcon = L.divIcon({
          className: 'custom-map-pin',
          html: `
            <div style="
              background-color: ${color};
              width: ${isSelected ? '28px' : '20px'};
              height: ${isSelected ? '28px' : '20px'};
              border-radius: 50%;
              border: 3px solid #0f172a;
              box-shadow: 0 0 12px ${color};
              display: flex;
              align-items: center;
              justify-content: center;
              color: #fff;
              font-weight: 800;
              font-size: 10px;
              cursor: pointer;
              transition: all 0.2s ease;
            ">
              ${loc.riskScore}
            </div>
          `,
          iconSize: [24, 24],
          iconAnchor: [12, 12],
        });

        const marker = L.marker([loc.lat, loc.lng], { icon: customIcon });
        marker.on('click', () => {
          onSelectLocation(loc);
        });

        marker.bindTooltip(`
          <div style="font-family: inherit; font-size: 12px;">
            <strong>${loc.name}</strong> (${loc.district})<br/>
            Risk Score: <b>${loc.riskScore}/100</b> [${loc.riskLevel}]
          </div>
        `);

        marker.addTo(layer);
      });
    }

    // 2. Plot Sensors
    if (filterLayer === 'all' || filterLayer === 'sensors') {
      sensors.forEach((s) => {
        const sColor = s.status === 'CRITICAL' ? '#ef4444' : s.status === 'WARNING' ? '#f59e0b' : '#38bdf8';
        const sensorIcon = L.divIcon({
          className: 'sensor-map-pin',
          html: `
            <div style="
              background-color: #0f172a;
              border: 2px solid ${sColor};
              width: 14px;
              height: 14px;
              border-radius: 2px;
              box-shadow: 0 0 6px ${sColor};
              cursor: pointer;
            "></div>
          `,
          iconSize: [14, 14],
          iconAnchor: [7, 7],
        });

        const marker = L.marker([s.lat, s.lng], { icon: sensorIcon });
        marker.bindTooltip(`
          <div style="font-size: 11px;">
            <b>Sensor ${s.id}</b> - ${s.locationName}<br/>
            Soil Moisture: ${s.soilMoisture}% | Tilt: ${s.tiltAngle}°<br/>
            Status: ${s.status}
          </div>
        `);
        marker.addTo(layer);
      });
    }

    // 3. Plot Incidents
    if (filterLayer === 'all' || filterLayer === 'incidents') {
      incidents.forEach((inc) => {
        const incColor = inc.severity === 'CRITICAL' ? '#dc2626' : inc.severity === 'HIGH' ? '#ea580c' : '#ca8a04';
        const incIcon = L.divIcon({
          className: 'incident-map-pin',
          html: `
            <div style="
              background-color: ${incColor};
              width: 16px;
              height: 16px;
              transform: rotate(45deg);
              border: 2px solid #ffffff;
              box-shadow: 0 0 8px rgba(0,0,0,0.8);
              cursor: pointer;
            "></div>
          `,
          iconSize: [16, 16],
          iconAnchor: [8, 8],
        });

        const marker = L.marker([inc.lat, inc.lng], { icon: incIcon });
        marker.bindTooltip(`
          <div style="font-size: 11px;">
            <b>${inc.id}: ${inc.type}</b><br/>
            Location: ${inc.locationName}<br/>
            Severity: ${inc.severity} | Status: ${inc.status}
          </div>
        `);
        marker.addTo(layer);
      });
    }

    // Center map on selected location if chosen
    if (selectedLocation) {
      map.panTo([selectedLocation.lat, selectedLocation.lng], { animate: true });
    }
  }, [locations, sensors, incidents, selectedLocation, filterLayer, onSelectLocation]);

  return (
    <div className="relative rounded-xl overflow-hidden border border-slate-800 bg-slate-950 shadow-xl">
      
      {/* Map Filter Controls Bar */}
      <div className="absolute top-3 left-3 z-[1000] bg-slate-900/90 backdrop-blur-md rounded-lg border border-slate-700/80 p-1 flex gap-1 text-xs">
        {(['all', 'critical', 'sensors', 'incidents'] as const).map((mode) => (
          <button
            key={mode}
            onClick={() => setFilterLayer(mode)}
            className={`px-2.5 py-1 rounded text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
              filterLayer === mode
                ? 'bg-cyan-600 text-white shadow-xs'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            {mode}
          </button>
        ))}
      </div>

      {/* Map Map Legend */}
      <div className="absolute bottom-3 left-3 z-[1000] bg-slate-900/90 backdrop-blur-md rounded-lg border border-slate-800 p-2.5 text-[11px] text-slate-300 hidden sm:block">
        <div className="font-bold text-slate-200 mb-1.5 font-mono uppercase tracking-wider text-[10px]">Legend</div>
        <div className="grid grid-cols-2 gap-x-3 gap-y-1">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500"></span>
            <span>Critical (71-100)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
            <span>High (51-70)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-yellow-500"></span>
            <span>Moderate (31-50)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
            <span>Low (0-30)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs border border-cyan-400 bg-slate-900"></span>
            <span>IoT Sensor</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rotate-45 bg-red-600"></span>
            <span>Incident</span>
          </div>
        </div>
      </div>

      {/* Leaflet Map Canvas */}
      <div ref={mapContainerRef} className={`w-full ${heightClass} z-0`} />

      {/* Compact Location Detail Panel Overlay */}
      {selectedLocation && (
        <div className="absolute top-3 right-3 z-[1000] w-80 sm:w-96 max-w-[calc(100%-24px)] bg-slate-900/95 backdrop-blur-md rounded-xl border border-slate-700/90 p-4 shadow-2xl animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="flex items-start justify-between gap-2 border-b border-slate-800 pb-2.5 mb-3">
            <div>
              <div className="flex items-center gap-1.5 text-xs text-cyan-400 font-mono">
                <MapPin className="w-3.5 h-3.5" />
                <span>{selectedLocation.district}, {selectedLocation.state}</span>
              </div>
              <h3 className="text-base font-bold text-white tracking-tight">
                {selectedLocation.name}
              </h3>
            </div>
            <button
              onClick={() => onSelectLocation(null as any)}
              className="text-slate-400 hover:text-white p-1 rounded-md hover:bg-slate-800 transition-colors"
              aria-label="Close details"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Risk Level Badge & Score */}
          <div className="flex items-center justify-between bg-slate-950 p-2.5 rounded-lg border border-slate-800 mb-3">
            <div>
              <div className="text-[10px] font-mono text-slate-400 uppercase">Calculated Risk</div>
              <div className="text-xl font-black text-white font-mono">{selectedLocation.riskScore}<span className="text-xs text-slate-500 font-normal">/100</span></div>
            </div>
            <RiskBadge level={selectedLocation.riskLevel} size="md" />
          </div>

          {/* Environmental Metrics Grid */}
          <div className="grid grid-cols-3 gap-2 text-xs mb-3">
            <div className="bg-slate-800/60 p-2 rounded-lg border border-slate-700/50">
              <div className="flex items-center gap-1 text-slate-400 text-[10px] mb-0.5">
                <Droplets className="w-3 h-3 text-cyan-400" /> Rain (24h)
              </div>
              <div className="font-mono font-bold text-slate-100">{selectedLocation.rainfall24h} mm</div>
            </div>
            <div className="bg-slate-800/60 p-2 rounded-lg border border-slate-700/50">
              <div className="flex items-center gap-1 text-slate-400 text-[10px] mb-0.5">
                <Droplets className="w-3 h-3 text-blue-400" /> Soil Moist.
              </div>
              <div className="font-mono font-bold text-slate-100">{selectedLocation.soilMoisture}%</div>
            </div>
            <div className="bg-slate-800/60 p-2 rounded-lg border border-slate-700/50">
              <div className="flex items-center gap-1 text-slate-400 text-[10px] mb-0.5">
                <Mountain className="w-3 h-3 text-amber-400" /> Slope
              </div>
              <div className="font-mono font-bold text-slate-100">{selectedLocation.slopeAngle}°</div>
            </div>
          </div>

          {/* Population at Risk */}
          <div className="flex items-center justify-between text-xs py-1 px-2 rounded bg-slate-950/60 border border-slate-800/80 mb-3">
            <span className="flex items-center gap-1 text-slate-400">
              <Users className="w-3.5 h-3.5 text-slate-400" /> Population at Risk:
            </span>
            <span className="font-mono font-bold text-slate-200">{selectedLocation.populationAtRisk.toLocaleString()} people</span>
          </div>

          {/* Recommended Action */}
          <div className="bg-slate-950 p-2.5 rounded-lg border border-cyan-900/40 text-xs">
            <div className="flex items-center gap-1 text-cyan-400 font-bold mb-1 uppercase text-[10px] font-mono">
              <ShieldAlert className="w-3.5 h-3.5" /> Recommended Action
            </div>
            <p className="text-slate-300 leading-snug">{selectedLocation.recommendedAction}</p>
          </div>

        </div>
      )}

    </div>
  );
};
