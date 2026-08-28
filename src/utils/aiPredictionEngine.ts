import { RiskLevel, PredictionResult, PredictionFactor } from '../types';
export type { PredictionResult, PredictionFactor };

export interface PredictionInputParams {
  rainfall24h: number; // mm (0-300)
  soilMoisture: number; // % (0-100)
  slopeAngle: number; // deg (0-60)
  elevation?: number; // meters (100-4000)
  historicalLandslides: number; // count (0-20)
  terrainVulnerability: number; // 0-100
  satelliteChange: number; // 0-100
}

export function calculateRiskPrediction(params: PredictionInputParams): PredictionResult {
  const {
    rainfall24h,
    soilMoisture,
    slopeAngle,
    historicalLandslides,
    terrainVulnerability,
    satelliteChange
  } = params;

  // Normalized scores (0-100)
  const normRainfall = Math.min(100, Math.max(0, (rainfall24h / 200) * 100));
  const normSoilMoisture = Math.min(100, Math.max(0, soilMoisture));
  const normSlope = Math.min(100, Math.max(0, (slopeAngle / 50) * 100));
  const normHistory = Math.min(100, Math.max(0, (historicalLandslides / 12) * 100));
  const normTerrain = Math.min(100, Math.max(0, terrainVulnerability));
  const normSatellite = Math.min(100, Math.max(0, satelliteChange));

  // Weights (Sum = 1.00 / 100%)
  const weights = {
    rainfall: 0.25,
    soilMoisture: 0.20,
    slope: 0.20,
    history: 0.15,
    terrain: 0.10,
    satellite: 0.10
  };

  const rawScore = 
    (normRainfall * weights.rainfall) +
    (normSoilMoisture * weights.soilMoisture) +
    (normSlope * weights.slope) +
    (normHistory * weights.history) +
    (normTerrain * weights.terrain) +
    (normSatellite * weights.satellite);

  const riskScore = Math.round(Math.min(100, Math.max(0, rawScore)));

  // Risk level thresholds
  let riskLevel: RiskLevel = 'LOW';
  if (riskScore >= 71) riskLevel = 'CRITICAL';
  else if (riskScore >= 51) riskLevel = 'HIGH';
  else if (riskScore >= 31) riskLevel = 'MODERATE';
  else riskLevel = 'LOW';

  // Confidence formula: higher data consistency = higher confidence
  const variance = Math.abs(normRainfall - normSoilMoisture) + Math.abs(normSlope - normTerrain);
  const confidence = Math.max(76, Math.min(96, Math.round(94 - (variance * 0.12))));

  // Contributing factor objects
  const factors: PredictionFactor[] = [
    {
      name: 'Rainfall Saturation',
      weight: 25,
      value: Math.round(rainfall24h),
      normalizedScore: Math.round(normRainfall),
      contribution: Math.round(((normRainfall * weights.rainfall) / Math.max(1, rawScore)) * 100),
      unit: 'mm/24h',
      description: rainfall24h > 120 ? 'Extreme monsoonal downpour exceeding flash soil absorption threshold' : 'Normal to moderate precipitation volume'
    },
    {
      name: 'Soil Pore Moisture',
      weight: 20,
      value: Math.round(soilMoisture),
      normalizedScore: Math.round(normSoilMoisture),
      contribution: Math.round(((normSoilMoisture * weights.soilMoisture) / Math.max(1, rawScore)) * 100),
      unit: '%',
      description: soilMoisture > 75 ? 'Pore water pressure exceeds critical shear threshold' : 'Soil suction adequate, stable interstitial grip'
    },
    {
      name: 'Slope Gradient',
      weight: 20,
      value: Math.round(slopeAngle),
      normalizedScore: Math.round(normSlope),
      contribution: Math.round(((normSlope * weights.slope) / Math.max(1, rawScore)) * 100),
      unit: '°',
      description: slopeAngle > 35 ? 'Steep mountain scarp prone to rotational gravity slip' : 'Gentle to moderate hillside grade'
    },
    {
      name: 'Historical Landslides',
      weight: 15,
      value: historicalLandslides,
      normalizedScore: Math.round(normHistory),
      contribution: Math.round(((normHistory * weights.history) / Math.max(1, rawScore)) * 100),
      unit: 'prior events',
      description: historicalLandslides >= 6 ? 'High recurrence chronic landslide corridor' : 'Low historical instability recurrence'
    },
    {
      name: 'Terrain & Geology',
      weight: 10,
      value: Math.round(terrainVulnerability),
      normalizedScore: Math.round(normTerrain),
      contribution: Math.round(((normTerrain * weights.terrain) / Math.max(1, rawScore)) * 100),
      unit: '/100 index',
      description: terrainVulnerability > 70 ? 'Weathered Pelitic schist & fissured shale strata' : 'Competent crystalline basement rock'
    },
    {
      name: 'Satellite Surface Change',
      weight: 10,
      value: Math.round(satelliteChange),
      normalizedScore: Math.round(normSatellite),
      contribution: Math.round(((normSatellite * weights.satellite) / Math.max(1, rawScore)) * 100),
      unit: '/100 InSAR',
      description: satelliteChange > 50 ? 'InSAR differential interferometry detected ground shift' : 'Negligible radar coherence variance'
    }
  ];

  // Dynamic explanation synthesis
  let explanation = '';
  if (riskScore >= 71) {
    explanation = `Risk is CRITICAL (${riskScore}/100) because extreme rainfall (${Math.round(rainfall24h)} mm) is combined with high soil moisture (${Math.round(soilMoisture)}%) on steep terrain (${Math.round(slopeAngle)}°). Ground pore water pressure threatens sudden slope failure.`;
  } else if (riskScore >= 51) {
    explanation = `Risk is ELEVATED (${riskScore}/100) due to substantial cumulative rainfall (${Math.round(rainfall24h)} mm) and heightened ground moisture (${Math.round(soilMoisture)}%). Vulnerable hill cuts require heightened surveillance.`;
  } else if (riskScore >= 31) {
    explanation = `Risk is MODERATE (${riskScore}/100). Terrain displays localized moisture retention, but shear strength remains within acceptable tolerance envelopes.`;
  } else {
    explanation = `Risk is LOW (${riskScore}/100). Atmospheric rainfall and geotechnical parameters remain well below critical trigger thresholds.`;
  }

  // Recommended action synthesis
  let recommendedAction = '';
  let mitigationSteps: string[] = [];

  if (riskScore >= 71) {
    recommendedAction = 'Immediate field inspection, temporary traffic restriction, community sirens and evacuation staging.';
    mitigationSteps = [
      'Issue Stage-3 Red Alert to District Disaster Management Authority (DDMA)',
      'Halt heavy vehicle convoy movement across critical mountain corridors',
      'Pre-position Border Roads Organisation (BRO) earthmovers at bypass nodes',
      'Broadcast automated SMS alerts in regional languages to at-risk villages',
      'Prepare emergency trauma medical centers and community shelters'
    ];
  } else if (riskScore >= 51) {
    recommendedAction = 'Deploy drone LiDAR survey, clear drainage culverts, and issue advisory to transit drivers.';
    mitigationSteps = [
      'Increase IoT sensor polling frequency to 1-minute intervals',
      'Dispatch field engineering patrol with portable inclinometers',
      'Display cautionary speed warnings on Variable Message Signs (VMS)',
      'Verify backup VHF communication links with remote panchayats'
    ];
  } else if (riskScore >= 31) {
    recommendedAction = 'Maintain standard geotechnical telemetry monitoring and inspect roadside drainages.';
    mitigationSteps = [
      'Perform optical reflector verification on monitored slope faces',
      'Check retention walls for tension micro-fissures',
      'Review 24-hour Doppler precipitation radar forecasts'
    ];
  } else {
    recommendedAction = 'Nominal status. Continue routine automated radar and sensor telemetry scanning.';
    mitigationSteps = [
      'Normal automated sensor health telemetry',
      'Standard weekly optical baseline calibration',
      'Unrestricted transit on mountain highway lifelines'
    ];
  }

  return {
    riskScore,
    riskLevel,
    confidence,
    factors,
    explanation,
    recommendedAction,
    mitigationSteps,
    calculatedAt: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  };
}
