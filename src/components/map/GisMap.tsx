import React, { useEffect, useRef, useState, useMemo } from 'react';
import L from 'leaflet';
import { 
  Layers, 
  MapPin, 
  AlertTriangle, 
  ShieldAlert, 
  Plus, 
  Minus, 
  Compass, 
  Maximize2, 
  Navigation, 
  Flame, 
  Hospital, 
  Home, 
  XCircle, 
  Cpu, 
  Globe2,
  Radio,
  Sliders,
  Sparkles,
  Activity
} from 'lucide-react';
import { useSentinel } from '../../context/SentinelContext';
import { LocationData, HeatmapHotspot, HeatmapFilterMode } from '../../types';
import { generateRealtimeHeatmapNodes } from '../../utils/heatmapEngine';
import { HeatmapPriorityHud } from './HeatmapPriorityHud';
import { HeatmapHotspotModal } from './HeatmapHotspotModal';

export const GisMap: React.FC<{ fullScreen?: boolean }> = ({ fullScreen = false }) => {
  const {
    locations,
    sensors,
    roads,
    villages,
    infrastructure,
    incidents,
    priorities,
    selectedLocation,
    setSelectedLocation,
    mapLayers,
    toggleMapLayer,
    showAlternativeRoute,
    setShowAlternativeRoute,
    simulationStage,
    adminSettings,
    selectedGlobalRegion,
    setSelectedGlobalRegion,
    unitSystem
  } = useSentinel();

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const leafletMapRef = useRef<L.Map | null>(null);
  const layersGroupRef = useRef<{
    heatmap: L.LayerGroup;
    rescueHeatmap: L.LayerGroup;
    sensorHeatmap: L.LayerGroup;
    compoundHeatmap: L.LayerGroup;
    roads: L.LayerGroup;
    sensors: L.LayerGroup;
    incidents: L.LayerGroup;
    villages: L.LayerGroup;
    infrastructure: L.LayerGroup;
    alternateRoute: L.LayerGroup;
  } | null>(null);

  // Heatmap interactive state
  const [heatmapIntensity, setHeatmapIntensity] = useState<number>(0.75);
  const [radiusMultiplier, setRadiusMultiplier] = useState<number>(1.0);
  const [pulseEnabled, setPulseEnabled] = useState<boolean>(true);
  const [filterMode, setFilterMode] = useState<HeatmapFilterMode>('ALL');
  const [selectedHotspot, setSelectedHotspot] = useState<HeatmapHotspot | null>(null);

  const [selectedItemDetail, setSelectedItemDetail] = useState<{
    type: 'LOCATION' | 'SENSOR' | 'ROAD' | 'INCIDENT' | 'VILLAGE' | 'INFRASTRUCTURE';
    data: any;
  } | null>(null);

  // Compute real-time heat nodes from telemetry, incidents, and priorities
  const { rescueNodes, sensorAlertNodes, compoundNodes, allPrioritizedHotspots } = useMemo(() => {
    return generateRealtimeHeatmapNodes(
      incidents,
      sensors,
      locations,
      priorities,
      villages,
      infrastructure,
      selectedGlobalRegion
    );
  }, [incidents, sensors, locations, priorities, villages, infrastructure, selectedGlobalRegion]);

  // Initialize Leaflet map
  useEffect(() => {
    if (!mapContainerRef.current) return;
    if (leafletMapRef.current) return;

    // Centered around Global coordinates by default
    const map = L.map(mapContainerRef.current, {
      center: [25.0000, 20.0000],
      zoom: 3,
      minZoom: 2,
      maxZoom: 14,
      zoomControl: false,
      attributionControl: false
    });

    // Dark GIS CartoDB tile layer
    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager_labels_under/{z}/{x}/{y}{r}.png', {
      maxZoom: 19,
      subdomains: 'abcd',
    }).addTo(map);

    // Group layers
    const groups = {
      heatmap: L.layerGroup().addTo(map),
      rescueHeatmap: L.layerGroup().addTo(map),
      sensorHeatmap: L.layerGroup().addTo(map),
      compoundHeatmap: L.layerGroup().addTo(map),
      roads: L.layerGroup().addTo(map),
      sensors: L.layerGroup().addTo(map),
      incidents: L.layerGroup().addTo(map),
      villages: L.layerGroup().addTo(map),
      infrastructure: L.layerGroup().addTo(map),
      alternateRoute: L.layerGroup().addTo(map)
    };

    layersGroupRef.current = groups;
    leafletMapRef.current = map;

    return () => {
      map.remove();
      leafletMapRef.current = null;
    };
  }, []);

  // Center on region when selectedGlobalRegion changes
  useEffect(() => {
    if (!leafletMapRef.current) return;
    if (selectedGlobalRegion === 'ALPS') {
      leafletMapRef.current.flyTo([46.5000, 8.5000], 7, { duration: 1.2 });
    } else if (selectedGlobalRegion === 'ANDES') {
      leafletMapRef.current.flyTo([-12.5000, -76.0000], 6, { duration: 1.2 });
    } else if (selectedGlobalRegion === 'HIMALAYAS') {
      leafletMapRef.current.flyTo([27.3389, 88.5500], 7, { duration: 1.2 });
    } else if (selectedGlobalRegion === 'RING_OF_FIRE') {
      leafletMapRef.current.flyTo([14.5000, 121.0000], 6, { duration: 1.2 });
    } else if (selectedGlobalRegion === 'NORTH_AMERICA') {
      leafletMapRef.current.flyTo([42.0000, -122.5000], 6, { duration: 1.2 });
    } else if (selectedGlobalRegion === 'AFRICAN_RIFT') {
      leafletMapRef.current.flyTo([0.8000, 33.5000], 7, { duration: 1.2 });
    } else {
      leafletMapRef.current.flyTo([25.0000, 20.0000], 2.5, { duration: 1 });
    }
  }, [selectedGlobalRegion]);

  // Focus helper
  const focusOnCoordinates = (lat: number, lng: number, zoom = 10) => {
    if (leafletMapRef.current) {
      leafletMapRef.current.flyTo([lat, lng], zoom, { duration: 1.2 });
    }
  };

  // Update map layers dynamically whenever data changes
  useEffect(() => {
    if (!leafletMapRef.current || !layersGroupRef.current) return;
    const groups = layersGroupRef.current;

    // 1. ACTIVE RESCUE ZONES HEATMAP LAYER
    groups.rescueHeatmap.clearLayers();
    if (mapLayers.heatmap && mapLayers.rescueZonesHeatmap) {
      rescueNodes.forEach(node => {
        const rad = node.radiusMeters * radiusMultiplier;

        // Outer thermal radiation field
        const outerCircle = L.circle([node.lat, node.lng], {
          color: '#9333ea', // Violet edge
          fillColor: '#e11d48', // Rose fill
          fillOpacity: 0.18 * heatmapIntensity,
          radius: rad,
          weight: 1,
          dashArray: '4, 4'
        });

        // Mid-range casualty concentration
        const midCircle = L.circle([node.lat, node.lng], {
          color: '#e11d48',
          fillColor: '#dc2626',
          fillOpacity: 0.38 * heatmapIntensity,
          radius: rad * 0.55,
          weight: 1.5
        });

        // Core rescue epicenter
        const coreCircle = L.circle([node.lat, node.lng], {
          color: '#f43f5e',
          fillColor: '#be123c',
          fillOpacity: 0.65 * heatmapIntensity,
          radius: rad * 0.25,
          weight: 2
        });

        const openRescueHotspot = () => {
          const matchingHotspot = allPrioritizedHotspots.find(h => h.id === node.id || (h.lat === node.lat && h.lng === node.lng));
          if (matchingHotspot) {
            setSelectedHotspot(matchingHotspot);
          }
        };

        outerCircle.on('click', openRescueHotspot);
        midCircle.on('click', openRescueHotspot);
        coreCircle.on('click', openRescueHotspot);

        outerCircle.addTo(groups.rescueHeatmap);
        midCircle.addTo(groups.rescueHeatmap);
        coreCircle.addTo(groups.rescueHeatmap);

        // Interactive pulsing beacon marker at rescue center
        const injured = node.metrics.injured || 0;
        const trapped = node.metrics.trapped || 0;
        const beaconIcon = L.divIcon({
          className: 'custom-rescue-beacon',
          html: `<div class="cursor-pointer relative flex items-center justify-center group">
                  ${pulseEnabled ? '<div class="w-10 h-10 rounded-full bg-rose-500/40 animate-ping absolute"></div>' : ''}
                  <div class="w-7 h-7 rounded-xl bg-gradient-to-br from-rose-600 to-red-700 border-2 border-white shadow-xl flex items-center justify-center text-white text-[11px] font-bold shadow-rose-950/80">
                    🚨
                  </div>
                  <div class="hidden group-hover:flex absolute bottom-full mb-2 bg-slate-950/95 text-white border border-rose-600 px-2.5 py-1.5 rounded-lg shadow-2xl z-50 text-[11px] whitespace-nowrap flex-col">
                    <span class="font-bold text-rose-300">${node.label}</span>
                    <span class="text-[10px] text-slate-300">${node.subLabel}</span>
                  </div>
                 </div>`,
          iconSize: [32, 32],
          iconAnchor: [16, 16]
        });

        const marker = L.marker([node.lat, node.lng], { icon: beaconIcon });
        marker.on('click', openRescueHotspot);
        marker.addTo(groups.rescueHeatmap);
      });
    }

    // 2. DENSE SENSOR ALERTS HEATMAP LAYER
    groups.sensorHeatmap.clearLayers();
    if (mapLayers.heatmap && mapLayers.denseSensorHeatmap) {
      sensorAlertNodes.forEach(node => {
        const rad = node.radiusMeters * radiusMultiplier;

        // Outer telemetry radiation gradient
        const outerCircle = L.circle([node.lat, node.lng], {
          color: '#eab308', // Amber / Yellow edge
          fillColor: '#f97316', // Orange fill
          fillOpacity: 0.16 * heatmapIntensity,
          radius: rad,
          weight: 1,
          dashArray: '3, 6'
        });

        // Mid-range high saturation / tilt zone
        const midCircle = L.circle([node.lat, node.lng], {
          color: '#f97316',
          fillColor: '#ea580c',
          fillOpacity: 0.35 * heatmapIntensity,
          radius: rad * 0.55,
          weight: 1.5
        });

        // Core sensor cluster epicenter
        const coreCircle = L.circle([node.lat, node.lng], {
          color: '#ef4444',
          fillColor: '#c2410c',
          fillOpacity: 0.62 * heatmapIntensity,
          radius: rad * 0.25,
          weight: 2
        });

        const openSensorHotspot = () => {
          const matchingHotspot = allPrioritizedHotspots.find(h => h.id === node.id || (h.lat === node.lat && h.lng === node.lng));
          if (matchingHotspot) {
            setSelectedHotspot(matchingHotspot);
          }
        };

        outerCircle.on('click', openSensorHotspot);
        midCircle.on('click', openSensorHotspot);
        coreCircle.on('click', openSensorHotspot);

        outerCircle.addTo(groups.sensorHeatmap);
        midCircle.addTo(groups.sensorHeatmap);
        coreCircle.addTo(groups.sensorHeatmap);

        // Interactive radar telemetry icon
        const sensorCount = node.metrics.sensorCount || 2;
        const maxMoisture = node.metrics.maxMoisture || 80;
        const radarIcon = L.divIcon({
          className: 'custom-sensor-radar',
          html: `<div class="cursor-pointer relative flex items-center justify-center group">
                  ${pulseEnabled ? '<div class="w-9 h-9 rounded-full bg-amber-500/30 animate-ping absolute"></div>' : ''}
                  <div class="w-6 h-6 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 border-2 border-slate-900 shadow-xl flex items-center justify-center text-white text-[10px] font-mono font-bold">
                    📡
                  </div>
                  <div class="hidden group-hover:flex absolute bottom-full mb-2 bg-slate-950/95 text-white border border-amber-500 px-2.5 py-1.5 rounded-lg shadow-2xl z-50 text-[11px] whitespace-nowrap flex-col">
                    <span class="font-bold text-amber-300">${node.label}</span>
                    <span class="text-[10px] text-slate-300">${node.subLabel}</span>
                  </div>
                 </div>`,
          iconSize: [28, 28],
          iconAnchor: [14, 14]
        });

        const marker = L.marker([node.lat, node.lng], { icon: radarIcon });
        marker.on('click', openSensorHotspot);
        marker.addTo(groups.sensorHeatmap);
      });
    }

    // 3. COMPOUND MULTI-HAZARD CRITICAL HOTSPOTS
    groups.compoundHeatmap.clearLayers();
    if (mapLayers.heatmap) {
      compoundNodes.forEach(node => {
        const rad = node.radiusMeters * radiusMultiplier;

        // Triple-layered multi-hazard shockwave
        const shockCircle = L.circle([node.lat, node.lng], {
          color: '#ec4899', // Pink / Fuchsia
          fillColor: '#db2777',
          fillOpacity: 0.28 * heatmapIntensity,
          radius: rad,
          weight: 2
        });

        const coreCircle = L.circle([node.lat, node.lng], {
          color: '#f43f5e',
          fillColor: '#e11d48',
          fillOpacity: 0.72 * heatmapIntensity,
          radius: rad * 0.35,
          weight: 3
        });

        const openCompoundHotspot = () => {
          const matchingHotspot = allPrioritizedHotspots.find(h => h.id === node.id || (h.lat === node.lat && h.lng === node.lng));
          if (matchingHotspot) {
            setSelectedHotspot(matchingHotspot);
          }
        };

        shockCircle.on('click', openCompoundHotspot);
        coreCircle.on('click', openCompoundHotspot);

        shockCircle.addTo(groups.compoundHeatmap);
        coreCircle.addTo(groups.compoundHeatmap);

        const compoundIcon = L.divIcon({
          className: 'custom-compound-epicenter',
          html: `<div class="cursor-pointer relative flex items-center justify-center group">
                  <div class="w-12 h-12 rounded-full bg-fuchsia-500/40 animate-ping absolute"></div>
                  <div class="w-8 h-8 rounded-full bg-gradient-to-br from-fuchsia-600 via-rose-600 to-red-600 border-2 border-white shadow-2xl flex items-center justify-center text-white text-xs font-black">
                    ⚡
                  </div>
                 </div>`,
          iconSize: [36, 36],
          iconAnchor: [18, 18]
        });

        const marker = L.marker([node.lat, node.lng], { icon: compoundIcon });
        marker.on('click', openCompoundHotspot);
        marker.addTo(groups.compoundHeatmap);
      });
    }

    // 4. BASELINE TERRAIN RISK CONTOURS (Locations)
    groups.heatmap.clearLayers();
    if (mapLayers.heatmap) {
      locations.forEach(loc => {
        let color = '#22c55e'; // Green (0-30)
        let fillColor = '#22c55e';
        let radius = 26000 * radiusMultiplier;
        let opacity = 0.25 * heatmapIntensity;

        if (loc.riskScore >= adminSettings.criticalThreshold) {
          color = '#ef4444'; // Red
          fillColor = '#dc2626';
          radius = 38000 * radiusMultiplier;
          opacity = 0.45 * heatmapIntensity;
        } else if (loc.riskScore >= adminSettings.highThreshold) {
          color = '#f97316'; // Orange
          fillColor = '#ea580c';
          radius = 32000 * radiusMultiplier;
          opacity = 0.35 * heatmapIntensity;
        } else if (loc.riskScore >= adminSettings.moderateThreshold) {
          color = '#eab308'; // Yellow
          fillColor = '#ca8a04';
          radius = 26000 * radiusMultiplier;
          opacity = 0.25 * heatmapIntensity;
        }

        const circle = L.circle([loc.lat, loc.lng], {
          color: color,
          fillColor: fillColor,
          fillOpacity: opacity,
          radius: radius,
          weight: loc.riskScore >= 70 ? 2 : 1
        });

        circle.on('click', () => {
          setSelectedLocation(loc);
          setSelectedItemDetail({ type: 'LOCATION', data: loc });
        });

        circle.addTo(groups.heatmap);
      });
    }

    // 5. ROADS LAYER
    groups.roads.clearLayers();
    if (mapLayers.roads) {
      roads.forEach(road => {
        let color = '#22c55e'; // Green Open
        let weight = 4;
        let dashArray = undefined;

        if (road.status === 'BLOCKED') {
          color = '#ef4444'; // Red Blocked
          weight = 6;
        } else if (road.status === 'PARTIALLY_BLOCKED') {
          color = '#f59e0b'; // Amber warning
          dashArray = '6, 8';
          weight = 5;
        }

        const polyline = L.polyline(road.coordinates, {
          color: color,
          weight: weight,
          opacity: 0.9,
          dashArray: dashArray
        });

        polyline.on('click', () => {
          setSelectedItemDetail({ type: 'ROAD', data: road });
        });

        polyline.bindTooltip(`<b>${road.code}</b>: ${road.name} (${road.status.replace('_', ' ')})`, {
          className: 'bg-slate-900 text-white border border-slate-700 text-xs px-2 py-1 rounded shadow-lg'
        });

        polyline.addTo(groups.roads);
      });
    }

    // 6. ALTERNATIVE ROUTE LAYER
    groups.alternateRoute.clearLayers();
    if (showAlternativeRoute) {
      const nh10 = roads.find(r => r.code === 'NH-10');
      if (nh10 && nh10.alternateRoute) {
        const altLine = L.polyline(nh10.alternateRoute.coordinates, {
          color: '#06b6d4', // Cyan
          weight: 5,
          dashArray: '4, 8',
          opacity: 1
        });

        altLine.bindTooltip(`<b>ALTERNATIVE EMERGENCY ROUTE</b><br/>${nh10.alternateRoute.name} (+${nh10.alternateRoute.extraDistanceKm} km)`, {
          permanent: true,
          direction: 'top',
          className: 'bg-cyan-950 text-cyan-200 border border-cyan-500 text-xs px-2.5 py-1.5 rounded-lg shadow-xl font-medium'
        });

        altLine.on('click', () => {
          setSelectedItemDetail({ type: 'ROAD', data: { ...nh10, isAlternative: true } });
        });

        altLine.addTo(groups.alternateRoute);
      }
    }

    // 7. SENSORS LAYER
    groups.sensors.clearLayers();
    if (mapLayers.sensors) {
      sensors.forEach(sensor => {
        let badgeColor = 'bg-emerald-500';
        if (sensor.status === 'CRITICAL') badgeColor = 'bg-rose-600 animate-bounce';
        else if (sensor.status === 'WARNING') badgeColor = 'bg-amber-500';

        const sensorIcon = L.divIcon({
          className: 'sensor-icon',
          html: `<div class="group relative cursor-pointer flex items-center justify-center">
                  <div class="w-6 h-6 rounded-md ${badgeColor} border-2 border-slate-900 shadow-md flex items-center justify-center text-[10px] font-mono font-bold text-white">
                    S
                  </div>
                  <div class="hidden group-hover:block absolute bottom-full mb-1 bg-slate-900 text-slate-100 text-[10px] px-2 py-1 rounded border border-slate-700 whitespace-nowrap shadow-xl z-50">
                    ${sensor.name}<br/>Moisture: ${sensor.soilMoisture}% | Tilt: ${sensor.tiltAngle}°
                  </div>
                 </div>`,
          iconSize: [24, 24],
          iconAnchor: [12, 12]
        });

        const marker = L.marker([sensor.lat, sensor.lng], { icon: sensorIcon });
        marker.on('click', () => {
          setSelectedItemDetail({ type: 'SENSOR', data: sensor });
        });
        marker.addTo(groups.sensors);
      });
    }

    // 8. INCIDENTS LAYER
    groups.incidents.clearLayers();
    if (mapLayers.incidents) {
      incidents.forEach(inc => {
        let bgClass = 'bg-amber-500';
        if (inc.severity === 'CRITICAL') bgClass = 'bg-red-600';
        else if (inc.severity === 'HIGH') bgClass = 'bg-orange-500';
        else if (inc.severity === 'LOW') bgClass = 'bg-blue-500';

        const incIcon = L.divIcon({
          className: 'incident-icon',
          html: `<div class="cursor-pointer flex items-center justify-center">
                  <div class="w-7 h-7 rounded-full ${bgClass} border-2 border-white shadow-xl flex items-center justify-center text-white text-xs font-bold shadow-red-500/50">
                    ⚠
                  </div>
                 </div>`,
          iconSize: [28, 28],
          iconAnchor: [14, 14]
        });

        const marker = L.marker([inc.lat, inc.lng], { icon: incIcon });
        marker.on('click', () => {
          setSelectedItemDetail({ type: 'INCIDENT', data: inc });
        });
        marker.addTo(groups.incidents);
      });
    }

    // 9. VILLAGES LAYER
    groups.villages.clearLayers();
    if (mapLayers.villages) {
      villages.forEach(village => {
        let dotColor = 'bg-slate-300';
        if (village.riskScore >= 75) dotColor = 'bg-rose-500 ring-2 ring-rose-300 animate-pulse';
        else if (village.riskScore >= 50) dotColor = 'bg-amber-400';

        const vilIcon = L.divIcon({
          className: 'vil-icon',
          html: `<div class="flex items-center gap-1 bg-slate-900/90 backdrop-blur-sm border border-slate-700 px-1.5 py-0.5 rounded shadow text-[10px] text-slate-200 font-medium whitespace-nowrap cursor-pointer">
                  <div class="w-2 h-2 rounded-full ${dotColor}"></div>
                  <span>${village.name}</span>
                 </div>`,
          iconSize: [80, 20],
          iconAnchor: [40, 10]
        });

        const marker = L.marker([village.lat, village.lng], { icon: vilIcon });
        marker.on('click', () => {
          setSelectedItemDetail({ type: 'VILLAGE', data: village });
        });
        marker.addTo(groups.villages);
      });
    }

    // 10. INFRASTRUCTURE LAYER
    groups.infrastructure.clearLayers();
    if (mapLayers.infrastructure) {
      infrastructure.forEach(infra => {
        const isShelter = infra.type === 'SHELTER';
        const isNdrf = infra.type === 'NDRF_BASE';

        let iconContent = '🏥';
        let bgStyle = 'bg-red-700';

        if (isShelter) {
          iconContent = '🏠';
          bgStyle = 'bg-blue-700';
        } else if (isNdrf) {
          iconContent = '🛡️';
          bgStyle = 'bg-amber-600';
        }

        const infraIcon = L.divIcon({
          className: 'infra-icon',
          html: `<div class="cursor-pointer w-6 h-6 rounded-full ${bgStyle} border border-white flex items-center justify-center text-[11px] shadow-lg">
                  ${iconContent}
                 </div>`,
          iconSize: [24, 24],
          iconAnchor: [12, 12]
        });

        const marker = L.marker([infra.lat, infra.lng], { icon: infraIcon });
        marker.on('click', () => {
          setSelectedItemDetail({ type: 'INFRASTRUCTURE', data: infra });
        });
        marker.addTo(groups.infrastructure);
      });
    }
  }, [
    locations,
    sensors,
    roads,
    villages,
    infrastructure,
    incidents,
    mapLayers,
    showAlternativeRoute,
    adminSettings,
    setSelectedLocation,
    rescueNodes,
    sensorAlertNodes,
    compoundNodes,
    allPrioritizedHotspots,
    heatmapIntensity,
    radiusMultiplier,
    pulseEnabled
  ]);

  const globalRegionList = [
    { id: 'ALL' as const, label: '🌐 All World' },
    { id: 'ALPS' as const, label: '🇨🇭 European Alps' },
    { id: 'ANDES' as const, label: '🇵🇪 Andes Cordillera' },
    { id: 'HIMALAYAS' as const, label: '🇮🇳 Himalayas' },
    { id: 'RING_OF_FIRE' as const, label: '🇯🇵 Ring of Fire' },
    { id: 'NORTH_AMERICA' as const, label: '🇺🇸 Pacific NW' },
    { id: 'AFRICAN_RIFT' as const, label: '🇺🇬 African Rift' }
  ];

  return (
    <div className={`relative w-full ${fullScreen ? 'h-full' : 'h-[560px] lg:h-[650px]'} rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 shadow-2xl flex flex-col`}>
      
      {/* Map Header Bar / Region Shortcuts */}
      <div className="bg-slate-900/90 backdrop-blur-md border-b border-slate-800 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 z-10">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800/80 border border-slate-700 text-xs font-semibold text-slate-200">
            <Compass className="w-3.5 h-3.5 text-cyan-400" />
            <span>GIS Geospatial Map & Real-Time Heatmap</span>
          </div>

          <span className="text-[11px] text-slate-400 hidden sm:inline">Copernicus / SRTM 30m Grid</span>

          {simulationStage === 4 && (
            <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-rose-400 bg-rose-950/80 border border-rose-800 px-2 py-0.5 rounded-full animate-pulse">
              <ShieldAlert className="w-3 h-3" />
              Stage 4 Active Disaster Overlay
            </span>
          )}
        </div>

        {/* Region Filter Buttons */}
        <div className="flex items-center gap-1 overflow-x-auto text-[11px]">
          {globalRegionList.map(r => (
            <button
              key={r.id}
              onClick={() => setSelectedGlobalRegion(r.id)}
              className={`px-2.5 py-1 rounded-md transition-all font-medium whitespace-nowrap flex items-center gap-1 ${
                selectedGlobalRegion === r.id
                  ? 'bg-cyan-600 text-white shadow-sm font-bold'
                  : 'bg-slate-800/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              <span>{r.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Map Canvas Area */}
      <div className="relative flex-1 w-full overflow-hidden">
        <div ref={mapContainerRef} className="w-full h-full z-0" />

        {/* Floating Real-Time Incident Prioritization Matrix HUD (Top-Left) */}
        <HeatmapPriorityHud
          hotspots={allPrioritizedHotspots}
          selectedHotspot={selectedHotspot}
          onSelectHotspot={(hotspot) => setSelectedHotspot(hotspot)}
          onFocusHotspot={(lat, lng, zoom) => focusOnCoordinates(lat, lng, zoom)}
          filterMode={filterMode}
          setFilterMode={setFilterMode}
          heatmapIntensity={heatmapIntensity}
          setHeatmapIntensity={setHeatmapIntensity}
          radiusMultiplier={radiusMultiplier}
          setRadiusMultiplier={setRadiusMultiplier}
          pulseEnabled={pulseEnabled}
          setPulseEnabled={setPulseEnabled}
        />

        {/* Selected Hotspot Detailed Modal (Bottom-Right) */}
        {selectedHotspot && (
          <HeatmapHotspotModal
            hotspot={selectedHotspot}
            onClose={() => setSelectedHotspot(null)}
            onCenterMap={(lat, lng, zoom) => focusOnCoordinates(lat, lng, zoom)}
          />
        )}

        {/* Top-Right Floating Map Layer Controls */}
        <div className="absolute top-3 right-3 z-10 flex flex-col gap-2">
          {/* Layer Panel */}
          <div className="bg-slate-900/95 backdrop-blur-md border border-slate-800 rounded-xl p-3 shadow-2xl w-52 text-xs">
            <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800 font-semibold text-slate-200">
              <span className="flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-cyan-400" />
                GIS Map Layers
              </span>
              <span className="text-[10px] text-cyan-400 font-mono font-bold">ACTIVE</span>
            </div>

            <div className="space-y-1.5">
              <label className="flex items-center justify-between cursor-pointer hover:bg-slate-800/50 px-1.5 py-1 rounded">
                <span className="flex items-center gap-1.5 text-slate-300">
                  <Flame className="w-3.5 h-3.5 text-rose-400" />
                  Risk Heatmap (Master)
                </span>
                <input
                  type="checkbox"
                  checked={mapLayers.heatmap}
                  onChange={() => toggleMapLayer('heatmap')}
                  className="rounded border-slate-700 text-cyan-500 focus:ring-0 focus:ring-offset-0 bg-slate-800 cursor-pointer"
                />
              </label>

              {mapLayers.heatmap && (
                <div className="pl-3 space-y-1 border-l-2 border-slate-800 my-1">
                  <label className="flex items-center justify-between cursor-pointer hover:bg-slate-800/50 px-1 py-0.5 rounded text-[11px]">
                    <span className="flex items-center gap-1 text-rose-300">
                      <ShieldAlert className="w-3 h-3 text-rose-400" />
                      Active Rescue Heat
                    </span>
                    <input
                      type="checkbox"
                      checked={mapLayers.rescueZonesHeatmap}
                      onChange={() => toggleMapLayer('rescueZonesHeatmap')}
                      className="rounded border-slate-700 text-rose-500 focus:ring-0 bg-slate-800 cursor-pointer"
                    />
                  </label>

                  <label className="flex items-center justify-between cursor-pointer hover:bg-slate-800/50 px-1 py-0.5 rounded text-[11px]">
                    <span className="flex items-center gap-1 text-amber-300">
                      <Cpu className="w-3 h-3 text-amber-400" />
                      Dense Sensor Alerts
                    </span>
                    <input
                      type="checkbox"
                      checked={mapLayers.denseSensorHeatmap}
                      onChange={() => toggleMapLayer('denseSensorHeatmap')}
                      className="rounded border-slate-700 text-amber-500 focus:ring-0 bg-slate-800 cursor-pointer"
                    />
                  </label>
                </div>
              )}

              <label className="flex items-center justify-between cursor-pointer hover:bg-slate-800/50 px-1.5 py-1 rounded">
                <span className="flex items-center gap-1.5 text-slate-300">
                  <Navigation className="w-3.5 h-3.5 text-emerald-400" />
                  Road Network
                </span>
                <input
                  type="checkbox"
                  checked={mapLayers.roads}
                  onChange={() => toggleMapLayer('roads')}
                  className="rounded border-slate-700 text-cyan-500 focus:ring-0 bg-slate-800 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between cursor-pointer hover:bg-slate-800/50 px-1.5 py-1 rounded">
                <span className="flex items-center gap-1.5 text-slate-300">
                  <Cpu className="w-3.5 h-3.5 text-cyan-400" />
                  IoT Sensors
                </span>
                <input
                  type="checkbox"
                  checked={mapLayers.sensors}
                  onChange={() => toggleMapLayer('sensors')}
                  className="rounded border-slate-700 text-cyan-500 focus:ring-0 bg-slate-800 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between cursor-pointer hover:bg-slate-800/50 px-1.5 py-1 rounded">
                <span className="flex items-center gap-1.5 text-slate-300">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                  Incidents
                </span>
                <input
                  type="checkbox"
                  checked={mapLayers.incidents}
                  onChange={() => toggleMapLayer('incidents')}
                  className="rounded border-slate-700 text-cyan-500 focus:ring-0 bg-slate-800 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between cursor-pointer hover:bg-slate-800/50 px-1.5 py-1 rounded">
                <span className="flex items-center gap-1.5 text-slate-300">
                  <Home className="w-3.5 h-3.5 text-indigo-400" />
                  Settlements
                </span>
                <input
                  type="checkbox"
                  checked={mapLayers.villages}
                  onChange={() => toggleMapLayer('villages')}
                  className="rounded border-slate-700 text-cyan-500 focus:ring-0 bg-slate-800 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between cursor-pointer hover:bg-slate-800/50 px-1.5 py-1 rounded">
                <span className="flex items-center gap-1.5 text-slate-300">
                  <Hospital className="w-3.5 h-3.5 text-rose-400" />
                  Shelters / Med
                </span>
                <input
                  type="checkbox"
                  checked={mapLayers.infrastructure}
                  onChange={() => toggleMapLayer('infrastructure')}
                  className="rounded border-slate-700 text-cyan-500 focus:ring-0 bg-slate-800 cursor-pointer"
                />
              </label>
            </div>

            {/* Alternative Route Toggle */}
            <div className="mt-2.5 pt-2 border-t border-slate-800">
              <button
                onClick={() => setShowAlternativeRoute(!showAlternativeRoute)}
                className={`w-full py-1.5 px-2 rounded flex items-center justify-between text-[11px] font-medium transition-all ${
                  showAlternativeRoute
                    ? 'bg-cyan-900/60 border border-cyan-500 text-cyan-200'
                    : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
                }`}
              >
                <span>Detour Bypass Route</span>
                <span className="text-[9px] px-1 py-0.5 rounded bg-cyan-950 border border-cyan-800 text-cyan-400 font-mono">
                  {showAlternativeRoute ? 'SHOWN' : 'OFF'}
                </span>
              </button>
            </div>
          </div>

          {/* Map Zoom Controls */}
          <div className="flex flex-col gap-1 self-end">
            <button
              onClick={() => leafletMapRef.current?.zoomIn()}
              className="p-2 rounded-lg bg-slate-900/90 hover:bg-slate-800 border border-slate-700 text-slate-200 shadow-lg transition-colors"
              title="Zoom In"
            >
              <Plus className="w-4 h-4" />
            </button>
            <button
              onClick={() => leafletMapRef.current?.zoomOut()}
              className="p-2 rounded-lg bg-slate-900/90 hover:bg-slate-800 border border-slate-700 text-slate-200 shadow-lg transition-colors"
              title="Zoom Out"
            >
              <Minus className="w-4 h-4" />
            </button>
            <button
              onClick={() => setSelectedGlobalRegion('ALL')}
              className="p-2 rounded-lg bg-slate-900/90 hover:bg-slate-800 border border-slate-700 text-slate-200 shadow-lg transition-colors"
              title="Reset World View"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Bottom Legend Overlay */}
        <div className="absolute bottom-3 left-3 z-10 bg-slate-900/95 backdrop-blur-md border border-slate-800 rounded-xl p-3 shadow-2xl text-[11px] hidden md:block">
          <div className="font-semibold text-slate-300 mb-1.5 flex items-center justify-between gap-4">
            <span className="flex items-center gap-1 text-cyan-400">
              <Activity className="w-3.5 h-3.5" />
              Thermal Prioritization Heatmap Scale
            </span>
            <span className="text-[9px] text-slate-500 font-mono">ISO 22320 Emergency Scale</span>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-gradient-to-r from-rose-600 to-red-600 border border-white/60 animate-pulse"></span>
              <span className="text-rose-200 font-bold">Active Rescue / Casualty Core</span>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 border border-white/60"></span>
              <span className="text-amber-200 font-semibold">Dense Sensor Anomaly Cluster</span>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-gradient-to-r from-fuchsia-600 to-rose-600 border border-white/60"></span>
              <span className="text-fuchsia-300 font-semibold">⚡ Compound Multi-Hazard</span>
            </div>

            <div className="flex items-center gap-1.5 text-slate-400 border-l border-slate-800 pl-3">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
              <span>Low (0–30)</span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-400">
              <span className="w-2.5 h-2.5 rounded-full bg-yellow-500"></span>
              <span>Mod (31–50)</span>
            </div>
          </div>
        </div>

        {/* Slide-out Inspection Drawer for Selected Location / Item */}
        {selectedItemDetail && (
          <div className="absolute top-3 left-3 z-30 w-80 md:w-96 max-h-[92%] overflow-y-auto bg-slate-900/98 backdrop-blur-xl border border-slate-700/80 rounded-xl p-4 shadow-2xl animate-in fade-in slide-in-from-left duration-200">
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-800">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-cyan-950 border border-cyan-800 text-cyan-400">
                  {selectedItemDetail.type} INSPECTION
                </span>
                <h3 className="text-base font-bold text-slate-100 mt-1 flex items-center gap-1.5">
                  <span>{selectedItemDetail.data.flag}</span>
                  <span>{selectedItemDetail.data.name || selectedItemDetail.data.locationName || selectedItemDetail.data.code}</span>
                </h3>
                <p className="text-xs text-slate-400">
                  {selectedItemDetail.data.district || selectedItemDetail.data.country}, {selectedItemDetail.data.state || selectedItemDetail.data.globalRegion}
                </p>
              </div>
              <button
                onClick={() => setSelectedItemDetail(null)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
              >
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            {/* Location Detail View */}
            {selectedItemDetail.type === 'LOCATION' && (() => {
              const loc = selectedItemDetail.data as LocationData;
              const isCrit = loc.riskScore >= 70;
              const isHigh = loc.riskScore >= 50 && loc.riskScore < 70;
              return (
                <div className="mt-3 space-y-3 text-xs">
                  {/* Risk Badge Header */}
                  <div className={`p-3 rounded-lg border flex items-center justify-between ${
                    isCrit 
                      ? 'bg-rose-950/60 border-rose-800 text-rose-200' 
                      : isHigh 
                      ? 'bg-orange-950/60 border-orange-800 text-orange-200'
                      : 'bg-slate-800/80 border-slate-700 text-slate-200'
                  }`}>
                    <div>
                      <div className="text-[10px] uppercase font-mono tracking-wider opacity-80">AI Risk Level</div>
                      <div className="text-lg font-extrabold tracking-tight">
                        {loc.riskLevel}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-black font-mono">
                        {loc.riskScore}<span className="text-xs font-normal text-slate-400">/100</span>
                      </div>
                      <div className="text-[10px] text-slate-400">Deterministic Model</div>
                    </div>
                  </div>

                  {/* Geotechnical Parameters Grid */}
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="p-2.5 rounded bg-slate-950/70 border border-slate-800">
                      <span className="text-[10px] text-slate-400 block">Rainfall (24h)</span>
                      <span className="font-mono font-bold text-slate-100 text-sm">
                        {unitSystem === 'METRIC' ? `${loc.rainfall24h} mm` : `${(loc.rainfall24h / 25.4).toFixed(1)} in`}
                      </span>
                    </div>
                    <div className="p-2.5 rounded bg-slate-950/70 border border-slate-800">
                      <span className="text-[10px] text-slate-400 block">Soil Moisture</span>
                      <span className="font-mono font-bold text-slate-100 text-sm">{loc.soilMoisture}%</span>
                    </div>
                    <div className="p-2.5 rounded bg-slate-950/70 border border-slate-800">
                      <span className="text-[10px] text-slate-400 block">Slope Angle</span>
                      <span className="font-mono font-bold text-slate-100 text-sm">{loc.slopeAngle}°</span>
                    </div>
                    <div className="p-2.5 rounded bg-slate-950/70 border border-slate-800">
                      <span className="text-[10px] text-slate-400 block">Elevation</span>
                      <span className="font-mono font-bold text-slate-100 text-sm">
                        {unitSystem === 'METRIC' ? `${loc.elevation} m` : `${Math.round(loc.elevation * 3.28084)} ft`}
                      </span>
                    </div>
                    <div className="p-2.5 rounded bg-slate-950/70 border border-slate-800">
                      <span className="text-[10px] text-slate-400 block">Historical Incidents</span>
                      <span className="font-mono font-bold text-slate-100 text-sm">{loc.historicalIncidents} events</span>
                    </div>
                    <div className="p-2.5 rounded bg-slate-950/70 border border-slate-800">
                      <span className="text-[10px] text-slate-400 block">Population at Risk</span>
                      <span className="font-mono font-bold text-cyan-400 text-sm">{loc.populationAtRisk.toLocaleString()}</span>
                    </div>
                  </div>

                  {/* Terrain description */}
                  <div className="p-2.5 rounded bg-slate-950/70 border border-slate-800">
                    <span className="text-[10px] text-slate-400 block mb-0.5">Lithology & Terrain Type</span>
                    <span className="text-slate-300 font-medium text-[11px]">{loc.terrainType}</span>
                  </div>

                  {/* Recommended Action */}
                  <div className="p-3 rounded-lg bg-cyan-950/40 border border-cyan-800/80">
                    <div className="flex items-center gap-1.5 text-cyan-300 font-semibold mb-1">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>Recommended Protocol</span>
                    </div>
                    <p className="text-slate-300 text-[11px] leading-relaxed">
                      {loc.recommendedAction}
                    </p>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      onClick={() => focusOnCoordinates(loc.lat, loc.lng, 10)}
                      className="flex-1 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 font-semibold text-white transition-colors flex items-center justify-center gap-1.5"
                    >
                      <MapPin className="w-3.5 h-3.5" />
                      Center View
                    </button>
                    {loc.corridorRoad === 'NH-10' && (
                      <button
                        onClick={() => setShowAlternativeRoute(!showAlternativeRoute)}
                        className="py-2 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600 transition-colors"
                      >
                        {showAlternativeRoute ? 'Hide Detour' : 'Show Detour'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })()}

            {/* Sensor Detail View */}
            {selectedItemDetail.type === 'SENSOR' && (() => {
              const s = selectedItemDetail.data;
              return (
                <div className="mt-3 space-y-3 text-xs">
                  <div className="p-3 rounded-lg bg-slate-800/80 border border-slate-700 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-slate-400">Sensor Status</span>
                      <div className="font-bold text-slate-100 uppercase flex items-center gap-1.5">
                        <span className={`w-2 h-2 rounded-full ${s.status === 'CRITICAL' ? 'bg-rose-500' : 'bg-emerald-400'}`}></span>
                        {s.status}
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-slate-400">Battery Level</span>
                      <div className="font-mono font-bold text-slate-100">{s.battery}%</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div className="p-2 rounded bg-slate-950/70 border border-slate-800 text-center">
                      <span className="text-[10px] text-slate-400 block">Soil Moisture</span>
                      <span className="font-mono font-bold text-base text-cyan-400">{s.soilMoisture}%</span>
                    </div>
                    <div className="p-2 rounded bg-slate-950/70 border border-slate-800 text-center">
                      <span className="text-[10px] text-slate-400 block">Tilt Deflection</span>
                      <span className="font-mono font-bold text-base text-slate-200">{s.tiltAngle}°</span>
                    </div>
                    <div className="p-2 rounded bg-slate-950/70 border border-slate-800 text-center">
                      <span className="text-[10px] text-slate-400 block">Pore Pressure</span>
                      <span className="font-mono font-bold text-base text-slate-200">{s.porePressureKpa || 45} kPa</span>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Road Detail View */}
            {selectedItemDetail.type === 'ROAD' && (() => {
              const r = selectedItemDetail.data;
              return (
                <div className="mt-3 space-y-3 text-xs">
                  <div className="p-3 rounded-lg bg-slate-800/80 border border-slate-700">
                    <div className="text-slate-400 text-[10px]">Corridor Status</div>
                    <div className="text-sm font-bold text-slate-100">{r.status}</div>
                    <div className="text-[11px] text-slate-300 mt-1">{r.blockageReason || 'Normal traffic flow.'}</div>
                  </div>
                </div>
              );
            })()}
          </div>
        )}
      </div>
    </div>
  );
};
