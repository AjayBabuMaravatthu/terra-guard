// ─── Emergency Response & Prioritization Module ───
import { VILLAGES } from '../../data/demoData.js';
import { RoadData, VillageData } from '../../types/index.js';

export interface PriorityItem {
  id: string;
  rank: number;
  villageName: string;
  district: string;
  riskScore: number;
  populationAffected: number;
  roadStatus: string;
  recommendedAction: string;
}

export const responseService = {
  calculatePriorities: (currentRoads: RoadData[]): PriorityItem[] => {
    const villagesData = VILLAGES.map(v => {
      const road = currentRoads.find(r => r.code === v.connectedRoad);
      return { ...v, roadStatus: road?.status || v.roadStatus };
    });

    return villagesData
      .map(v => {
        // Priority = Risk (40%) + Road Blockage Severity (30%) + Population factor (30%)
        const roadScore = v.roadStatus === 'BLOCKED' ? 100 : v.roadStatus === 'PARTIALLY_BLOCKED' ? 60 : 20;
        const popScore = Math.min(100, (v.population / 3200) * 100);
        const priorityScore = v.riskScore * 0.4 + roadScore * 0.3 + popScore * 0.3;
        return { ...v, priorityScore };
      })
      .sort((a, b) => b.priorityScore - a.priorityScore)
      .slice(0, 5)
      .map((v, i) => ({
        id: `PRIO-${String(i + 1).padStart(2, '0')}`,
        rank: i + 1,
        villageName: v.name,
        district: v.district,
        riskScore: v.riskScore,
        populationAffected: v.population,
        roadStatus: v.roadStatus,
        recommendedAction: v.riskScore >= 70
          ? 'Evacuation preparation + field response'
          : v.riskScore >= 50
          ? 'Field inspection and standby evacuation'
          : 'Monitor and maintain communication',
      }));
  },
};
