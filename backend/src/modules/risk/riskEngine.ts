// ─── SENTINEL-NER Prototype AI Risk Engine ───
// PROTOTYPE AI RISK ENGINE — Not scientifically validated
// Weighted model: Rainfall 30%, Soil Moisture 25%, Slope 20%, Historical 15%, Terrain 10%

import { RiskLevel, RiskCalculationInput, RiskCalculationResult } from '../../types/index.js';

const WEIGHTS = {
  rainfall: 0.30,
  soilMoisture: 0.25,
  slope: 0.20,
  historicalActivity: 0.15,
  terrainVulnerability: 0.10,
};

// Normalize a value to 0–100 scale
function normalize(value: number, min: number, max: number): number {
  if (max === min) return 50;
  const clamped = Math.max(min, Math.min(max, value));
  return ((clamped - min) / (max - min)) * 100;
}

// Clamp to valid range
function clamp(val: number, min: number, max: number): number {
  if (isNaN(val) || val === undefined || val === null) return min;
  return Math.max(min, Math.min(max, val));
}

function getRiskLevel(score: number): RiskLevel {
  if (score >= 71) return 'CRITICAL';
  if (score >= 51) return 'HIGH';
  if (score >= 31) return 'MODERATE';
  return 'LOW';
}

function getRecommendedAction(level: RiskLevel): string {
  switch (level) {
    case 'CRITICAL': return 'Inspect slope immediately and consider traffic restriction. Pre-position emergency response teams.';
    case 'HIGH': return 'Deploy field monitoring team. Issue travel advisory for affected routes.';
    case 'MODERATE': return 'Continue scheduled monitoring. Review drainage systems.';
    case 'LOW': return 'No immediate action required. Maintain routine surveillance.';
  }
}

function getExplanation(factors: RiskCalculationResult['contributingFactors'], level: RiskLevel): string {
  const top = factors.sort((a, b) => b.contribution - a.contribution).slice(0, 2);
  const topNames = top.map(f => f.name.toLowerCase()).join(' and ');

  switch (level) {
    case 'CRITICAL': return `Extreme ${topNames} conditions are driving critically elevated risk. Immediate action recommended.`;
    case 'HIGH': return `Elevated ${topNames} levels indicate significant landslide risk. Monitoring and preparedness advised.`;
    case 'MODERATE': return `Moderate ${topNames} readings warrant continued observation and standard precautions.`;
    case 'LOW': return `Current ${topNames} conditions are within safe parameters. No elevated risk detected.`;
  }
}

export function calculateRisk(input: RiskCalculationInput): RiskCalculationResult {
  // Sanitize inputs
  const rainfall = clamp(input.rainfall ?? 0, 0, 500);
  const soilMoisture = clamp(input.soilMoisture ?? 0, 0, 100);
  const slope = clamp(input.slope ?? 0, 0, 90);
  const historicalActivity = clamp(input.historicalActivity ?? 0, 0, 50);
  const terrainVulnerability = clamp(input.terrainVulnerability ?? 0, 0, 100);

  // Normalize each input to 0–100
  const normRainfall = normalize(rainfall, 0, 300);
  const normSoilMoisture = normalize(soilMoisture, 0, 100);
  const normSlope = normalize(slope, 0, 60);
  const normHistorical = normalize(historicalActivity, 0, 20);
  const normTerrain = normalize(terrainVulnerability, 0, 100);

  // Calculate weighted score
  const rawScore =
    normRainfall * WEIGHTS.rainfall +
    normSoilMoisture * WEIGHTS.soilMoisture +
    normSlope * WEIGHTS.slope +
    normHistorical * WEIGHTS.historicalActivity +
    normTerrain * WEIGHTS.terrainVulnerability;

  const riskScore = clamp(Math.round(rawScore), 0, 100);
  const riskLevel = getRiskLevel(riskScore);

  const contributingFactors = [
    { name: 'Rainfall', weight: WEIGHTS.rainfall, value: rainfall, normalizedScore: Math.round(normRainfall), contribution: Math.round(normRainfall * WEIGHTS.rainfall) },
    { name: 'Soil Moisture', weight: WEIGHTS.soilMoisture, value: soilMoisture, normalizedScore: Math.round(normSoilMoisture), contribution: Math.round(normSoilMoisture * WEIGHTS.soilMoisture) },
    { name: 'Slope', weight: WEIGHTS.slope, value: slope, normalizedScore: Math.round(normSlope), contribution: Math.round(normSlope * WEIGHTS.slope) },
    { name: 'Historical Activity', weight: WEIGHTS.historicalActivity, value: historicalActivity, normalizedScore: Math.round(normHistorical), contribution: Math.round(normHistorical * WEIGHTS.historicalActivity) },
    { name: 'Terrain Vulnerability', weight: WEIGHTS.terrainVulnerability, value: terrainVulnerability, normalizedScore: Math.round(normTerrain), contribution: Math.round(normTerrain * WEIGHTS.terrainVulnerability) },
  ];

  // Confidence based on data completeness (simple heuristic)
  const nonZeroInputs = [rainfall, soilMoisture, slope, historicalActivity, terrainVulnerability].filter(v => v > 0).length;
  const confidence = clamp(60 + (nonZeroInputs * 8), 60, 98);

  return {
    riskScore,
    riskLevel,
    confidence,
    contributingFactors,
    recommendedAction: getRecommendedAction(riskLevel),
    explanation: getExplanation([...contributingFactors], riskLevel),
  };
}
