// ─── Simulation Module ───
// Manages the rainfall simulation stages and state mutations

import { LOCATIONS, SENSORS, ROADS, WEATHER, ALERTS } from '../../data/demoData.js';
import { LocationData, SensorData, RoadData, WeatherData, AlertData } from '../../types/index.js';

export interface SimulationState {
  stage: 0 | 1 | 2 | 3;
  isRunning: boolean;
  locations: LocationData[];
  sensors: SensorData[];
  roads: RoadData[];
  weather: WeatherData;
  alerts: AlertData[];
}

function deepClone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}

export function getInitialState(): SimulationState {
  return {
    stage: 0,
    isRunning: false,
    locations: deepClone(LOCATIONS),
    sensors: deepClone(SENSORS),
    roads: deepClone(ROADS),
    weather: deepClone(WEATHER),
    alerts: deepClone(ALERTS),
  };
}

export function getStageState(stage: 0 | 1 | 2 | 3): Partial<SimulationState> {
  const locs = deepClone(LOCATIONS);
  const sens = deepClone(SENSORS);
  const rds = deepClone(ROADS);
  let weather = deepClone(WEATHER);
  const alerts = deepClone(ALERTS);

  const loc0 = locs.find(l => l.id === 'LOC-01')!;
  const sen0 = sens.find(s => s.id === 'S-01')!;
  const rd0 = rds.find(r => r.code === 'NH-10')!;

  if (stage === 0) {
    // Base: already at initial values
    loc0.rainfall24h = 40; loc0.soilMoisture = 45; loc0.riskScore = 28; loc0.riskLevel = 'LOW';
    sen0.soilMoisture = 45; sen0.tiltAngle = 0.4; sen0.status = 'OPTIMAL';
    rd0.status = 'OPEN';
    weather.rainfall = 40;
  } else if (stage === 1) {
    loc0.rainfall24h = 80; loc0.soilMoisture = 58; loc0.riskScore = 42; loc0.riskLevel = 'MODERATE';
    sen0.soilMoisture = 58; sen0.tiltAngle = 1.6; sen0.status = 'WARNING';
    rd0.status = 'OPEN';
    weather.rainfall = 80;
  } else if (stage === 2) {
    loc0.rainfall24h = 120; loc0.soilMoisture = 72; loc0.riskScore = 58; loc0.riskLevel = 'HIGH';
    sen0.soilMoisture = 72; sen0.tiltAngle = 2.8; sen0.status = 'WARNING';
    rd0.status = 'PARTIALLY_BLOCKED';
    weather.rainfall = 120;
  } else if (stage === 3) {
    loc0.rainfall24h = 180; loc0.soilMoisture = 82; loc0.riskScore = 87; loc0.riskLevel = 'CRITICAL';
    sen0.soilMoisture = 82; sen0.tiltAngle = 4.2; sen0.status = 'CRITICAL';
    rd0.status = 'BLOCKED';
    weather.rainfall = 180;
    weather.humidity = 94;
    // Add critical alert if not already present
    const hasCritAlert = alerts.some(a => a.id === 'ALT-SIM');
    if (!hasCritAlert) {
      alerts.push({
        id: 'ALT-SIM',
        title: 'CRITICAL LANDSLIDE WARNING',
        location: 'NH-10, Birik Dara, East Sikkim',
        riskScore: 87,
        severity: 'CRITICAL',
        forecastWindow: 'Next 6 hours',
        recommendations: [
          'Evacuate nearby settlements immediately',
          'Block all traffic on NH-10',
          'Deploy NDRF teams from Guwahati',
          'Open emergency shelters at Singtam'
        ],
        status: 'ACTIVE',
        timestamp: new Date().toISOString(),
        translations: {
          en: { title: 'CRITICAL LANDSLIDE WARNING', message: 'Extreme rainfall (180mm/24h) with saturated soil (82%) on steep terrain (38°). Landslide imminent at NH-10 Birik Dara. Evacuate immediately.' },
          hi: { title: 'गंभीर भूस्खलन चेतावनी', message: 'अत्यधिक वर्षा (180mm/24h) संतृप्त मिट्टी (82%) खड़ी भूमि (38°) पर। NH-10 बीरिक दारा पर भूस्खलन आसन्न। तुरंत निकासी करें।' },
          as: { title: 'গুৰুতৰ ভূমিস্খলন সতৰ্কবাণী', message: 'অত্যাধিক বৰষুণ (180mm/24h) সংপৃক্ত মাটি (82%) থিয় ভূখণ্ড (38°)। NH-10 বিৰিক দাৰাত ভূমিস্খলন আসন্ন। তৎক্ষণাৎ স্থানান্তৰ কৰক।' }
        }
      });
    }
  }

  return { stage, locations: locs, sensors: sens, roads: rds, weather, alerts };
}
