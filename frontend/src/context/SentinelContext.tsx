import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import {
  LocationData,
  SensorData,
  RoadData,
  VillageData,
  IncidentData,
  AlertData,
  WeatherData,
  ResponsePriority,
  SupportedLanguage,
  AppNavTab,
} from '../types';
import { api } from '../services/api';
import { offlineStorage } from '../services/offlineStorage';

// Fallback initial dataset in case backend is offline on first mount
const FALLBACK_LOCATIONS: LocationData[] = [
  { id: 'LOC-01', name: 'NH-10 Birik Dara', district: 'East Sikkim', state: 'Sikkim', lat: 27.3389, lng: 88.6065, riskScore: 87, riskLevel: 'CRITICAL', rainfall24h: 180, soilMoisture: 82, slopeAngle: 38, historicalIncidents: 12, terrainVulnerability: 78, populationAtRisk: 1850, recommendedAction: 'Inspect slope and consider traffic restriction.' },
  { id: 'LOC-02', name: 'Noney-Jiribam Rail', district: 'Noney', state: 'Manipur', lat: 25.0175, lng: 93.4858, riskScore: 74, riskLevel: 'CRITICAL', rainfall24h: 155, soilMoisture: 76, slopeAngle: 35, historicalIncidents: 8, terrainVulnerability: 72, populationAtRisk: 920, recommendedAction: 'Halt rail traffic and deploy field inspection team.' },
  { id: 'LOC-03', name: 'Sonapur-Barapani', district: 'Ri-Bhoi', state: 'Meghalaya', lat: 25.6570, lng: 91.9882, riskScore: 62, riskLevel: 'HIGH', rainfall24h: 120, soilMoisture: 68, slopeAngle: 28, historicalIncidents: 6, terrainVulnerability: 60, populationAtRisk: 1200, recommendedAction: 'Monitor continuously; pre-position response teams.' },
  { id: 'LOC-04', name: 'Aizawl-Silchar Road', district: 'Aizawl', state: 'Mizoram', lat: 23.7307, lng: 92.7173, riskScore: 58, riskLevel: 'HIGH', rainfall24h: 110, soilMoisture: 64, slopeAngle: 32, historicalIncidents: 5, terrainVulnerability: 55, populationAtRisk: 680, recommendedAction: 'Issue advisory to commuters; inspect retaining walls.' },
  { id: 'LOC-05', name: 'Haflong Hill', district: 'Dima Hasao', state: 'Assam', lat: 25.1652, lng: 93.0120, riskScore: 52, riskLevel: 'HIGH', rainfall24h: 95, soilMoisture: 58, slopeAngle: 30, historicalIncidents: 7, terrainVulnerability: 50, populationAtRisk: 2400, recommendedAction: 'Alert local administration; check drainage systems.' },
  { id: 'LOC-06', name: 'Tawang Road', district: 'Tawang', state: 'Arunachal Pradesh', lat: 27.5860, lng: 91.8600, riskScore: 45, riskLevel: 'MODERATE', rainfall24h: 75, soilMoisture: 50, slopeAngle: 34, historicalIncidents: 4, terrainVulnerability: 48, populationAtRisk: 560, recommendedAction: 'Routine monitoring; inspect during next patrol.' },
  { id: 'LOC-07', name: 'Kohima-Imphal NH-2', district: 'Kohima', state: 'Nagaland', lat: 25.6747, lng: 94.1086, riskScore: 41, riskLevel: 'MODERATE', rainfall24h: 65, soilMoisture: 46, slopeAngle: 26, historicalIncidents: 3, terrainVulnerability: 42, populationAtRisk: 1450, recommendedAction: 'Standard monitoring protocol.' },
  { id: 'LOC-08', name: 'Agartala-Sabroom', district: 'South Tripura', state: 'Tripura', lat: 23.1667, lng: 91.5000, riskScore: 35, riskLevel: 'MODERATE', rainfall24h: 55, soilMoisture: 42, slopeAngle: 18, historicalIncidents: 2, terrainVulnerability: 35, populationAtRisk: 780, recommendedAction: 'Continue scheduled inspections.' },
  { id: 'LOC-09', name: 'Cherrapunji Slopes', district: 'East Khasi Hills', state: 'Meghalaya', lat: 25.2716, lng: 91.7322, riskScore: 28, riskLevel: 'LOW', rainfall24h: 45, soilMoisture: 38, slopeAngle: 22, historicalIncidents: 3, terrainVulnerability: 30, populationAtRisk: 340, recommendedAction: 'No immediate action required.' },
  { id: 'LOC-10', name: 'Dimapur Flatlands', district: 'Dimapur', state: 'Nagaland', lat: 25.9063, lng: 93.7271, riskScore: 18, riskLevel: 'LOW', rainfall24h: 30, soilMoisture: 28, slopeAngle: 8, historicalIncidents: 1, terrainVulnerability: 15, populationAtRisk: 3200, recommendedAction: 'No action needed; low risk area.' },
];

const FALLBACK_SENSORS: SensorData[] = [
  { id: 'S-01', locationName: 'NH-10 Birik Dara', lat: 27.3389, lng: 88.6065, soilMoisture: 82, tiltAngle: 4.2, temperature: 18, battery: 72, status: 'CRITICAL', lastUpdate: '2 min ago' },
  { id: 'S-02', locationName: 'Noney Rail Bridge', lat: 25.0175, lng: 93.4858, soilMoisture: 76, tiltAngle: 3.1, temperature: 24, battery: 85, status: 'CRITICAL', lastUpdate: '5 min ago' },
  { id: 'S-03', locationName: 'Sonapur Bypass', lat: 25.6570, lng: 91.9882, soilMoisture: 68, tiltAngle: 2.4, temperature: 22, battery: 91, status: 'WARNING', lastUpdate: '3 min ago' },
  { id: 'S-04', locationName: 'Aizawl Hillside', lat: 23.7307, lng: 92.7173, soilMoisture: 64, tiltAngle: 1.8, temperature: 20, battery: 88, status: 'WARNING', lastUpdate: '8 min ago' },
  { id: 'S-05', locationName: 'Haflong Station', lat: 25.1652, lng: 93.0120, soilMoisture: 58, tiltAngle: 1.5, temperature: 23, battery: 94, status: 'WARNING', lastUpdate: '4 min ago' },
  { id: 'S-06', locationName: 'Tawang Pass', lat: 27.5860, lng: 91.8600, soilMoisture: 50, tiltAngle: 1.2, temperature: 12, battery: 67, status: 'OPTIMAL', lastUpdate: '10 min ago' },
  { id: 'S-07', locationName: 'Kohima Ridge', lat: 25.6747, lng: 94.1086, soilMoisture: 46, tiltAngle: 0.9, temperature: 21, battery: 78, status: 'OPTIMAL', lastUpdate: '6 min ago' },
  { id: 'S-08', locationName: 'Agartala South', lat: 23.1667, lng: 91.5000, soilMoisture: 42, tiltAngle: 0.6, temperature: 28, battery: 96, status: 'OPTIMAL', lastUpdate: '12 min ago' },
  { id: 'S-09', locationName: 'Cherrapunji Base', lat: 25.2716, lng: 91.7322, soilMoisture: 38, tiltAngle: 0.4, temperature: 19, battery: 82, status: 'OPTIMAL', lastUpdate: '7 min ago' },
  { id: 'S-10', locationName: 'Dimapur Valley', lat: 25.9063, lng: 93.7271, soilMoisture: 28, tiltAngle: 0.2, temperature: 30, battery: 99, status: 'OPTIMAL', lastUpdate: '15 min ago' },
];

const FALLBACK_ROADS: RoadData[] = [
  { id: 'RD-01', code: 'NH-10', name: 'NH-10 Siliguri-Gangtok Highway', status: 'BLOCKED', riskLevel: 'CRITICAL', alternateRoute: 'Via Rangpo-Ranipool bypass (+18 km)' },
  { id: 'RD-02', code: 'SH-12', name: 'SH-12 Noney-Jiribam Road', status: 'PARTIALLY_BLOCKED', riskLevel: 'HIGH', alternateRoute: 'Via Silchar-Imphal NH-37 (+45 km)' },
  { id: 'RD-03', code: 'NH-6', name: 'NH-6 Shillong-Guwahati Highway', status: 'OPEN', riskLevel: 'MODERATE' },
  { id: 'RD-04', code: 'NH-54', name: 'NH-54 Aizawl-Silchar Road', status: 'OPEN', riskLevel: 'HIGH' },
  { id: 'RD-05', code: 'Route-7', name: 'Haflong-Lumding Hill Road', status: 'OPEN', riskLevel: 'MODERATE' },
  { id: 'RD-06', code: 'NH-13', name: 'NH-13 Tawang Road', status: 'OPEN', riskLevel: 'MODERATE' },
  { id: 'RD-07', code: 'NH-2', name: 'NH-2 Kohima-Imphal Highway', status: 'OPEN', riskLevel: 'MODERATE' },
  { id: 'RD-08', code: 'NH-8', name: 'NH-8 Agartala-Sabroom Road', status: 'OPEN', riskLevel: 'LOW' },
];

const FALLBACK_VILLAGES: VillageData[] = [
  { id: 'VIL-01', name: 'Singtam', district: 'East Sikkim', population: 1850, lat: 27.2333, lng: 88.5000, riskScore: 91, riskLevel: 'CRITICAL', connectedRoad: 'NH-10', roadStatus: 'BLOCKED' },
  { id: 'VIL-02', name: 'Noney Town', district: 'Noney', population: 720, lat: 25.0175, lng: 93.4858, riskScore: 76, riskLevel: 'CRITICAL', connectedRoad: 'SH-12', roadStatus: 'PARTIALLY_BLOCKED' },
  { id: 'VIL-03', name: 'Sonapur', district: 'Ri-Bhoi', population: 1200, lat: 25.6570, lng: 91.9882, riskScore: 62, riskLevel: 'HIGH', connectedRoad: 'NH-6', roadStatus: 'OPEN' },
  { id: 'VIL-04', name: 'Saiha', district: 'Siaha', population: 680, lat: 22.4917, lng: 92.9792, riskScore: 58, riskLevel: 'HIGH', connectedRoad: 'NH-54', roadStatus: 'OPEN' },
  { id: 'VIL-05', name: 'Haflong', district: 'Dima Hasao', population: 2400, lat: 25.1652, lng: 93.0120, riskScore: 52, riskLevel: 'HIGH', connectedRoad: 'Route-7', roadStatus: 'OPEN' },
  { id: 'VIL-06', name: 'Jang', district: 'Tawang', population: 560, lat: 27.5200, lng: 91.8400, riskScore: 45, riskLevel: 'MODERATE', connectedRoad: 'NH-13', roadStatus: 'OPEN' },
  { id: 'VIL-07', name: 'Khuzama', district: 'Kohima', population: 1450, lat: 25.6400, lng: 94.0800, riskScore: 41, riskLevel: 'MODERATE', connectedRoad: 'NH-2', roadStatus: 'OPEN' },
  { id: 'VIL-08', name: 'Sabroom', district: 'South Tripura', population: 780, lat: 23.0050, lng: 91.6250, riskScore: 35, riskLevel: 'MODERATE', connectedRoad: 'NH-8', roadStatus: 'OPEN' },
  { id: 'VIL-09', name: 'Laitkynsew', district: 'East Khasi Hills', population: 340, lat: 25.2800, lng: 91.7200, riskScore: 28, riskLevel: 'LOW', connectedRoad: 'NH-6', roadStatus: 'OPEN' },
  { id: 'VIL-10', name: 'Chumukedima', district: 'Dimapur', population: 3200, lat: 25.8500, lng: 93.7400, riskScore: 18, riskLevel: 'LOW', connectedRoad: 'NH-2', roadStatus: 'OPEN' },
];

const FALLBACK_WEATHER: WeatherData = {
  rainfall: 180,
  humidity: 92,
  temperature: 18,
  windSpeed: 24,
  forecast: [
    { time: '+3h', rainMm: 45 },
    { time: '+6h', rainMm: 60 },
    { time: '+9h', rainMm: 35 },
    { time: '+12h', rainMm: 20 },
  ],
};

const FALLBACK_ALERTS: AlertData[] = [
  {
    id: 'ALT-001',
    title: 'CRITICAL LANDSLIDE WARNING',
    location: 'NH-10, Birik Dara, East Sikkim',
    riskScore: 87,
    severity: 'CRITICAL',
    forecastWindow: 'Next 6 hours',
    recommendations: [
      'Inspect slope stability immediately',
      'Consider traffic restriction on NH-10',
      'Pre-position NDRF teams at Singtam',
      'Alert hospitals in Gangtok',
    ],
    status: 'ACTIVE',
    timestamp: new Date().toISOString(),
    translations: {
      en: { title: 'CRITICAL LANDSLIDE WARNING', message: 'Extreme rainfall (180mm/24h) combined with saturated soil (82%) and steep terrain (38°). Landslide imminent at NH-10 Birik Dara. Avoid all travel on NH-10.' },
      hi: { title: 'गंभीर भूस्खलन चेतावनी', message: 'NH-10 बीरिक दारा पर अत्यधिक वर्षा (180mm/24h), संतृप्त मिट्टी (82%) और खड़ी भूमि। अगले 6 घंटे में भूस्खलन का उच्च जोखिम। NH-10 पर यात्रा से बचें।' },
      as: { title: 'গুৰুতৰ ভূমিস্খলন সতৰ্কবাণী', message: 'NH-10 বিৰিক দাৰাত অত্যাধিক বৰষুণ (180mm/24h), সংপৃক্ত মাটি (82%) আৰু থিয় ভূখণ্ড। পৰৱৰ্তী ৬ ঘণ্টাত ভূমিস্খলনৰ উচ্চ আশংকা। NH-10 ত যাত্ৰা পৰিহাৰ কৰক।' },
    },
  },
];

const FALLBACK_INCIDENTS: IncidentData[] = [
  { id: 'INC-0001', locationName: 'NH-10 Km 42', district: 'East Sikkim', lat: 27.34, lng: 88.61, type: 'LANDSLIDE', severity: 'CRITICAL', riskScore: 88, status: 'VERIFIED', description: 'Major debris flow blocking both lanes of NH-10 near Birik Dara.', reportedAt: '2 hours ago' },
  { id: 'INC-0002', locationName: 'Noney Rail Section', district: 'Noney', lat: 25.02, lng: 93.49, type: 'SLOPE_MOVEMENT', severity: 'HIGH', riskScore: 72, status: 'DISPATCHED', description: 'Active slope movement detected near railway embankment.', reportedAt: '4 hours ago' },
  { id: 'INC-0003', locationName: 'Sonapur Village', district: 'Ri-Bhoi', lat: 25.66, lng: 91.99, type: 'CRACK', severity: 'MEDIUM', riskScore: 55, status: 'VERIFYING', description: 'New cracks observed along hillside near Sonapur village.', reportedAt: '6 hours ago' },
  { id: 'INC-0004', locationName: 'Aizawl Ring Road', district: 'Aizawl', lat: 23.73, lng: 92.72, type: 'ROAD_BLOCKAGE', severity: 'HIGH', riskScore: 60, status: 'VERIFIED', description: 'Partial road blockage due to fallen rocks and soil.', reportedAt: '8 hours ago' },
];

interface SentinelContextType {
  currentTab: AppNavTab;
  setCurrentTab: (tab: AppNavTab) => void;
  locations: LocationData[];
  sensors: SensorData[];
  roads: RoadData[];
  villages: VillageData[];
  incidents: IncidentData[];
  alerts: AlertData[];
  weather: WeatherData;
  priorities: ResponsePriority[];
  
  selectedLocation: LocationData | null;
  setSelectedLocation: (loc: LocationData | null) => void;
  highestRiskLocation: LocationData | null;
  
  criticalLocationCount: number;
  highLocationCount: number;
  activeAlertCount: number;
  blockedRoadCount: number;

  // Language & Offline
  currentLanguage: SupportedLanguage;
  setCurrentLanguage: (lang: SupportedLanguage) => void;
  isOffline: boolean;
  toggleOfflineMode: () => void;
  pendingSyncCount: number;
  syncOfflineReports: () => Promise<void>;
  isSyncing: boolean;

  // Simulation
  simulationStage: 0 | 1 | 2 | 3;
  isSimulating: boolean;
  runRainfallSimulation: () => Promise<void>;
  resetSimulation: () => Promise<void>;

  // Sensor update
  simulateSensorUpdate: () => Promise<void>;
  isUpdatingSensors: boolean;

  // Reporting Modal & Submission
  isReportModalOpen: boolean;
  openReportModal: () => void;
  closeReportModal: () => void;
  submitIncidentReport: (report: Partial<IncidentData>) => Promise<IncidentData>;
  updateIncidentStatus: (id: string, status: IncidentData['status']) => Promise<void>;
  updateAlertStatus: (id: string, status: AlertData['status']) => Promise<void>;
}

const SentinelContext = createContext<SentinelContextType | null>(null);

export const SentinelProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentTab, setCurrentTab] = useState<AppNavTab>('overview');
  const [locations, setLocations] = useState<LocationData[]>(FALLBACK_LOCATIONS);
  const [sensors, setSensors] = useState<SensorData[]>(FALLBACK_SENSORS);
  const [roads, setRoads] = useState<RoadData[]>(FALLBACK_ROADS);
  const [villages, setVillages] = useState<VillageData[]>(FALLBACK_VILLAGES);
  const [incidents, setIncidents] = useState<IncidentData[]>(FALLBACK_INCIDENTS);
  const [alerts, setAlerts] = useState<AlertData[]>(FALLBACK_ALERTS);
  const [weather, setWeather] = useState<WeatherData>(FALLBACK_WEATHER);
  const [selectedLocation, setSelectedLocation] = useState<LocationData | null>(FALLBACK_LOCATIONS[0]);

  // Language & Offline
  const [currentLanguage, setCurrentLanguage] = useState<SupportedLanguage>('en');
  const [isOffline, setIsOffline] = useState<boolean>(() => offlineStorage.isForcedOffline());
  const [pendingSyncCount, setPendingSyncCount] = useState<number>(() => offlineStorage.getPendingIncidents().length);
  const [isSyncing, setIsSyncing] = useState(false);

  // Simulation
  const [simulationStage, setSimulationStage] = useState<0 | 1 | 2 | 3>(0);
  const [isSimulating, setIsSimulating] = useState(false);
  const [isUpdatingSensors, setIsUpdatingSensors] = useState(false);

  // Incident Modal
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  // Initial Data Fetch from Backend
  const refreshData = useCallback(async () => {
    if (isOffline) return;
    try {
      const [locsRes, sensRes, rdsRes, vilsRes, incsRes, altsRes, wthRes] = await Promise.allSettled([
        api.getLocations(),
        api.getSensors(),
        api.getRoads(),
        api.getVillages(),
        api.getIncidents(),
        api.getAlerts(),
        api.getWeather(),
      ]);

      if (locsRes.status === 'fulfilled' && locsRes.value) setLocations(locsRes.value);
      if (sensRes.status === 'fulfilled' && sensRes.value) setSensors(sensRes.value);
      if (rdsRes.status === 'fulfilled' && rdsRes.value) setRoads(rdsRes.value);
      if (vilsRes.status === 'fulfilled' && vilsRes.value) setVillages(vilsRes.value);
      if (incsRes.status === 'fulfilled' && incsRes.value) setIncidents(incsRes.value);
      if (altsRes.status === 'fulfilled' && altsRes.value) setAlerts(altsRes.value);
      if (wthRes.status === 'fulfilled' && wthRes.value) setWeather(wthRes.value);
    } catch (err) {
      console.warn('Backend unavailable, using local state dataset', err);
    }
  }, [isOffline]);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  // Derived counts
  const highestRiskLocation = useMemo(() => {
    return [...locations].sort((a, b) => b.riskScore - a.riskScore)[0] || null;
  }, [locations]);

  const criticalLocationCount = useMemo(() => {
    return locations.filter(l => l.riskLevel === 'CRITICAL').length;
  }, [locations]);

  const highLocationCount = useMemo(() => {
    return locations.filter(l => l.riskLevel === 'HIGH').length;
  }, [locations]);

  const activeAlertCount = useMemo(() => {
    return alerts.filter(a => a.status === 'ACTIVE').length;
  }, [alerts]);

  const blockedRoadCount = useMemo(() => {
    return roads.filter(r => r.status === 'BLOCKED').length;
  }, [roads]);

  // Dynamic Emergency Response Priorities (auto-sorted by Risk * 0.4 + Road * 0.3 + Population * 0.3)
  const priorities: ResponsePriority[] = useMemo(() => {
    const list = villages.map(v => {
      const road = roads.find(r => r.code === v.connectedRoad);
      const roadStatus = road?.status || v.roadStatus;
      const roadScore = roadStatus === 'BLOCKED' ? 100 : roadStatus === 'PARTIALLY_BLOCKED' ? 60 : 20;
      const popScore = Math.min(100, (v.population / 3200) * 100);
      const priorityScore = v.riskScore * 0.4 + roadScore * 0.3 + popScore * 0.3;

      return {
        id: `PRIO-${v.id}`,
        rank: 1,
        villageName: v.name,
        district: v.district,
        riskScore: v.riskScore,
        populationAffected: v.population,
        roadStatus,
        priorityScore,
        recommendedAction: v.riskScore >= 70
          ? 'Evacuation preparation + field response'
          : v.riskScore >= 50
          ? 'Field inspection and standby evacuation'
          : 'Monitor and maintain communication',
      };
    });

    return list
      .sort((a, b) => b.priorityScore - a.priorityScore)
      .slice(0, 5)
      .map((item, idx) => ({ ...item, rank: idx + 1 }));
  }, [villages, roads]);

  // Toggle Offline Mode
  const toggleOfflineMode = () => {
    const nextState = !isOffline;
    setIsOffline(nextState);
    offlineStorage.setForcedOffline(nextState);
    if (!nextState) {
      refreshData();
    }
  };

  // Sync Offline Reports
  const syncOfflineReports = async () => {
    if (isOffline) return;
    setIsSyncing(true);
    try {
      const pending = offlineStorage.getPendingIncidents();
      for (const item of pending) {
        try {
          await api.createIncident(item);
          offlineStorage.removePendingIncident(item.id);
        } catch (err) {
          console.error(`Failed to sync incident ${item.id}`, err);
        }
      }
      setPendingSyncCount(offlineStorage.getPendingIncidents().length);
      await refreshData();
    } finally {
      setIsSyncing(false);
    }
  };

  // Run Rainfall Simulation Demo (Stages 0 -> 1 -> 2 -> 3)
  const runRainfallSimulation = async () => {
    if (isSimulating) return;
    setIsSimulating(true);

    const stages: (0 | 1 | 2 | 3)[] = [1, 2, 3];
    for (const stage of stages) {
      setSimulationStage(stage);

      // Local state progression
      setLocations(prev => prev.map(loc => {
        if (loc.id === 'LOC-01') {
          if (stage === 1) return { ...loc, rainfall24h: 80, soilMoisture: 58, riskScore: 42, riskLevel: 'MODERATE' };
          if (stage === 2) return { ...loc, rainfall24h: 120, soilMoisture: 72, riskScore: 58, riskLevel: 'HIGH' };
          if (stage === 3) return { ...loc, rainfall24h: 180, soilMoisture: 82, riskScore: 87, riskLevel: 'CRITICAL' };
        }
        return loc;
      }));

      setSensors(prev => prev.map(s => {
        if (s.id === 'S-01') {
          if (stage === 1) return { ...s, soilMoisture: 58, tiltAngle: 1.6, status: 'WARNING' };
          if (stage === 2) return { ...s, soilMoisture: 72, tiltAngle: 2.8, status: 'WARNING' };
          if (stage === 3) return { ...s, soilMoisture: 82, tiltAngle: 4.2, status: 'CRITICAL' };
        }
        return s;
      }));

      setRoads(prev => prev.map(r => {
        if (r.code === 'NH-10') {
          if (stage === 1) return { ...r, status: 'OPEN', riskLevel: 'MODERATE' };
          if (stage === 2) return { ...r, status: 'PARTIALLY_BLOCKED', riskLevel: 'HIGH' };
          if (stage === 3) return { ...r, status: 'BLOCKED', riskLevel: 'CRITICAL' };
        }
        return r;
      }));

      setWeather(prev => ({
        ...prev,
        rainfall: stage === 1 ? 80 : stage === 2 ? 120 : 180,
        humidity: stage === 3 ? 94 : 88,
      }));

      // Stage 3 critical warning alert
      if (stage === 3) {
        setAlerts(prev => {
          const hasCrit = prev.some(a => a.id === 'ALT-SIM');
          if (hasCrit) return prev;
          const critAlert: AlertData = {
            id: 'ALT-SIM',
            title: 'CRITICAL LANDSLIDE WARNING',
            location: 'NH-10, Birik Dara, East Sikkim',
            riskScore: 87,
            severity: 'CRITICAL',
            forecastWindow: 'Next 6 hours',
            recommendations: [
              'Inspect slope stability immediately and block NH-10',
              'Evacuate nearby settlements to Singtam relief shelter',
              'Dispatch NDRF 1st Battalion response units',
            ],
            status: 'ACTIVE',
            timestamp: new Date().toISOString(),
            translations: {
              en: { title: 'CRITICAL LANDSLIDE WARNING', message: 'Extreme rainfall (180mm/24h) with saturated soil (82%) on steep terrain (38°). Landslide imminent at NH-10 Birik Dara. Evacuate immediately.' },
              hi: { title: 'गंभीर भूस्खलन चेतावनी', message: 'अत्यधिक वर्षा (180mm/24h) संतृप्त मिट्टी (82%) खड़ी भूमि (38°) पर। NH-10 बीरिक दारा पर भूस्खलन आसन्न। तुरंत निकासी करें।' },
              as: { title: 'গুৰুতৰ ভূমিস্খলন সতৰ্কবাণী', message: 'অত্যাধিক বৰষুণ (180mm/24h) সংপৃক্ত মাটি (82%) থিয় ভূখণ্ড (38°)। NH-10 বিৰিক দাৰাত ভূমিস্খলন আসন্ন। তৎক্ষণাৎ স্থানান্তৰ কৰক।' },
            },
          };
          return [critAlert, ...prev];
        });
      }

      // Sync with backend if connected
      if (!isOffline) {
        api.runSimulationStage(stage).catch(() => {});
      }

      // Wait 1.8s per stage for visible hackathon demo pacing
      await new Promise(r => setTimeout(r, 1800));
    }

    setIsSimulating(false);
  };

  // Reset Simulation
  const resetSimulation = async () => {
    setIsSimulating(false);
    setSimulationStage(0);
    setLocations(FALLBACK_LOCATIONS);
    setSensors(FALLBACK_SENSORS);
    setRoads(FALLBACK_ROADS);
    setVillages(FALLBACK_VILLAGES);
    setWeather(FALLBACK_WEATHER);
    setAlerts(FALLBACK_ALERTS);

    if (!isOffline) {
      try {
        await api.resetSimulation();
      } catch {}
    }
  };

  // Simulate Sensor Telemetry Update
  const simulateSensorUpdate = async () => {
    setIsUpdatingSensors(true);
    try {
      if (!isOffline) {
        const updated = await api.simulateSensorUpdate();
        if (updated) setSensors(updated);
      } else {
        setSensors(prev => prev.map(s => {
          const delta = Math.floor(Math.random() * 5) - 2;
          const newMoisture = Math.min(100, Math.max(10, s.soilMoisture + delta));
          return { ...s, soilMoisture: newMoisture, lastUpdate: 'Just now' };
        }));
      }
    } catch {
      setSensors(prev => prev.map(s => ({ ...s, lastUpdate: 'Just now' })));
    } finally {
      setIsUpdatingSensors(false);
    }
  };

  // Incident Submission
  const submitIncidentReport = async (report: Partial<IncidentData>): Promise<IncidentData> => {
    const newInc: IncidentData = {
      id: `INC-${String(incidents.length + 1).padStart(4, '0')}`,
      locationName: report.locationName || 'Unknown Location',
      district: report.district || 'East Sikkim',
      lat: report.lat || 27.3389,
      lng: report.lng || 88.6065,
      type: report.type || 'LANDSLIDE',
      severity: report.severity || 'HIGH',
      riskScore: report.riskScore || 75,
      status: 'NEW',
      description: report.description || '',
      reportedAt: 'Just now',
      imageUrl: report.imageUrl,
      aiAnalysis: report.aiAnalysis,
      isOfflinePending: isOffline,
    };

    if (isOffline) {
      offlineStorage.savePendingIncident(newInc);
      setPendingSyncCount(offlineStorage.getPendingIncidents().length);
      setIncidents(prev => [newInc, ...prev]);
      return newInc;
    }

    try {
      const created = await api.createIncident(newInc);
      const actual = created || newInc;
      setIncidents(prev => [actual, ...prev]);
      return actual;
    } catch (err) {
      // If network fails unexpectedly, save locally
      offlineStorage.savePendingIncident(newInc);
      setPendingSyncCount(offlineStorage.getPendingIncidents().length);
      setIncidents(prev => [newInc, ...prev]);
      return newInc;
    }
  };

  // Update Incident Status
  const updateIncidentStatus = async (id: string, status: IncidentData['status']) => {
    setIncidents(prev => prev.map(i => i.id === id ? { ...i, status } : i));
    if (!isOffline) {
      try {
        await api.updateIncident(id, { status });
      } catch {}
    }
  };

  // Update Alert Status
  const updateAlertStatus = async (id: string, status: AlertData['status']) => {
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, status } : a));
    if (!isOffline) {
      try {
        await api.updateAlert(id, { status });
      } catch {}
    }
  };

  return (
    <SentinelContext.Provider
      value={{
        currentTab,
        setCurrentTab,
        locations,
        sensors,
        roads,
        villages,
        incidents,
        alerts,
        weather,
        priorities,
        selectedLocation,
        setSelectedLocation,
        highestRiskLocation,
        criticalLocationCount,
        highLocationCount,
        activeAlertCount,
        blockedRoadCount,
        currentLanguage,
        setCurrentLanguage,
        isOffline,
        toggleOfflineMode,
        pendingSyncCount,
        syncOfflineReports,
        isSyncing,
        simulationStage,
        isSimulating,
        runRainfallSimulation,
        resetSimulation,
        simulateSensorUpdate,
        isUpdatingSensors,
        isReportModalOpen,
        openReportModal: () => setIsReportModalOpen(true),
        closeReportModal: () => setIsReportModalOpen(false),
        submitIncidentReport,
        updateIncidentStatus,
        updateAlertStatus,
      }}
    >
      {children}
    </SentinelContext.Provider>
  );
};

export const useSentinel = () => {
  const context = useContext(SentinelContext);
  if (!context) throw new Error('useSentinel must be used within SentinelProvider');
  return context;
};
