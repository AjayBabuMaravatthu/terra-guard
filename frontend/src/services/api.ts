// High-level API service methods
import { apiClient } from './apiClient';
import {
  LocationData,
  RiskPredictionResult,
  RiskCalculationInput,
  IncidentData,
  AlertData,
  SensorData,
  RoadData,
  VillageData,
  WeatherData,
  ResponsePriority,
} from '../types';

export const api = {
  // Health
  checkHealth: () => apiClient.get<{ status: string; demoMode: boolean }>('/health'),

  // Risk
  getLocations: () => apiClient.get<LocationData[]>('/risk'),
  getLocationRisk: (id: string) => apiClient.get<{ location: LocationData; prediction: RiskPredictionResult }>(`/risk/${id}`),
  calculateRisk: (input: RiskCalculationInput) => apiClient.post<RiskPredictionResult>('/risk/calculate', input),

  // Incidents
  getIncidents: () => apiClient.get<IncidentData[]>('/incidents'),
  getIncidentById: (id: string) => apiClient.get<IncidentData>(`/incidents/${id}`),
  createIncident: (report: Partial<IncidentData>) => apiClient.post<IncidentData>('/incidents', report),
  updateIncident: (id: string, updates: Partial<IncidentData>) => apiClient.patch<IncidentData>(`/incidents/${id}`, updates),

  // Alerts
  getAlerts: () => apiClient.get<AlertData[]>('/alerts'),
  createAlert: (alert: Partial<AlertData>) => apiClient.post<AlertData>('/alerts', alert),
  updateAlert: (id: string, updates: Partial<AlertData>) => apiClient.patch<AlertData>(`/alerts/${id}`, updates),

  // Sensors
  getSensors: () => apiClient.get<SensorData[]>('/sensors'),
  simulateSensorUpdate: () => apiClient.post<SensorData[]>('/sensors/simulate-update'),

  // Roads & Villages
  getRoads: () => apiClient.get<RoadData[]>('/roads'),
  getVillages: () => apiClient.get<VillageData[]>('/villages'),

  // Weather
  getWeather: () => apiClient.get<WeatherData>('/weather'),

  // Response Priorities
  getResponsePriorities: () => apiClient.get<ResponsePriority[]>('/response/priorities'),

  // Simulation
  runSimulationStage: (stage: number) => apiClient.post<{ stage: number; isRunning: boolean }>('/simulation/run', { stage }),
  resetSimulation: () => apiClient.post<{ stage: number; isRunning: boolean }>('/simulation/reset'),
  getSimulationState: () => apiClient.get<{ stage: number; isRunning: boolean }>('/simulation/state'),
};
