// ─── Sensors Domain Module ───
import { SENSORS } from '../../data/demoData.js';
import { SensorData } from '../../types/index.js';

let sensors: SensorData[] = [...SENSORS];

export const sensorService = {
  getAll: (currentSensors?: SensorData[]): SensorData[] => currentSensors || sensors,

  simulateUpdate: (currentSensors: SensorData[]): SensorData[] => {
    return currentSensors.map(sensor => {
      const delta = Math.floor(Math.random() * 5) - 2;
      const newMoisture = Math.min(100, Math.max(10, sensor.soilMoisture + delta));
      const newTilt = Number((sensor.tiltAngle + (Math.random() * 0.2 - 0.08)).toFixed(1));
      let status: 'OPTIMAL' | 'WARNING' | 'CRITICAL' = 'OPTIMAL';
      if (newMoisture > 75 || newTilt > 4.0) status = 'CRITICAL';
      else if (newMoisture > 55 || newTilt > 2.5) status = 'WARNING';
      return {
        ...sensor,
        soilMoisture: newMoisture,
        tiltAngle: Math.max(0, newTilt),
        status,
        lastUpdate: 'Just now',
      };
    });
  },
};
