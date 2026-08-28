import { LocationData, SensorData, IncidentData, RoadData, VillageData, AlertData, WeatherData, EmergencyFacility } from '../types/index.js';

// ─── 10 Risk Locations across NE India ───
export const LOCATIONS: LocationData[] = [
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

// ─── 10 Sensors ───
export const SENSORS: SensorData[] = [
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

// ─── 10 Historical Incidents ───
export const INCIDENTS: IncidentData[] = [
  { id: 'INC-001', locationName: 'NH-10 Km 42', district: 'East Sikkim', lat: 27.34, lng: 88.61, type: 'LANDSLIDE', severity: 'CRITICAL', riskScore: 88, status: 'VERIFIED', description: 'Major debris flow blocking both lanes of NH-10 near Birik Dara.', reportedAt: '2 hours ago' },
  { id: 'INC-002', locationName: 'Noney Rail Section', district: 'Noney', lat: 25.02, lng: 93.49, type: 'SLOPE_MOVEMENT', severity: 'HIGH', riskScore: 72, status: 'DISPATCHED', description: 'Active slope movement detected near railway embankment.', reportedAt: '4 hours ago' },
  { id: 'INC-003', locationName: 'Sonapur Village', district: 'Ri-Bhoi', lat: 25.66, lng: 91.99, type: 'CRACK', severity: 'MEDIUM', riskScore: 55, status: 'VERIFYING', description: 'New cracks observed along hillside near Sonapur village.', reportedAt: '6 hours ago' },
  { id: 'INC-004', locationName: 'Aizawl Ring Road', district: 'Aizawl', lat: 23.73, lng: 92.72, type: 'ROAD_BLOCKAGE', severity: 'HIGH', riskScore: 60, status: 'VERIFIED', description: 'Partial road blockage due to fallen rocks and soil.', reportedAt: '8 hours ago' },
  { id: 'INC-005', locationName: 'Haflong Market', district: 'Dima Hasao', lat: 25.17, lng: 93.01, type: 'FALLING_ROCKS', severity: 'MEDIUM', riskScore: 48, status: 'NEW', description: 'Falling rocks reported near market area after heavy rain.', reportedAt: '1 day ago' },
  { id: 'INC-006', locationName: 'Tawang Monastery Rd', district: 'Tawang', lat: 27.59, lng: 91.86, type: 'LANDSLIDE', severity: 'LOW', riskScore: 35, status: 'RESOLVED', description: 'Minor landslide cleared from access road to monastery.', reportedAt: '2 days ago' },
  { id: 'INC-007', locationName: 'Kohima Town', district: 'Kohima', lat: 25.67, lng: 94.11, type: 'FLOODING', severity: 'MEDIUM', riskScore: 42, status: 'RESOLVED', description: 'Flash flooding in low-lying areas after 3-day rainfall.', reportedAt: '3 days ago' },
  { id: 'INC-008', locationName: 'Sabroom Border', district: 'South Tripura', lat: 23.17, lng: 91.50, type: 'CRACK', severity: 'LOW', riskScore: 28, status: 'RESOLVED', description: 'Minor surface cracks on embankment near border checkpoint.', reportedAt: '5 days ago' },
  { id: 'INC-009', locationName: 'Mawsynram Road', district: 'East Khasi Hills', lat: 25.30, lng: 91.69, type: 'SLOPE_MOVEMENT', severity: 'MEDIUM', riskScore: 50, status: 'VERIFIED', description: 'Gradual slope movement observed on road cut section.', reportedAt: '1 week ago' },
  { id: 'INC-010', locationName: 'Dimapur NH-29', district: 'Dimapur', lat: 25.91, lng: 93.73, type: 'ROAD_BLOCKAGE', severity: 'LOW', riskScore: 20, status: 'RESOLVED', description: 'Minor debris cleared from NH-29 after overnight rain.', reportedAt: '2 weeks ago' },
];

// ─── 8 Roads ───
export const ROADS: RoadData[] = [
  { id: 'RD-01', code: 'NH-10', name: 'NH-10 Siliguri-Gangtok Highway', status: 'OPEN', riskLevel: 'CRITICAL', alternateRoute: 'Via Rangpo-Ranipool bypass (+18 km)' },
  { id: 'RD-02', code: 'SH-12', name: 'SH-12 Noney-Jiribam Road', status: 'PARTIALLY_BLOCKED', riskLevel: 'HIGH', alternateRoute: 'Via Silchar-Imphal NH-37 (+45 km)' },
  { id: 'RD-03', code: 'NH-6', name: 'NH-6 Shillong-Guwahati Highway', status: 'OPEN', riskLevel: 'MODERATE' },
  { id: 'RD-04', code: 'NH-54', name: 'NH-54 Aizawl-Silchar Road', status: 'OPEN', riskLevel: 'HIGH' },
  { id: 'RD-05', code: 'Route-7', name: 'Haflong-Lumding Hill Road', status: 'OPEN', riskLevel: 'MODERATE' },
  { id: 'RD-06', code: 'NH-13', name: 'NH-13 Tawang Road', status: 'OPEN', riskLevel: 'MODERATE' },
  { id: 'RD-07', code: 'NH-2', name: 'NH-2 Kohima-Imphal Highway', status: 'OPEN', riskLevel: 'MODERATE' },
  { id: 'RD-08', code: 'NH-8', name: 'NH-8 Agartala-Sabroom Road', status: 'OPEN', riskLevel: 'LOW' },
];

// ─── 10 Villages ───
export const VILLAGES: VillageData[] = [
  { id: 'VIL-01', name: 'Singtam', district: 'East Sikkim', population: 1850, lat: 27.2333, lng: 88.5000, riskScore: 91, riskLevel: 'CRITICAL', connectedRoad: 'NH-10', roadStatus: 'OPEN' },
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

// ─── 5 Emergency Facilities ───
export const FACILITIES: EmergencyFacility[] = [
  { id: 'FAC-01', name: 'STNM Hospital Gangtok', type: 'HOSPITAL', lat: 27.3314, lng: 88.6138, capacity: 500, contact: '+91-3592-222-059' },
  { id: 'FAC-02', name: 'NDRF 1st Battalion Guwahati', type: 'NDRF_BASE', lat: 26.1445, lng: 91.7362, capacity: 200, contact: '+91-361-234-5678' },
  { id: 'FAC-03', name: 'Shillong Civil Hospital', type: 'HOSPITAL', lat: 25.5788, lng: 91.8933, capacity: 350, contact: '+91-364-222-3344' },
  { id: 'FAC-04', name: 'Imphal Relief Center', type: 'SHELTER', lat: 24.8170, lng: 93.9368, capacity: 1000, contact: '+91-385-244-5566' },
  { id: 'FAC-05', name: 'Aizawl Fire Station', type: 'FIRE_STATION', lat: 23.7271, lng: 92.7176, capacity: 100, contact: '+91-389-234-1100' },
];

// ─── Initial Alerts ───
export const ALERTS: AlertData[] = [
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
      'Alert hospitals in Gangtok'
    ],
    status: 'ACTIVE',
    timestamp: new Date().toISOString(),
    translations: {
      en: { title: 'CRITICAL LANDSLIDE WARNING', message: 'Extreme rainfall combined with saturated soil and steep terrain at NH-10 Birik Dara. High risk of landslide in the next 6 hours. Avoid travel on NH-10.' },
      hi: { title: 'गंभीर भूस्खलन चेतावनी', message: 'NH-10 बीरिक दारा पर अत्यधिक वर्षा, संतृप्त मिट्टी और खड़ी भूमि। अगले 6 घंटे में भूस्खलन का उच्च जोखिम। NH-10 पर यात्रा से बचें।' },
      as: { title: 'গুৰুতৰ ভূমিস্খলন সতৰ্কবাণী', message: 'NH-10 বিৰিক দাৰাত অত্যাধিক বৰষুণ, সংপৃক্ত মাটি আৰু থিয় ভূখণ্ড। পৰৱৰ্তী ৬ ঘণ্টাত ভূমিস্খলনৰ উচ্চ আশংকা। NH-10 ত যাত্ৰা পৰিহাৰ কৰক।' }
    }
  }
];

// ─── Initial Weather ───
export const WEATHER: WeatherData = {
  rainfall: 45,
  humidity: 78,
  temperature: 22,
  forecast: [
    { hour: 1, rainfall: 12, riskProjection: 30 },
    { hour: 2, rainfall: 18, riskProjection: 35 },
    { hour: 3, rainfall: 28, riskProjection: 42 },
    { hour: 4, rainfall: 40, riskProjection: 52 },
    { hour: 5, rainfall: 55, riskProjection: 65 },
    { hour: 6, rainfall: 72, riskProjection: 78 },
    { hour: 7, rainfall: 65, riskProjection: 74 },
    { hour: 8, rainfall: 50, riskProjection: 68 },
  ]
};
