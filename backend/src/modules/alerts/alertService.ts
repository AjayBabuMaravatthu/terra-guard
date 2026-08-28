// ─── Alerts Domain Module ───
import { ALERTS } from '../../data/demoData.js';
import { AlertData } from '../../types/index.js';

let alerts: AlertData[] = [...ALERTS];

export const alertService = {
  getAll: (simAlerts: AlertData[] = []): AlertData[] => {
    // Merge simAlerts and manual alerts avoiding duplicates
    const combined = [...simAlerts];
    alerts.forEach(a => {
      if (!combined.some(ca => ca.id === a.id)) {
        combined.push(a);
      }
    });
    return combined;
  },

  create: (body: Partial<AlertData>): AlertData => {
    const newAlert: AlertData = {
      id: `ALT-${Date.now().toString().slice(-6)}`,
      title: body.title || 'New Landslide Hazard Advisory',
      location: body.location || 'North East Region',
      riskScore: Number(body.riskScore) || 75,
      severity: body.severity || 'HIGH',
      forecastWindow: body.forecastWindow || 'Next 12 hours',
      recommendations: body.recommendations || ['Maintain vigilance', 'Monitor local advisories'],
      status: 'ACTIVE',
      timestamp: new Date().toISOString(),
      translations: body.translations || {
        en: { title: body.title || 'Advisory', message: 'Hazard warning issued.' },
        hi: { title: 'चेतावनी', message: 'भूस्खलन चेतावनी जारी की गई।' },
        as: { title: 'সতৰ্কবাণী', message: 'ভূমিস্খলনৰ সতৰ্কবাণী জাৰি কৰা হৈছে।' },
      },
    };
    alerts = [newAlert, ...alerts];
    return newAlert;
  },

  update: (id: string, updates: Partial<AlertData>): AlertData | null => {
    const idx = alerts.findIndex(a => a.id === id);
    if (idx === -1) return null;
    alerts[idx] = { ...alerts[idx], ...updates };
    return alerts[idx];
  },
};
