// ─── Shared Types for SENTINEL-NER ───

export type RiskLevel = 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';
export type IncidentType = 'LANDSLIDE' | 'CRACK' | 'SLOPE_MOVEMENT' | 'ROAD_BLOCKAGE' | 'FALLING_ROCKS' | 'FLOODING';
export type Severity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type IncidentStatus = 'NEW' | 'VERIFYING' | 'VERIFIED' | 'DISPATCHED' | 'RESOLVED';
export type RoadStatus = 'OPEN' | 'PARTIALLY_BLOCKED' | 'BLOCKED';
export type SensorStatus = 'OPTIMAL' | 'WARNING' | 'CRITICAL' | 'OFFLINE';
export type AlertStatus = 'ACTIVE' | 'ACKNOWLEDGED' | 'DISPATCHED' | 'RESOLVED';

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
  aiAnalysis?: AIImageAnalysis;
}

export interface AIImageAnalysis {
  detectedFeatures: string[];
  estimatedSeverity: Severity;
  confidence: number;
  recommendedAction: string;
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
  status: AlertStatus;
  timestamp: string;
  translations: Record<string, { title: string; message: string }>;
}

export interface EmergencyPriority {
  id: string;
  rank: number;
  villageName: string;
  riskScore: number;
  populationAffected: number;
  roadStatus: RoadStatus;
  recommendedAction: string;
}

export interface WeatherData {
  rainfall: number;
  humidity: number;
  temperature: number;
  forecast: { hour: number; rainfall: number; riskProjection: number }[];
}

export interface EmergencyFacility {
  id: string;
  name: string;
  type: 'HOSPITAL' | 'SHELTER' | 'NDRF_BASE' | 'POLICE' | 'FIRE_STATION';
  lat: number;
  lng: number;
  capacity: number;
  contact: string;
}

export interface RiskCalculationInput {
  rainfall: number;
  soilMoisture: number;
  slope: number;
  historicalActivity: number;
  terrainVulnerability: number;
}

export interface RiskCalculationResult {
  riskScore: number;
  riskLevel: RiskLevel;
  confidence: number;
  contributingFactors: { name: string; weight: number; value: number; normalizedScore: number; contribution: number }[];
  recommendedAction: string;
  explanation: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: { code: string; message: string };
}
