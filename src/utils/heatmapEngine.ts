import { 
  IncidentData, 
  SensorData, 
  LocationData, 
  EmergencyPriority, 
  VillageData, 
  EmergencyInfrastructure,
  HeatmapHotspot,
  GlobalRegion
} from '../types';

export interface ComputedHeatNode {
  id: string;
  name: string;
  type: 'RESCUE' | 'SENSOR_ALERT' | 'COMPOUND' | 'TERRAIN_RISK';
  lat: number;
  lng: number;
  urgencyScore: number; // 0 - 100
  radiusMeters: number;
  pulseSpeedSec: number;
  country: string;
  flag: string;
  globalRegion: GlobalRegion;
  // Visual styling
  primaryColor: string;
  secondaryColor: string;
  fillColor: string;
  glowClass: string;
  label: string;
  subLabel: string;
  // Detail payload
  metrics: {
    injured?: number;
    deceased?: number;
    trapped?: number;
    assignedUnits?: string[];
    sensorCount?: number;
    maxMoisture?: number;
    maxTilt?: number;
    populationAtRisk?: number;
    roadCutoff?: boolean;
    recommendedAction: string;
    nearestHospital?: string;
    distanceToHospitalKm?: number;
  };
}

/**
 * Calculates real-time heat nodes from incidents, sensors, priorities, and terrain data.
 */
export function generateRealtimeHeatmapNodes(
  incidents: IncidentData[],
  sensors: SensorData[],
  locations: LocationData[],
  priorities: EmergencyPriority[],
  villages: VillageData[],
  infrastructure: EmergencyInfrastructure[],
  selectedRegion: GlobalRegion = 'ALL'
): {
  rescueNodes: ComputedHeatNode[];
  sensorAlertNodes: ComputedHeatNode[];
  compoundNodes: ComputedHeatNode[];
  allPrioritizedHotspots: HeatmapHotspot[];
} {
  const rescueNodes: ComputedHeatNode[] = [];
  const sensorAlertNodes: ComputedHeatNode[] = [];
  const compoundNodes: ComputedHeatNode[] = [];

  // Filter lists by selected global region
  const regionFilteredIncidents = selectedRegion === 'ALL' 
    ? incidents 
    : incidents.filter(i => i.globalRegion === selectedRegion);

  const regionFilteredSensors = selectedRegion === 'ALL'
    ? sensors
    : sensors.filter(s => s.globalRegion === selectedRegion);

  const regionFilteredPriorities = selectedRegion === 'ALL'
    ? priorities
    : priorities.filter(p => p.globalRegion === selectedRegion);

  const regionFilteredVillages = selectedRegion === 'ALL'
    ? villages
    : villages.filter(v => v.globalRegion === selectedRegion);

  // 1. Process Active Rescue Zones (Incidents with casualties, critical severity, or priority targets)
  regionFilteredIncidents.forEach(inc => {
    if (inc.status === 'RESOLVED') return;

    const casualties = inc.casualties || { injuredCount: 0, deceasedCount: 0, trappedOrMissingCount: 0, criticalTriageCount: 0 };
    const injured = casualties.injuredCount || 0;
    const deceased = casualties.deceasedCount || 0;
    const trapped = casualties.trappedOrMissingCount || 0;
    const criticalTriage = casualties.criticalTriageCount || 0;

    let urgency = 35; // base
    if (inc.severity === 'CRITICAL') urgency += 30;
    else if (inc.severity === 'HIGH') urgency += 20;

    urgency += trapped * 12;
    urgency += injured * 5;
    urgency += deceased * 10;
    urgency += criticalTriage * 8;

    // Check if near a priority target or road blockage
    const isRoadBlockage = inc.type === 'ROAD_BLOCKAGE' || inc.description?.toLowerCase().includes('road') || inc.description?.toLowerCase().includes('highway');
    if (isRoadBlockage) urgency += 12;

    urgency = Math.min(100, Math.max(30, urgency));

    // Calculate radius
    const radiusMeters = Math.min(42000, 18000 + urgency * 220);

    // Find nearest medical infrastructure
    let nearestHosp: EmergencyInfrastructure | null = null;
    let minHospDist = 999;
    infrastructure.forEach(inf => {
      const dist = calculateDistanceKm(inc.lat, inc.lng, inf.lat, inf.lng);
      if (dist < minHospDist) {
        minHospDist = dist;
        nearestHosp = inf;
      }
    });

    const node: ComputedHeatNode = {
      id: `RESCUE-${inc.id}`,
      name: inc.locationName,
      type: 'RESCUE',
      lat: inc.lat,
      lng: inc.lng,
      urgencyScore: Math.round(urgency),
      radiusMeters: radiusMeters,
      pulseSpeedSec: urgency > 80 ? 1.2 : 2.0,
      country: inc.country,
      flag: inc.flag,
      globalRegion: inc.globalRegion,
      primaryColor: '#e11d48', // Rose / Crimson
      secondaryColor: '#9333ea', // Violet
      fillColor: '#dc2626',
      glowClass: 'shadow-rose-600/80',
      label: `Active Rescue: ${inc.locationName}`,
      subLabel: `${injured} injured, ${trapped} trapped | ${inc.severity} triage`,
      metrics: {
        injured,
        deceased,
        trapped,
        assignedUnits: inc.status === 'TEAM_DISPATCHED' ? ['NDRF 2nd Battalion', 'SDRF Quick Response'] : ['Standby Triage Unit'],
        recommendedAction: trapped > 0 
          ? 'Immediate aerial search & canine extraction protocol required'
          : injured > 0 
          ? 'Evacuate casualties to nearest trauma center via bypass' 
          : 'Stabilize perimeter and enforce 500m exclusion zone',
        nearestHospital: nearestHosp ? (nearestHosp as EmergencyInfrastructure).name : 'District Civil Hospital',
        distanceToHospitalKm: Math.round(minHospDist * 10) / 10
      }
    };

    rescueNodes.push(node);
  });

  // Also include high priority evacuation targets into rescue nodes if not already present
  regionFilteredPriorities.forEach(p => {
    const existing = rescueNodes.find(n => calculateDistanceKm(n.lat, n.lng, p.lat, p.lng) < 6);
    if (!existing && p.riskScore >= 70) {
      const node: ComputedHeatNode = {
        id: `PRIORITY-RESCUE-${p.id}`,
        name: p.targetName,
        type: 'RESCUE',
        lat: p.lat,
        lng: p.lng,
        urgencyScore: p.riskScore,
        radiusMeters: 26000 + p.riskScore * 140,
        pulseSpeedSec: 1.8,
        country: p.country,
        flag: p.flag,
        globalRegion: p.globalRegion,
        primaryColor: '#f43f5e',
        secondaryColor: '#c026d3',
        fillColor: '#e11d48',
        glowClass: 'shadow-rose-600/60',
        label: `Evacuation Target: ${p.targetName}`,
        subLabel: `Pop at risk: ${p.populationAffected?.toLocaleString()} | Road: ${p.roadStatus}`,
        metrics: {
          populationAtRisk: p.populationAffected,
          assignedUnits: p.assignedUnits,
          roadCutoff: p.roadStatus === 'BLOCKED',
          recommendedAction: p.recommendedAction,
          distanceToHospitalKm: p.distanceToHospitalKm
        }
      };
      rescueNodes.push(node);
    }
  });

  // 2. Process Dense Sensor Alerts (Clustering sensors with high moisture or tilt)
  const criticalSensors = regionFilteredSensors.filter(
    s => s.status === 'CRITICAL' || s.status === 'WARNING' || s.soilMoisture >= 70 || s.tiltAngle >= 8
  );

  // Group nearby critical sensors into spatial clusters (~15km / 0.15 deg)
  const processedSensors = new Set<string>();

  criticalSensors.forEach(sensor => {
    if (processedSensors.has(sensor.id)) return;

    // Find all neighboring alert sensors within 18km
    const cluster = criticalSensors.filter(other => {
      const dist = calculateDistanceKm(sensor.lat, sensor.lng, other.lat, other.lng);
      return dist <= 18;
    });

    cluster.forEach(c => processedSensors.add(c.id));

    // Calculate cluster metrics
    const count = cluster.length;
    const avgMoisture = Math.round(cluster.reduce((acc, s) => acc + s.soilMoisture, 0) / count);
    const maxTilt = Math.max(...cluster.map(s => s.tiltAngle));
    const criticalCount = cluster.filter(s => s.status === 'CRITICAL').length;

    let sensorUrgency = 40;
    sensorUrgency += (avgMoisture - 50) * 0.7;
    sensorUrgency += maxTilt * 2.2;
    sensorUrgency += criticalCount * 12;
    sensorUrgency += (count - 1) * 8; // cluster density bonus
    sensorUrgency = Math.min(98, Math.max(35, Math.round(sensorUrgency)));

    const clusterCenterLat = cluster.reduce((acc, s) => acc + s.lat, 0) / count;
    const clusterCenterLng = cluster.reduce((acc, s) => acc + s.lng, 0) / count;
    const radiusMeters = 20000 + count * 6000 + (sensorUrgency > 75 ? 8000 : 0);

    const node: ComputedHeatNode = {
      id: `SENSOR-CLUSTER-${sensor.id}`,
      name: `${sensor.locationName || sensor.name} Telemetry Cluster`,
      type: 'SENSOR_ALERT',
      lat: clusterCenterLat,
      lng: clusterCenterLng,
      urgencyScore: sensorUrgency,
      radiusMeters: radiusMeters,
      pulseSpeedSec: sensorUrgency > 80 ? 1.4 : 2.4,
      country: sensor.country,
      flag: sensor.flag,
      globalRegion: sensor.globalRegion,
      primaryColor: '#f97316', // Orange / Amber
      secondaryColor: '#eab308', // Yellow
      fillColor: '#ea580c',
      glowClass: 'shadow-amber-500/70',
      label: `Dense Sensor Cluster: ${sensor.locationName}`,
      subLabel: `${count} active sensors (${criticalCount} Critical) | Moisture ${avgMoisture}% | Max Tilt ${maxTilt}°`,
      metrics: {
        sensorCount: count,
        maxMoisture: avgMoisture,
        maxTilt: maxTilt,
        recommendedAction: maxTilt > 15 
          ? 'Sudden shear strain detected. Issue immediate slope failure alert.' 
          : 'High soil saturation threshold breached. Restrict heavy traffic on corridor.',
      }
    };

    sensorAlertNodes.push(node);
  });

  // 3. Detect Compound Hotspots (Where Rescue Nodes overlap closely with Sensor Alert Nodes)
  rescueNodes.forEach(rescue => {
    sensorAlertNodes.forEach(sensorCluster => {
      const dist = calculateDistanceKm(rescue.lat, rescue.lng, sensorCluster.lat, sensorCluster.lng);
      if (dist <= 14) {
        // Intersecting critical zone
        const compoundUrgency = Math.min(100, Math.round((rescue.urgencyScore * 0.55) + (sensorCluster.urgencyScore * 0.45) + 8));
        
        compoundNodes.push({
          id: `COMPOUND-${rescue.id}-${sensorCluster.id}`,
          name: `${rescue.name} Compound Risk Epicenter`,
          type: 'COMPOUND',
          lat: (rescue.lat + sensorCluster.lat) / 2,
          lng: (rescue.lng + sensorCluster.lng) / 2,
          urgencyScore: compoundUrgency,
          radiusMeters: Math.max(rescue.radiusMeters, sensorCluster.radiusMeters) + 4000,
          pulseSpeedSec: 1.0,
          country: rescue.country,
          flag: rescue.flag,
          globalRegion: rescue.globalRegion,
          primaryColor: '#ec4899', // Pink / Fuchsia
          secondaryColor: '#f43f5e',
          fillColor: '#db2777',
          glowClass: 'shadow-fuchsia-600/90',
          label: `🚨 COMPOUND CRITICAL: ${rescue.name}`,
          subLabel: `Casualties (${rescue.metrics.injured || 0} inj, ${rescue.metrics.trapped || 0} trap) + ${sensorCluster.metrics.sensorCount} Alarm Sensors`,
          metrics: {
            ...rescue.metrics,
            ...sensorCluster.metrics,
            recommendedAction: 'MAXIMUM ALERT: Simultaneous active casualties and imminent slope collapse. Mandatory evacuation & air rescue.'
          }
        });
      }
    });
  });

  // 4. Build unified Prioritization Matrix
  const combinedList: HeatmapHotspot[] = [];

  compoundNodes.forEach(n => {
    combinedList.push({
      id: n.id,
      name: n.name,
      category: 'COMPOUND_HOTSPOT',
      lat: n.lat,
      lng: n.lng,
      urgencyScore: n.urgencyScore,
      radiusMeters: n.radiusMeters,
      country: n.country,
      flag: n.flag,
      globalRegion: n.globalRegion,
      casualtyData: {
        injuredCount: n.metrics.injured || 0,
        deceasedCount: n.metrics.deceased || 0,
        trappedOrMissingCount: n.metrics.trapped || 0
      },
      assignedUnits: n.metrics.assignedUnits,
      populationAtRisk: n.metrics.populationAtRisk,
      sensorCount: n.metrics.sensorCount,
      avgMoisture: n.metrics.maxMoisture,
      maxTiltAngle: n.metrics.maxTilt,
      recommendedAction: n.metrics.recommendedAction,
      nearestFacility: n.metrics.nearestHospital ? {
        name: n.metrics.nearestHospital,
        distanceKm: n.metrics.distanceToHospitalKm || 5,
        type: 'HOSPITAL'
      } : undefined
    });
  });

  rescueNodes.forEach(n => {
    // avoid duplicates if already in compound
    if (!combinedList.some(c => calculateDistanceKm(c.lat, c.lng, n.lat, n.lng) < 6)) {
      combinedList.push({
        id: n.id,
        name: n.name,
        category: 'RESCUE_ZONE',
        lat: n.lat,
        lng: n.lng,
        urgencyScore: n.urgencyScore,
        radiusMeters: n.radiusMeters,
        country: n.country,
        flag: n.flag,
        globalRegion: n.globalRegion,
        casualtyData: {
          injuredCount: n.metrics.injured || 0,
          deceasedCount: n.metrics.deceased || 0,
          trappedOrMissingCount: n.metrics.trapped || 0
        },
        assignedUnits: n.metrics.assignedUnits,
        populationAtRisk: n.metrics.populationAtRisk,
        recommendedAction: n.metrics.recommendedAction,
        nearestFacility: n.metrics.nearestHospital ? {
          name: n.metrics.nearestHospital,
          distanceKm: n.metrics.distanceToHospitalKm || 8,
          type: 'HOSPITAL'
        } : undefined
      });
    }
  });

  sensorAlertNodes.forEach(n => {
    if (!combinedList.some(c => calculateDistanceKm(c.lat, c.lng, n.lat, n.lng) < 6)) {
      combinedList.push({
        id: n.id,
        name: n.name,
        category: 'SENSOR_CLUSTER',
        lat: n.lat,
        lng: n.lng,
        urgencyScore: n.urgencyScore,
        radiusMeters: n.radiusMeters,
        country: n.country,
        flag: n.flag,
        globalRegion: n.globalRegion,
        sensorCount: n.metrics.sensorCount,
        avgMoisture: n.metrics.maxMoisture,
        maxTiltAngle: n.metrics.maxTilt,
        criticalSensorsCount: n.metrics.sensorCount,
        recommendedAction: n.metrics.recommendedAction
      });
    }
  });

  // Sort by urgency score descending
  combinedList.sort((a, b) => b.urgencyScore - a.urgencyScore);

  return {
    rescueNodes,
    sensorAlertNodes,
    compoundNodes,
    allPrioritizedHotspots: combinedList
  };
}

// Distance helper
export function calculateDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth radius in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}
