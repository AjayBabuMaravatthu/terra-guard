// ─── Satellite & Optical Telemetry Module ───
export interface SatellitePassData {
  satelliteId: string;
  sensorType: 'SAR' | 'OPTICAL' | 'MULTISPECTRAL';
  lastOverpass: string;
  resolutionMeters: number;
  precipitationEstimateMm: number;
  soilMoistureIndex: number;
}

export const satelliteService = {
  getLatestPasses: (): SatellitePassData[] => [
    {
      satelliteId: 'SENTINEL-1A (SAR Interferometry)',
      sensorType: 'SAR',
      lastOverpass: '18 min ago',
      resolutionMeters: 10,
      precipitationEstimateMm: 178,
      soilMoistureIndex: 0.82,
    },
    {
      satelliteId: 'INSAT-3DR (Precipitation Hydro)',
      sensorType: 'MULTISPECTRAL',
      lastOverpass: '6 min ago',
      resolutionMeters: 500,
      precipitationEstimateMm: 180,
      soilMoistureIndex: 0.84,
    },
  ],
};
