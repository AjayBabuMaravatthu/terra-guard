// ─── Incidents Domain Module ───
import { INCIDENTS } from '../../data/demoData.js';
import { IncidentData, IncidentType, Severity } from '../../types/index.js';

let incidents: IncidentData[] = [...INCIDENTS];
let incidentCounter = incidents.length;

export const incidentService = {
  getAll: (): IncidentData[] => [...incidents],

  getById: (id: string): IncidentData | undefined => incidents.find(i => i.id === id),

  create: (body: Partial<IncidentData>): IncidentData => {
    incidentCounter++;
    const newIncident: IncidentData = {
      id: `INC-${String(incidentCounter).padStart(4, '0')}`,
      locationName: body.locationName || 'Unknown Location',
      district: body.district || 'Unknown District',
      lat: Number(body.lat) || 27.3389,
      lng: Number(body.lng) || 88.6065,
      type: (body.type as IncidentType) || 'LANDSLIDE',
      severity: (body.severity as Severity) || 'HIGH',
      riskScore: Number(body.riskScore) || 75,
      status: 'NEW',
      description: body.description || '',
      reportedAt: 'Just now',
      imageUrl: body.imageUrl,
      aiAnalysis: body.imageUrl ? {
        detectedFeatures: ['Surface cracks detected', 'Soil displacement', 'Possible slope instability', 'Road obstruction'],
        estimatedSeverity: 'HIGH' as Severity,
        confidence: 86,
        recommendedAction: 'Field inspection recommended. Deploy geotechnical assessment team.',
      } : undefined,
    };
    incidents = [newIncident, ...incidents];
    return newIncident;
  },

  update: (id: string, updates: Partial<IncidentData>): IncidentData | null => {
    const idx = incidents.findIndex(i => i.id === id);
    if (idx === -1) return null;
    incidents[idx] = { ...incidents[idx], ...updates };
    return incidents[idx];
  },
};
