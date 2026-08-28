// Offline Storage Manager for Citizen Reports and App State
// Handles local storage queueing and synchronization

import { IncidentData } from '../types';

const PENDING_INCIDENTS_KEY = 'sentinel_pending_incidents';
const OFFLINE_MODE_KEY = 'sentinel_offline_mode_active';

export const offlineStorage = {
  // Check if forced offline mode is toggled
  isForcedOffline(): boolean {
    try {
      return localStorage.getItem(OFFLINE_MODE_KEY) === 'true';
    } catch {
      return false;
    }
  },

  setForcedOffline(val: boolean): void {
    try {
      localStorage.setItem(OFFLINE_MODE_KEY, val ? 'true' : 'false');
    } catch {}
  },

  // Save pending incident locally
  savePendingIncident(incident: IncidentData): void {
    try {
      const existing = this.getPendingIncidents();
      const updated = [incident, ...existing.filter(i => i.id !== incident.id)];
      localStorage.setItem(PENDING_INCIDENTS_KEY, JSON.stringify(updated));
    } catch (err) {
      console.error('Failed to save offline incident', err);
    }
  },

  // Get all pending incidents
  getPendingIncidents(): IncidentData[] {
    try {
      const data = localStorage.getItem(PENDING_INCIDENTS_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  // Remove a synced incident from pending list
  removePendingIncident(id: string): void {
    try {
      const existing = this.getPendingIncidents();
      const filtered = existing.filter(i => i.id !== id);
      localStorage.setItem(PENDING_INCIDENTS_KEY, JSON.stringify(filtered));
    } catch {}
  },

  // Clear all pending
  clearPending(): void {
    try {
      localStorage.removeItem(PENDING_INCIDENTS_KEY);
    } catch {}
  },
};
