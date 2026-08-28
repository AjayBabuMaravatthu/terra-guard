import express from 'express';
import cors from 'cors';
import { config } from './config/index.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { LOCATIONS, SENSORS, INCIDENTS, ROADS, VILLAGES, FACILITIES, ALERTS, WEATHER } from './data/demoData.js';
import { calculateRisk } from './modules/risk/riskEngine.js';
import { getInitialState, getStageState, SimulationState } from './modules/simulation/simulationEngine.js';
import { incidentService } from './modules/incidents/incidentService.js';
import { alertService } from './modules/alerts/alertService.js';
import { sensorService } from './modules/sensors/sensorService.js';
import { responseService } from './modules/response/responseService.js';
import { weatherService } from './modules/weather/weatherService.js';
import { satelliteService } from './modules/satellite/satelliteService.js';
import { RiskCalculationInput, IncidentData, AlertData, Severity, IncidentType, ApiResponse } from './types/index.js';

const app = express();

app.use(cors({ origin: config.corsOrigin }));
app.use(express.json({ limit: '5mb' }));

// ─── In-memory state ───
let simState: SimulationState = getInitialState();

const prefix = config.apiPrefix;

// ─── Health ───
app.get(`${prefix}/health`, (_req, res) => {
  res.json({
    success: true,
    data: { status: 'ok', demoMode: config.demoMode, timestamp: new Date().toISOString() },
    message: 'SENTINEL-NER Backend Healthy',
  });
});

// ─── Risk ───
app.get(`${prefix}/risk`, (_req, res) => {
  res.json({ success: true, data: simState.locations });
});

app.get(`${prefix}/risk/:locationId`, (req, res) => {
  const loc = simState.locations.find(l => l.id === req.params.locationId);
  if (!loc) {
    return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Location not found' } });
  }

  const result = calculateRisk({
    rainfall: loc.rainfall24h,
    soilMoisture: loc.soilMoisture,
    slope: loc.slopeAngle,
    historicalActivity: loc.historicalIncidents,
    terrainVulnerability: loc.terrainVulnerability,
  });

  res.json({ success: true, data: { location: loc, prediction: result } });
});

app.post(`${prefix}/risk/calculate`, (req, res) => {
  const body = req.body as Partial<RiskCalculationInput>;
  if (body.rainfall === undefined && body.soilMoisture === undefined && body.slope === undefined) {
    return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'At least one input parameter is required' } });
  }
  const input: RiskCalculationInput = {
    rainfall: Number(body.rainfall) || 0,
    soilMoisture: Number(body.soilMoisture) || 0,
    slope: Number(body.slope) || 0,
    historicalActivity: Number(body.historicalActivity) || 0,
    terrainVulnerability: Number(body.terrainVulnerability) || 0,
  };
  const result = calculateRisk(input);
  res.json({ success: true, data: result });
});

// ─── Incidents ───
app.get(`${prefix}/incidents`, (_req, res) => {
  res.json({ success: true, data: incidentService.getAll() });
});

app.post(`${prefix}/incidents`, (req, res) => {
  const created = incidentService.create(req.body);
  res.status(201).json({ success: true, data: created, message: 'Report submitted successfully' });
});

app.get(`${prefix}/incidents/:id`, (req, res) => {
  const inc = incidentService.getById(req.params.id);
  if (!inc) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Incident not found' } });
  res.json({ success: true, data: inc });
});

app.patch(`${prefix}/incidents/:id`, (req, res) => {
  const updated = incidentService.update(req.params.id, req.body);
  if (!updated) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Incident not found' } });
  res.json({ success: true, data: updated });
});

// ─── Alerts ───
app.get(`${prefix}/alerts`, (_req, res) => {
  res.json({ success: true, data: alertService.getAll(simState.alerts) });
});

app.post(`${prefix}/alerts`, (req, res) => {
  const created = alertService.create(req.body);
  res.status(201).json({ success: true, data: created });
});

app.patch(`${prefix}/alerts/:id`, (req, res) => {
  // Check sim alerts first
  const simIdx = simState.alerts.findIndex(a => a.id === req.params.id);
  if (simIdx !== -1) {
    simState.alerts[simIdx] = { ...simState.alerts[simIdx], ...req.body };
    return res.json({ success: true, data: simState.alerts[simIdx] });
  }

  const updated = alertService.update(req.params.id, req.body);
  if (!updated) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Alert not found' } });
  res.json({ success: true, data: updated });
});

// ─── Sensors ───
app.get(`${prefix}/sensors`, (_req, res) => {
  res.json({ success: true, data: simState.sensors });
});

app.post(`${prefix}/sensors/simulate-update`, (_req, res) => {
  simState.sensors = sensorService.simulateUpdate(simState.sensors);
  res.json({ success: true, data: simState.sensors, message: 'Sensor readings updated' });
});

// ─── Roads ───
app.get(`${prefix}/roads`, (_req, res) => {
  res.json({ success: true, data: simState.roads });
});

// ─── Villages ───
app.get(`${prefix}/villages`, (_req, res) => {
  const updatedVillages = VILLAGES.map(v => {
    const road = simState.roads.find(r => r.code === v.connectedRoad);
    return { ...v, roadStatus: road?.status || v.roadStatus };
  });
  res.json({ success: true, data: updatedVillages });
});

// ─── Facilities ───
app.get(`${prefix}/facilities`, (_req, res) => {
  res.json({ success: true, data: FACILITIES });
});

// ─── Weather ───
app.get(`${prefix}/weather`, (_req, res) => {
  res.json({ success: true, data: weatherService.getCurrent(simState.weather) });
});

// ─── Satellite ───
app.get(`${prefix}/satellite`, (_req, res) => {
  res.json({ success: true, data: satelliteService.getLatestPasses() });
});

// ─── Response Priorities ───
app.get(`${prefix}/response/priorities`, (_req, res) => {
  const priorities = responseService.calculatePriorities(simState.roads);
  res.json({ success: true, data: priorities });
});

// ─── Simulation ───
app.post(`${prefix}/simulation/run`, (req, res) => {
  const { stage } = req.body;
  const targetStage = Math.min(3, Math.max(0, Number(stage) || 0)) as 0 | 1 | 2 | 3;
  const stageData = getStageState(targetStage);
  simState = { ...simState, ...stageData, stage: targetStage, isRunning: targetStage < 3 };
  res.json({ success: true, data: { stage: targetStage, isRunning: simState.isRunning }, message: `Simulation at stage ${targetStage}` });
});

app.post(`${prefix}/simulation/reset`, (_req, res) => {
  simState = getInitialState();
  res.json({ success: true, data: { stage: 0, isRunning: false }, message: 'Simulation reset to initial state' });
});

app.get(`${prefix}/simulation/state`, (_req, res) => {
  res.json({ success: true, data: { stage: simState.stage, isRunning: simState.isRunning } });
});

// ─── Error Handling ───
app.use(notFoundHandler);
app.use(errorHandler);

app.listen(config.port, config.host, () => {
  console.log(`\n  🛡️  SENTINEL-NER API Server`);
  console.log(`  📍 Running on http://${config.host}:${config.port}`);
  console.log(`  🔗 API prefix: ${config.apiPrefix}`);
  console.log(`  🧪 Demo mode: ${config.demoMode ? 'ON' : 'OFF'}\n`);
});

export default app;
