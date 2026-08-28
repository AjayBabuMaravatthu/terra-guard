import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import confetti from 'canvas-confetti';
import {
  LocationData,
  SensorData,
  IncidentData,
  RoadData,
  VillageData,
  EmergencyInfrastructure,
  AlertData,
  EmergencyPriority,
  WeatherData,
  IncidentTimelineEvent,
  SupportedLanguage,
  IncidentStatus,
  NotificationItem,
  AIImageAnalysis,
  RiskLevel,
  AdminSettings,
  MapLayersState,
  GlobalRegion,
  UnitSystem,
  CasualtyData,
  ShelterDispatchLog,
  TriageCategory,
  UserProfile,
  AuthModalMode
} from '../types';
import {
  INITIAL_LOCATIONS,
  INITIAL_SENSORS,
  INITIAL_ROADS,
  INITIAL_VILLAGES,
  INITIAL_INFRASTRUCTURE,
  INITIAL_INCIDENTS,
  INITIAL_ALERTS,
  INITIAL_WEATHER,
  INITIAL_TIMELINE
} from '../data/mockData';
import { DEFAULT_USER } from '../data/countryPhoneCodes';
import { calculateRiskPrediction, PredictionInputParams, PredictionResult } from '../utils/aiPredictionEngine';
import { getTranslation } from '../utils/translations';

export type AppView = 
  | 'landing' 
  | 'overview' 
  | 'map' 
  | 'prediction' 
  | 'sensors' 
  | 'incidents' 
  | 'emergency' 
  | 'roads' 
  | 'alerts' 
  | 'simulator' 
  | 'reports' 
  | 'settings';

interface SentinelContextType {
  currentView: AppView;
  setCurrentView: (view: AppView) => void;
  locations: LocationData[];
  sensors: SensorData[];
  roads: RoadData[];
  villages: VillageData[];
  infrastructure: EmergencyInfrastructure[];
  incidents: IncidentData[];
  alerts: AlertData[];
  priorities: EmergencyPriority[];
  weather: WeatherData;
  timeline: IncidentTimelineEvent[];
  
  // Selected inspection objects
  selectedGlobalRegion: GlobalRegion;
  setSelectedGlobalRegion: (region: GlobalRegion) => void;
  unitSystem: UnitSystem;
  setUnitSystem: (units: UnitSystem) => void;
  selectedLocation: LocationData | null;
  setSelectedLocation: (loc: LocationData | null) => void;
  selectedIncident: IncidentData | null;
  setSelectedIncident: (inc: IncidentData | null) => void;
  selectedSensor: SensorData | null;
  setSelectedSensor: (sensor: SensorData | null) => void;
  selectedRoad: RoadData | null;
  setSelectedRoad: (road: RoadData | null) => void;
  
  // Map layers
  mapLayers: MapLayersState;
  toggleMapLayer: (layer: keyof MapLayersState) => void;
  showAlternativeRoute: boolean;
  setShowAlternativeRoute: (val: boolean) => void;
  
  // Disaster Simulation
  simulationStage: 1 | 2 | 3 | 4;
  isSimulating: boolean;
  runDisasterSimulation: () => void;
  resetSimulation: () => void;
  setSimulationStageManual: (stage: 1 | 2 | 3 | 4) => void;
  
  // Live Updates
  simulateLiveSensorUpdate: () => void;
  triggerSirenSound: () => void;
  
  // Citizen Reporting & Incident Management
  addCitizenReport: (report: Partial<IncidentData>) => void;
  verifyIncident: (id: string, officerName?: string) => void;
  escalateIncident: (id: string) => void;
  resolveIncident: (id: string) => void;
  
  // Casualty & Shelter Dispatch Features
  shelterDispatches: ShelterDispatchLog[];
  isCasualtyModalOpen: boolean;
  casualtyModalIncident: IncidentData | null;
  openCasualtyModal: (incident: IncidentData) => void;
  closeCasualtyModal: () => void;
  notifyNearbyShelters: (
    incidentId: string,
    casualtyData: CasualtyData,
    targetShelterIds: string[],
    urgency?: 'IMMEDIATE_TRAUMA' | 'STANDBY_MASS_CASUALTY' | 'MORTUARY_PROTOCOL' | 'ROUTINE_FIRST_AID',
    operatorNotes?: string
  ) => void;
  updateIncidentCasualties: (incidentId: string, casualtyData: CasualtyData) => void;
  getNearbyShelters: (lat: number, lng: number, maxDistanceKm?: number) => Array<EmergencyInfrastructure & { distanceKm: number }>;
  
  // Emergency actions
  acknowledgeAlert: (id: string) => void;
  escalateAlert: (id: string) => void;
  dispatchEmergencyResponse: (priorityId: string) => void;
  
  // Multilingual
  currentLanguage: SupportedLanguage;
  setCurrentLanguage: (lang: SupportedLanguage) => void;
  t: (key: string, defaultVal?: string) => string;
  
  // Offline Mode
  isOfflineMode: boolean;
  toggleOfflineMode: () => void;
  pendingOfflineReports: number;
  storedOfflineAlerts: number;
  syncOfflineData: () => void;
  lastSyncTime: string;
  
  // Notifications & Modals
  notifications: NotificationItem[];
  dismissNotification: (id: string) => void;
  triggerNotification: (notif: Omit<NotificationItem, 'id' | 'timestamp'>) => void;
  isAiAssistantOpen: boolean;
  setIsAiAssistantOpen: (open: boolean) => void;
  isVoiceAssistantOpen: boolean;
  setIsVoiceAssistantOpen: (open: boolean) => void;
  toggleVoiceAssistant: () => void;
  isCitizenModalOpen: boolean;
  setIsCitizenModalOpen: (open: boolean) => void;
  
  // User Authentication & Profile
  currentUser: UserProfile | null;
  isAuthModalOpen: boolean;
  authModalMode: AuthModalMode;
  openAuthModal: (mode?: AuthModalMode) => void;
  closeAuthModal: () => void;
  loginUser: (user: UserProfile) => void;
  logoutUser: () => void;
  
  // Guided Demo Tour
  isGuidedDemoActive: boolean;
  isGuidedDemoOpen: boolean;
  guidedDemoStep: number;
  startGuidedDemo: () => void;
  nextDemoStep: () => void;
  prevDemoStep: () => void;
  stopGuidedDemo: () => void;
  
  // Settings
  adminSettings: AdminSettings;
  updateAdminSettings: (settings: Partial<AdminSettings>) => void;
  
  // Computed KPIs
  criticalZonesCount: number;
  highRiskZonesCount: number;
  activeAlertsCount: number;
  blockedRoadsCount: number;
  atRiskVillagesCount: number;
  activeSensorsCount: number;
}

const SentinelContext = createContext<SentinelContextType | undefined>(undefined);

export const SentinelProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentView, setCurrentView] = useState<AppView>('landing');
  const [locations, setLocations] = useState<LocationData[]>(INITIAL_LOCATIONS);
  const [sensors, setSensors] = useState<SensorData[]>(INITIAL_SENSORS);
  const [roads, setRoads] = useState<RoadData[]>(INITIAL_ROADS);
  const [villages, setVillages] = useState<VillageData[]>(INITIAL_VILLAGES);
  const [infrastructure] = useState<EmergencyInfrastructure[]>(INITIAL_INFRASTRUCTURE);
  const [incidents, setIncidents] = useState<IncidentData[]>(INITIAL_INCIDENTS);
  const [alerts, setAlerts] = useState<AlertData[]>(INITIAL_ALERTS);
  const [weather, setWeather] = useState<WeatherData>(INITIAL_WEATHER);
  const [timeline, setTimeline] = useState<IncidentTimelineEvent[]>(INITIAL_TIMELINE);
  
  const [selectedGlobalRegion, setSelectedGlobalRegion] = useState<GlobalRegion>('ALL');
  const [unitSystem, setUnitSystem] = useState<UnitSystem>('METRIC');
  const [selectedLocation, setSelectedLocation] = useState<LocationData | null>(INITIAL_LOCATIONS[0]);
  const [selectedIncident, setSelectedIncident] = useState<IncidentData | null>(null);
  const [selectedSensor, setSelectedSensor] = useState<SensorData | null>(null);
  const [selectedRoad, setSelectedRoad] = useState<RoadData | null>(null);
  
  const [mapLayers, setMapLayers] = useState<MapLayersState>({
    heatmap: true,
    rescueZonesHeatmap: true,
    denseSensorHeatmap: true,
    roads: true,
    sensors: true,
    incidents: true,
    villages: true,
    infrastructure: true
  });
  
  const [showAlternativeRoute, setShowAlternativeRoute] = useState<boolean>(false);
  const [simulationStage, setSimulationStage] = useState<1 | 2 | 3 | 4>(1);
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  
  const [currentLanguage, setCurrentLanguageState] = useState<SupportedLanguage>(() => {
    try {
      const saved = localStorage.getItem('terra_guard_lang') as SupportedLanguage;
      if (saved) return saved;
    } catch {
      // ignore
    }
    return 'en';
  });

  const setCurrentLanguage = useCallback((lang: SupportedLanguage) => {
    setCurrentLanguageState(lang);
    try {
      localStorage.setItem('terra_guard_lang', lang);
    } catch {
      // ignore
    }
  }, []);

  const t = useCallback((key: string, defaultVal?: string) => {
    return getTranslation(key, currentLanguage, defaultVal);
  }, [currentLanguage]);
  
  const [isOfflineMode, setIsOfflineMode] = useState<boolean>(false);
  const [pendingOfflineReports, setPendingOfflineReports] = useState<number>(3);
  const [storedOfflineAlerts, setStoredOfflineAlerts] = useState<number>(5);
  const [lastSyncTime, setLastSyncTime] = useState<string>('10:42 PM');
  
  const [notifications, setNotifications] = useState<NotificationItem[]>([
    {
      id: 'NOTIF-1',
      recipient: 'DISTRICT_AUTHORITY',
      recipientLabel: 'District Authority',
      title: 'Landslide Warning Protocol Active',
      message: 'East Sikkim DEOC: High radar reflectivity tracked along NH-10 corridor.',
      timestamp: '2 mins ago',
      channel: 'APP_PUSH',
      severity: 'HIGH'
    }
  ]);
  
  const [isAiAssistantOpen, setIsAiAssistantOpen] = useState<boolean>(false);
  const [isVoiceAssistantOpen, setIsVoiceAssistantOpen] = useState<boolean>(false);
  const [isCitizenModalOpen, setIsCitizenModalOpen] = useState<boolean>(false);
  
  // User Authentication & Profile
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    try {
      const saved = localStorage.getItem('terra_guard_user');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return DEFAULT_USER;
  });
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [authModalMode, setAuthModalMode] = useState<AuthModalMode>('LOGIN');

  const openAuthModal = (mode: AuthModalMode = 'LOGIN') => {
    setAuthModalMode(mode);
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
  };

  const loginUser = (user: UserProfile) => {
    setCurrentUser(user);
    try {
      localStorage.setItem('terra_guard_user', JSON.stringify(user));
    } catch {
      // ignore
    }
    setIsAuthModalOpen(false);
  };

  const logoutUser = () => {
    setCurrentUser(null);
    try {
      localStorage.removeItem('terra_guard_user');
    } catch {
      // ignore
    }
  };

  const toggleVoiceAssistant = () => {
    setIsVoiceAssistantOpen(prev => !prev);
  };
  
  // Casualty and Shelter Dispatch
  const [shelterDispatches, setShelterDispatches] = useState<ShelterDispatchLog[]>(() => {
    return INITIAL_INCIDENTS.flatMap(inc => inc.dispatches || []);
  });
  const [isCasualtyModalOpen, setIsCasualtyModalOpen] = useState<boolean>(false);
  const [casualtyModalIncident, setCasualtyModalIncident] = useState<IncidentData | null>(null);

  const openCasualtyModal = (incident: IncidentData) => {
    setCasualtyModalIncident(incident);
    setIsCasualtyModalOpen(true);
  };

  const closeCasualtyModal = () => {
    setIsCasualtyModalOpen(false);
    setCasualtyModalIncident(null);
  };

  // Haversine distance calculator in km
  const calculateDistanceKm = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371; // km
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(R * c * 10) / 10;
  };

  const getNearbyShelters = useCallback((lat: number, lng: number) => {
    return infrastructure
      .map(infra => ({
        ...infra,
        distanceKm: calculateDistanceKm(lat, lng, infra.lat, infra.lng)
      }))
      .sort((a, b) => (a.distanceKm || 0) - (b.distanceKm || 0));
  }, [infrastructure]);

  const updateIncidentCasualties = (incidentId: string, casualtyData: CasualtyData) => {
    setIncidents(prev => prev.map(inc => {
      if (inc.id === incidentId) {
        return {
          ...inc,
          casualties: casualtyData
        };
      }
      return inc;
    }));
  };

  const notifyNearbyShelters = (
    incidentId: string,
    casualtyData: CasualtyData,
    targetShelterIds: string[],
    urgency: 'IMMEDIATE_TRAUMA' | 'STANDBY_MASS_CASUALTY' | 'MORTUARY_PROTOCOL' | 'ROUTINE_FIRST_AID' = 'IMMEDIATE_TRAUMA',
    operatorNotes?: string
  ) => {
    const targetIncident = incidents.find(i => i.id === incidentId);
    const incidentLocation = targetIncident ? targetIncident.locationName : 'Disaster Coordinate';
    const incLat = targetIncident?.lat || 27.3389;
    const incLng = targetIncident?.lng || 88.6065;

    const newDispatches: ShelterDispatchLog[] = targetShelterIds.map(shelterId => {
      const shelterObj = infrastructure.find(inf => inf.id === shelterId);
      const shelterName = shelterObj ? shelterObj.name : 'Regional Shelter Hub';
      const distance = shelterObj ? calculateDistanceKm(incLat, incLng, shelterObj.lat, shelterObj.lng) : 5.0;

      return {
        id: `DISP-${Date.now().toString().slice(-4)}-${Math.floor(Math.random() * 900 + 100)}`,
        incidentId,
        incidentLocation,
        shelterId,
        shelterName,
        shelterType: (shelterObj?.type as 'SHELTER' | 'HOSPITAL' | 'CIVIL_PROTECTION' | 'NDRF_BASE') || 'SHELTER',
        distanceKm: distance,
        casualtyInfo: casualtyData,
        urgency,
        status: 'TRANSMITTED',
        dispatchedAt: 'Just now',
        channels: ['CAP v1.2 XML', 'SMS Emergency Net', 'Digital VHF Radio', 'Civil Defense Priority Hotwire'],
        actionRequired: `${urgency.replace(/_/g, ' ')}: Prepare facilities for ${casualtyData.injuredCount} injured, ${casualtyData.deceasedCount} deceased, ${casualtyData.trappedOrMissingCount || 0} trapped/missing.`,
        operatorNotes
      };
    });

    setShelterDispatches(prev => [...newDispatches, ...prev]);

    // Update incident casualties and dispatch list
    setIncidents(prev => prev.map(inc => {
      if (inc.id === incidentId) {
        return {
          ...inc,
          casualties: {
            ...casualtyData,
            shelterAlertSent: true
          },
          dispatches: [...newDispatches, ...(inc.dispatches || [])]
        };
      }
      return inc;
    }));

    // Trigger siren sound if casualties are severe
    if (casualtyData.injuredCount > 0 || casualtyData.deceasedCount > 0) {
      triggerSirenSound();
    }

    triggerNotification({
      recipient: 'DISTRICT_AUTHORITY',
      recipientLabel: 'Shelter & Hospital Network',
      title: 'Casualty Information Dispatched to Shelters',
      message: `Emergency info transmitted to ${targetShelterIds.length} nearby shelter(s) for ${casualtyData.injuredCount} injured, ${casualtyData.deceasedCount} deceased.`,
      channel: 'SMS',
      severity: casualtyData.deceasedCount > 0 || casualtyData.injuredCount >= 3 ? 'CRITICAL' : 'HIGH'
    });
  };
  const [isGuidedDemoActive, setIsGuidedDemoActive] = useState<boolean>(false);
  const [guidedDemoStep, setGuidedDemoStep] = useState<number>(1);
  
  const [adminSettings, setAdminSettings] = useState<AdminSettings>({
    criticalThreshold: 70,
    highThreshold: 50,
    moderateThreshold: 30,
    autoSimSpeedMs: 2500,
    simulationSpeedMs: 2500,
    smsBroadcastEnabled: true,
    sirenAudioEnabled: true,
    autoVoiceAlerts: true,
    insarSensitivity: 80
  });

  // Toggle map layer helper
  const toggleMapLayer = (layer: keyof MapLayersState) => {
    setMapLayers(prev => ({ ...prev, [layer]: !prev[layer] }));
  };

  // Toggle offline mode helper
  const toggleOfflineMode = () => {
    setIsOfflineMode(prev => !prev);
  };

  // Sync offline data
  const syncOfflineData = () => {
    setPendingOfflineReports(0);
    setStoredOfflineAlerts(0);
    const now = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    setLastSyncTime(now);
    triggerNotification({
      recipient: 'FIELD_OFFICER',
      recipientLabel: 'Field Officer',
      title: 'Offline Telemetry Synchronized',
      message: 'All cached citizen field logs and alerts have been pushed to the central server.',
      channel: 'APP_PUSH',
      severity: 'LOW'
    });
  };

  // Web Audio API siren sound generator
  const triggerSirenSound = useCallback(() => {
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      gain.gain.setValueAtTime(0.08, ctx.currentTime);

      // Pitch sweep up and down
      const now = ctx.currentTime;
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.linearRampToValueAtTime(880, now + 0.5);
      osc.frequency.linearRampToValueAtTime(440, now + 1.0);
      osc.frequency.linearRampToValueAtTime(880, now + 1.5);
      osc.frequency.linearRampToValueAtTime(440, now + 2.0);

      gain.gain.linearRampToValueAtTime(0.001, now + 2.2);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(now + 2.2);
    } catch {
      // Audio context might be restricted before user gesture
    }
  }, []);

  // Notifications management
  const dismissNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const triggerNotification = (notif: Omit<NotificationItem, 'id' | 'timestamp'>) => {
    const newItem: NotificationItem = {
      ...notif,
      id: `NOTIF-${Date.now()}`,
      timestamp: 'Just now'
    };
    setNotifications(prev => [newItem, ...prev.slice(0, 7)]);
  };

  // Add Citizen Report
  const addCitizenReport = (report: Partial<IncidentData>) => {
    const incLat = report.lat || 27.3389;
    const incLng = report.lng || 88.6065;
    const incidentId = `INC-${String(incidents.length + 1).padStart(3, '0')}`;

    const newInc: IncidentData = {
      id: incidentId,
      locationName: report.locationName || 'Unspecified Location',
      district: report.district || 'Alpine-Himalayan Zone',
      state: report.state || 'Active Corridor',
      country: report.country || 'International',
      flag: report.flag || '🌐',
      globalRegion: (report.globalRegion || selectedGlobalRegion) as GlobalRegion,
      lat: incLat,
      lng: incLng,
      type: report.type || 'LANDSLIDE',
      severity: report.severity || 'HIGH',
      riskScore: 78,
      reportedAt: 'Just now',
      source: report.source || 'CITIZEN',
      status: 'UNVERIFIED',
      description: report.description || 'Citizen reported slope movement.',
      imageUrl: report.imageUrl,
      casualties: report.casualties
    };

    if (isOfflineMode) {
      setPendingOfflineReports(prev => prev + 1);
    } else {
      setIncidents(prev => [newInc, ...prev]);

      // If casualties reported with shelter notification request, auto-dispatch to nearest 2 shelters
      if (report.casualties && (report.casualties.injuredCount > 0 || report.casualties.deceasedCount > 0 || report.casualties.shelterAlertSent)) {
        const nearby = getNearbyShelters(incLat, incLng).slice(0, 2);
        if (nearby.length > 0) {
          notifyNearbyShelters(
            incidentId,
            report.casualties,
            nearby.map(s => s.id),
            report.casualties.deceasedCount > 0 ? 'MORTUARY_PROTOCOL' : 'IMMEDIATE_TRAUMA',
            'Auto-dispatched via Citizen Emergency Field Report'
          );
        }
      }
    }

    triggerNotification({
      recipient: 'DISTRICT_AUTHORITY',
      recipientLabel: 'District Authority',
      title: 'New Incident Submitted',
      message: `${newInc.locationName}: ${newInc.type} (${newInc.severity}) reported.${report.casualties && (report.casualties.injuredCount > 0 || report.casualties.deceasedCount > 0) ? ` [🚨 ${report.casualties.injuredCount} Injured, ${report.casualties.deceasedCount} Deceased]` : ''}`,
      channel: 'SMS',
      severity: (report.casualties?.deceasedCount || 0) > 0 ? 'CRITICAL' : newInc.severity
    });
  };

  const verifyIncident = (id: string, officerName = 'SDMA Command Officer') => {
    setIncidents(prev => prev.map(inc => inc.id === id ? { ...inc, status: 'VERIFIED', verifiedBy: officerName } : inc));
    triggerNotification({
      recipient: 'FIELD_OFFICER',
      recipientLabel: 'Field Officer',
      title: 'Incident Verified',
      message: `Incident ${id} verified by ${officerName}. Teams placed on priority standby.`,
      channel: 'APP_PUSH',
      severity: 'MEDIUM'
    });
  };

  const escalateIncident = (id: string) => {
    setIncidents(prev => prev.map(inc => inc.id === id ? { ...inc, severity: 'CRITICAL', status: 'IN_PROGRESS' } : inc));
    triggerNotification({
      recipient: 'DISTRICT_AUTHORITY',
      recipientLabel: 'NDRF Battalion',
      title: 'Incident Escalated to NDRF',
      message: `Incident ${id} marked CRITICAL. Emergency rescue deployment requested.`,
      channel: 'VHF_RADIO',
      severity: 'CRITICAL'
    });
  };

  const resolveIncident = (id: string) => {
    setIncidents(prev => prev.map(inc => inc.id === id ? { ...inc, status: 'RESOLVED' } : inc));
  };

  const acknowledgeAlert = (id: string) => {
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, acknowledged: true, status: 'ACKNOWLEDGED' } : a));
  };

  const escalateAlert = (id: string) => {
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, severity: 'CRITICAL', status: 'ESCALATED' } : a));
  };

  const dispatchEmergencyResponse = (priorityId: string) => {
    triggerNotification({
      recipient: 'DISTRICT_AUTHORITY',
      recipientLabel: 'NDRF Battalion',
      title: 'NDRF Task Force Dispatched',
      message: `Emergency convoy dispatched to Priority zone ${priorityId}.`,
      channel: 'VHF_RADIO',
      severity: 'HIGH'
    });
  };

  // Simulate Live Sensor Update
  const simulateLiveSensorUpdate = () => {
    setSensors(prevSensors => prevSensors.map(sensor => {
      const deltaMoisture = Math.floor(Math.random() * 5) - 2;
      const newMoisture = Math.min(100, Math.max(15, sensor.soilMoisture + deltaMoisture));
      const newTilt = Number((sensor.tiltAngle + (Math.random() * 0.2 - 0.08)).toFixed(1));
      let status: 'OPTIMAL' | 'WARNING' | 'CRITICAL' = 'OPTIMAL';
      if (newMoisture > 75 || newTilt > 4.0) status = 'CRITICAL';
      else if (newMoisture > 55 || newTilt > 2.5) status = 'WARNING';

      return {
        ...sensor,
        soilMoisture: newMoisture,
        tiltAngle: Math.max(0, newTilt),
        status: status,
        lastUpdate: 'Just now',
        moistureHistory: [...sensor.moistureHistory.slice(1), newMoisture]
      };
    }));

    triggerNotification({
      recipient: 'FIELD_OFFICER',
      recipientLabel: 'IoT Telemetry Gate',
      title: 'LoRaWAN Mesh Sync Complete',
      message: '12 sub-surface sensors refreshed telemetry via solar mesh gateway.',
      channel: 'APP_PUSH',
      severity: 'LOW'
    });
  };

  // Set simulation stage manually
  const setSimulationStageManual = (stage: 1 | 2 | 3 | 4) => {
    setSimulationStage(stage);

    if (stage === 1) {
      setWeather({ ...INITIAL_WEATHER, rainfallCurrentMm: 24 });
      setLocations(prev => prev.map(loc => loc.id === 'LOC-01' ? { ...loc, rainfall24h: 30, soilMoisture: 35, riskScore: 28, riskLevel: 'LOW' as RiskLevel } : loc));
      setSensors(prev => prev.map(s => s.id === 'S-001' ? { ...s, soilMoisture: 35, tiltAngle: 0.4, status: 'OPTIMAL' } : s));
      setRoads(prev => prev.map(r => r.code === 'NH-10' ? { ...r, status: 'OPEN' } : r));
      setShowAlternativeRoute(false);
    } else if (stage === 2) {
      setWeather({ ...INITIAL_WEATHER, rainfallCurrentMm: 85 });
      setLocations(prev => prev.map(loc => loc.id === 'LOC-01' ? { ...loc, rainfall24h: 90, soilMoisture: 60, riskScore: 52, riskLevel: 'HIGH' as RiskLevel } : loc));
      setSensors(prev => prev.map(s => s.id === 'S-001' ? { ...s, soilMoisture: 60, tiltAngle: 1.8, status: 'WARNING' } : s));
      setRoads(prev => prev.map(r => r.code === 'NH-10' ? { ...r, status: 'PARTIALLY_BLOCKED' } : r));
    } else if (stage === 3) {
      setWeather({ ...INITIAL_WEATHER, rainfallCurrentMm: 140 });
      setLocations(prev => prev.map(loc => loc.id === 'LOC-01' ? { ...loc, rainfall24h: 150, soilMoisture: 75, riskScore: 74, riskLevel: 'CRITICAL' as RiskLevel } : loc));
      setSensors(prev => prev.map(s => s.id === 'S-001' ? { ...s, soilMoisture: 75, tiltAngle: 3.2, status: 'CRITICAL' } : s));
      setRoads(prev => prev.map(r => r.code === 'NH-10' ? { ...r, status: 'PARTIALLY_BLOCKED' } : r));
      setShowAlternativeRoute(true);
    } else if (stage === 4) {
      setWeather({ ...INITIAL_WEATHER, rainfallCurrentMm: 180 });
      setLocations(prev => prev.map(loc => loc.id === 'LOC-01' ? { ...loc, rainfall24h: 180, soilMoisture: 82, riskScore: 87, riskLevel: 'CRITICAL' as RiskLevel } : loc));
      setSensors(prev => prev.map(s => s.id === 'S-001' ? { ...s, soilMoisture: 82, tiltAngle: 4.2, status: 'CRITICAL' } : s));
      setRoads(prev => prev.map(r => r.code === 'NH-10' ? { ...r, status: 'BLOCKED' } : r));
      setShowAlternativeRoute(true);
      if (adminSettings.sirenAudioEnabled) triggerSirenSound();
    }
  };

  // Run full 4-stage simulation automatically
  const runDisasterSimulation = () => {
    if (isSimulating) return;
    setIsSimulating(true);

    // Stage 1
    setSimulationStageManual(1);

    setTimeout(() => {
      // Stage 2
      setSimulationStageManual(2);
    }, 2000);

    setTimeout(() => {
      // Stage 3
      setSimulationStageManual(3);
    }, 4500);

    setTimeout(() => {
      // Stage 4
      setSimulationStageManual(4);
      setIsSimulating(false);
      triggerNotification({
        recipient: 'DISTRICT_AUTHORITY',
        recipientLabel: 'SDMA Superadmin',
        title: 'STAGE 4 CRITICAL FAILURE PREDICTED',
        message: 'NH-10 Birik Dara slope failure imminent. Multi-agency alert broadcast.',
        channel: 'SMS',
        severity: 'CRITICAL'
      });
    }, 7000);
  };

  const resetSimulation = () => {
    setIsSimulating(false);
    setSimulationStageManual(1);
  };

  // Guided demo tour
  const startGuidedDemo = () => {
    setIsGuidedDemoActive(true);
    setGuidedDemoStep(1);
  };

  const nextDemoStep = () => {
    setGuidedDemoStep(prev => prev + 1);
  };

  const prevDemoStep = () => {
    setGuidedDemoStep(prev => Math.max(1, prev - 1));
  };

  const stopGuidedDemo = () => {
    setIsGuidedDemoActive(false);
    setGuidedDemoStep(1);
  };

  const updateAdminSettings = (settings: Partial<AdminSettings>) => {
    setAdminSettings(prev => ({ ...prev, ...settings }));
  };

  // Computed Priorities list
  const priorities = useMemo<EmergencyPriority[]>(() => {
    return [
      {
        id: 'PRIO-01',
        rank: 1,
        targetName: 'Brienz / Brinzauls Rockfall Cliff',
        targetType: 'CRITICAL_SLOPE',
        district: 'Albula',
        state: 'Grisons',
        country: 'Switzerland',
        flag: '🇨🇭',
        globalRegion: 'ALPS',
        riskScore: 94,
        populationAffected: 620,
        roadStatus: 'BLOCKED',
        distanceToHospitalKm: 28,
        distanceToShelterKm: 4.5,
        recommendedAction: 'Immediate Phase Red total exclusion; continuous InSAR radar surveillance.',
        assignedUnits: ['Swiss Federal Civil Protection', 'Rega Alpine Air Rescue'],
        lat: 46.6917,
        lng: 9.6917
      },
      {
        id: 'PRIO-02',
        rank: 2,
        targetName: 'Yungay Huascarán Moraine Slopes',
        targetType: 'VILLAGE',
        district: 'Yungay',
        state: 'Ancash',
        country: 'Peru',
        flag: '🇵🇪',
        globalRegion: 'ANDES',
        riskScore: 91,
        populationAffected: 6100,
        roadStatus: 'PARTIALLY_BLOCKED',
        distanceToHospitalKm: 4.2,
        distanceToShelterKm: 3.0,
        recommendedAction: 'Sound valley sirens; stage INDECI disaster brigades at high-ground relief centers.',
        assignedUnits: ['INDECI Brigade 4', 'Cruz Roja Peruana'],
        lat: -9.1417,
        lng: -77.6083
      },
      {
        id: 'PRIO-03',
        rank: 3,
        targetName: 'Paul’s Slide Highway 1 Corridor',
        targetType: 'ROAD_CORRIDOR',
        district: 'Monterey',
        state: 'California',
        country: 'United States',
        flag: '🇺🇸',
        globalRegion: 'NORTH_AMERICA',
        riskScore: 88,
        populationAffected: 1950,
        roadStatus: 'BLOCKED',
        distanceToHospitalKm: 42,
        distanceToShelterKm: 2.5,
        recommendedAction: 'Enforce Caltrans closure; clear coastal slips with continuous drone LiDAR oversight.',
        assignedUnits: ['Caltrans District 5', 'Cal OES Incident Team'],
        lat: 36.1400,
        lng: -121.6700
      },
      {
        id: 'PRIO-04',
        rank: 4,
        targetName: 'Lanthey Basti (Mangan Ridge)',
        targetType: 'VILLAGE',
        district: 'North Sikkim',
        state: 'Sikkim',
        country: 'India',
        flag: '🇮🇳',
        globalRegion: 'HIMALAYAS',
        riskScore: 88,
        populationAffected: 1420,
        roadStatus: 'BLOCKED',
        distanceToHospitalKm: 8.5,
        distanceToShelterKm: 2.1,
        recommendedAction: 'Pre-emptive evacuation to Senior Secondary School shelter via footpath bypass.',
        assignedUnits: ['2nd Bn NDRF', 'BRO Project Swastik'],
        lat: 27.5180,
        lng: 88.5410
      },
      {
        id: 'PRIO-05',
        rank: 5,
        targetName: 'Nagano Kiso River Gorge Corridor',
        targetType: 'ROAD_CORRIDOR',
        district: 'Kiso',
        state: 'Nagano',
        country: 'Japan',
        flag: '🇯🇵',
        globalRegion: 'RING_OF_FIRE',
        riskScore: 82,
        populationAffected: 3100,
        roadStatus: 'PARTIALLY_BLOCKED',
        distanceToHospitalKm: 19.5,
        distanceToShelterKm: 1.8,
        recommendedAction: 'J-Alert Level 4 evacuation advisory; activate automated sabo dam barrier traps.',
        assignedUnits: ['Nagano Prefectural Disaster Team', 'Chubu Regional Bureau'],
        lat: 35.8456,
        lng: 137.6953
      },
      {
        id: 'PRIO-06',
        rank: 6,
        targetName: 'Bududa High Escarpment',
        targetType: 'SETTLEMENT',
        district: 'Bududa',
        state: 'Eastern Region',
        country: 'Uganda',
        flag: '🇺🇬',
        globalRegion: 'AFRICAN_RIFT',
        riskScore: 86,
        populationAffected: 5200,
        roadStatus: 'BLOCKED',
        distanceToHospitalKm: 5.5,
        distanceToShelterKm: 3.2,
        recommendedAction: 'Deploy Uganda Red Cross rapid response; relocate to Bulucheke Primary Shelter.',
        assignedUnits: ['Uganda Red Cross Disaster Response', 'Bududa District Emergency Unit'],
        lat: 1.0080,
        lng: 34.3350
      }
    ];
  }, []);

  // Computed KPIs
  const criticalZonesCount = locations.filter(l => l.riskScore >= adminSettings.criticalThreshold).length;
  const highRiskZonesCount = locations.filter(l => l.riskScore >= adminSettings.highThreshold && l.riskScore < adminSettings.criticalThreshold).length;
  const activeAlertsCount = alerts.filter(a => a.status === 'ACTIVE').length;
  const blockedRoadsCount = roads.filter(r => r.status === 'BLOCKED').length;
  const atRiskVillagesCount = villages.filter(v => v.riskScore >= adminSettings.highThreshold).length;
  const activeSensorsCount = sensors.filter(s => s.status !== 'OFFLINE').length;

  return (
    <SentinelContext.Provider
      value={{
        currentView,
        setCurrentView,
        locations,
        sensors,
        roads,
        villages,
        infrastructure,
        incidents,
        alerts,
        priorities,
        weather,
        timeline,
        selectedGlobalRegion,
        setSelectedGlobalRegion,
        unitSystem,
        setUnitSystem,
        selectedLocation,
        setSelectedLocation,
        selectedIncident,
        setSelectedIncident,
        selectedSensor,
        setSelectedSensor,
        selectedRoad,
        setSelectedRoad,
        mapLayers,
        toggleMapLayer,
        showAlternativeRoute,
        setShowAlternativeRoute,
        simulationStage,
        isSimulating,
        runDisasterSimulation,
        resetSimulation,
        setSimulationStageManual,
        simulateLiveSensorUpdate,
        triggerSirenSound,
        addCitizenReport,
        verifyIncident,
        escalateIncident,
        resolveIncident,
        shelterDispatches,
        isCasualtyModalOpen,
        casualtyModalIncident,
        openCasualtyModal,
        closeCasualtyModal,
        notifyNearbyShelters,
        updateIncidentCasualties,
        getNearbyShelters,
        acknowledgeAlert,
        escalateAlert,
        dispatchEmergencyResponse,
        currentLanguage,
        setCurrentLanguage,
        t,
        isOfflineMode,
        toggleOfflineMode,
        pendingOfflineReports,
        storedOfflineAlerts,
        syncOfflineData,
        lastSyncTime,
        notifications,
        dismissNotification,
        triggerNotification,
        isAiAssistantOpen,
        setIsAiAssistantOpen,
        isVoiceAssistantOpen,
        setIsVoiceAssistantOpen,
        toggleVoiceAssistant,
        isCitizenModalOpen,
        setIsCitizenModalOpen,
        currentUser,
        isAuthModalOpen,
        authModalMode,
        openAuthModal,
        closeAuthModal,
        loginUser,
        logoutUser,
        isGuidedDemoActive,
        isGuidedDemoOpen: isGuidedDemoActive,
        guidedDemoStep,
        startGuidedDemo,
        nextDemoStep,
        prevDemoStep,
        stopGuidedDemo,
        adminSettings,
        updateAdminSettings,
        criticalZonesCount,
        highRiskZonesCount,
        activeAlertsCount,
        blockedRoadsCount,
        atRiskVillagesCount,
        activeSensorsCount
      }}
    >
      {children}
    </SentinelContext.Provider>
  );
};

export const useSentinel = (): SentinelContextType => {
  const context = useContext(SentinelContext);
  if (!context) {
    throw new Error('useSentinel must be used within a SentinelProvider');
  }
  return context;
};
