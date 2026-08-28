// ─── SENTINEL-NER Core Domain Types ───

export type RiskLevel = 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';
export type Severity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type IncidentType = 'LANDSLIDE' | 'CRACK' | 'SLOPE_MOVEMENT' | 'ROAD_BLOCKAGE' | 'FALLING_ROCKS' | 'FLOODING';
export type IncidentStatus = 'NEW' | 'VERIFYING' | 'VERIFIED' | 'DISPATCHED' | 'RESOLVED';
export type RoadStatus = 'OPEN' | 'PARTIALLY_BLOCKED' | 'BLOCKED';
export type SensorStatus = 'OPTIMAL' | 'WARNING' | 'CRITICAL';
export type SupportedLanguage = 'en' | 'hi' | 'as';
export type AppNavTab = 'overview' | 'map' | 'incidents' | 'response';

export interface LocationData {
  id: string;
  name: string;
  district: string;
  state: string;
  lat: number;
  lng: number;
  riskScore: number;
  riskLevel: RiskLevel;
  rainfall24h: number;
  soilMoisture: number;
  slopeAngle: number;
  historicalIncidents: number;
  terrainVulnerability: number;
  populationAtRisk: number;
  recommendedAction: string;
}

export interface SensorData {
  id: string;
  locationName: string;
  lat: number;
  lng: number;
  soilMoisture: number;
  tiltAngle: number;
  temperature: number;
  battery: number;
  status: SensorStatus;
  lastUpdate: string;
}

export interface ContributingFactor {
  name: string;
  weight: number;
  value: number;
  normalizedScore: number;
  contribution: number;
}

export interface RiskPredictionResult {
  riskScore: number;
  riskLevel: RiskLevel;
  confidence: number;
  contributingFactors: ContributingFactor[];
  recommendedAction: string;
  explanation: string;
}

export interface RiskCalculationInput {
  rainfall: number;
  soilMoisture: number;
  slope: number;
  historicalActivity?: number;
  terrainVulnerability?: number;
}

export interface IncidentData {
  id: string;
  locationName: string;
  district: string;
  lat: number;
  lng: number;
  type: IncidentType;
  severity: Severity;
  riskScore: number;
  status: IncidentStatus;
  description: string;
  reportedAt: string;
  imageUrl?: string;
  isOfflinePending?: boolean;
  aiAnalysis?: {
    detectedFeatures: string[];
    estimatedSeverity: Severity;
    confidence: number;
    recommendedAction: string;
  };
}

export interface RoadData {
  id: string;
  code: string;
  name: string;
  status: RoadStatus;
  riskLevel: RiskLevel;
  alternateRoute?: string;
}

export interface VillageData {
  id: string;
  name: string;
  district: string;
  population: number;
  lat: number;
  lng: number;
  riskScore: number;
  riskLevel: RiskLevel;
  connectedRoad: string;
  roadStatus: RoadStatus;
}

export interface AlertData {
  id: string;
  title: string;
  location: string;
  riskScore: number;
  severity: Severity;
  forecastWindow: string;
  recommendations: string[];
  status: 'ACTIVE' | 'ACKNOWLEDGED' | 'DISPATCHED' | 'RESOLVED';
  timestamp: string;
  translations: {
    en: { title: string; message: string };
    hi?: { title: string; message: string };
    as?: { title: string; message: string };
  };
}

export interface WeatherData {
  rainfall: number;
  humidity: number;
  temperature: number;
  windSpeed: number;
  forecast: { time: string; rainMm: number }[];
}

export interface ResponsePriority {
  id: string;
  rank: number;
  villageName: string;
  district: string;
  riskScore: number;
  populationAffected: number;
  roadStatus: RoadStatus;
  recommendedAction: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: {
    code: string;
    message: string;
  };
}
