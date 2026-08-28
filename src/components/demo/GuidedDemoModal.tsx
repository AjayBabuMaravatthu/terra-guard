import React from 'react';
import { 
  Sparkles, 
  X, 
  ChevronRight, 
  ChevronLeft, 
  Play, 
  CheckCircle2, 
  Compass, 
  BrainCircuit, 
  Map, 
  Radio, 
  Camera, 
  ShieldAlert, 
  Truck, 
  Sliders, 
  Volume2
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { useSentinel } from '../../context/SentinelContext';

export const GuidedDemoModal: React.FC = () => {
  const {
    isGuidedDemoActive,
    guidedDemoStep,
    nextDemoStep,
    prevDemoStep,
    stopGuidedDemo,
    setCurrentView,
    runDisasterSimulation,
    triggerSirenSound
  } = useSentinel();

  if (!isGuidedDemoActive) return null;

  const demoSteps = [
    {
      step: 1,
      title: "Welcome to TERRA GUARD",
      phase: "SYSTEM OVERVIEW",
      view: "overview" as const,
      icon: Sparkles,
      desc: "TERRA GUARD is a next-generation planetary disaster early warning platform. Mountainous and tectonic regions face chronic landslides, severed road lifelines, and vulnerable cut-off habitations. TERRA GUARD transforms reactive disaster management into proactive intelligence.",
      actionText: "Proceed to Stage 1: Sense"
    },
    {
      step: 2,
      title: "Step 1: Sense — Multi-Source Ingestion",
      phase: "SENSE",
      view: "overview" as const,
      icon: Compass,
      desc: "Observe the Integrated Data Sources panel. The platform continuously ingests Doppler rainfall radar, 12 solar IoT inclinometer nodes, 10m DEM slope models, GSI historical catalogs, Sentinel-1 InSAR surface deformation, and citizen reports.",
      actionText: "View Live IoT Sensors"
    },
    {
      step: 3,
      title: "Step 2: IoT Soil Moisture & Tilt Telemetry",
      phase: "SENSE",
      view: "sensors" as const,
      icon: Compass,
      desc: "Here are 12 live IoT inclinometer stations across Sikkim, Assam, Meghalaya, and Nagaland. Watch Sensor S-001 at Birik Dara: as rainfall increases, volumetric soil moisture exceeds 80% and structural tilt increases.",
      actionText: "Analyse Hydrological Risk"
    },
    {
      step: 4,
      title: "Step 3: Analyse — Geotechnical Shear Physics",
      phase: "ANALYSE",
      view: "prediction" as const,
      icon: BrainCircuit,
      desc: "When monsoonal water saturates porous sub-surface soil, pore water pressure reduces effective hillside friction. The model computes safety factor degradation across steep slopes (>35°).",
      actionText: "Open AI Prediction Engine"
    },
    {
      step: 5,
      title: "Step 4: Predict — Explainable AI Risk Score",
      phase: "PREDICT",
      view: "prediction" as const,
      icon: BrainCircuit,
      desc: "Inspect the 87/100 CRITICAL risk score for NH-10 Sikkim. Unlike black-box models, SENTINEL-NER decomposes exact contributing factors: Rainfall (25%), Soil Moisture (20%), Slope Angle (20%), Historical Landslides (15%), Lithology (10%), and InSAR (10%).",
      actionText: "Explore Geospatial GIS Map"
    },
    {
      step: 6,
      title: "Step 5: Map — Interactive GIS Heatmap",
      phase: "MAP",
      view: "map" as const,
      icon: Map,
      desc: "The multi-layer GIS map visualizes the sub-Himalayan risk landscape with toggleable layers for Risk Heatmap (0-30 Green, 31-50 Yellow, 51-70 Orange, 71-100 Red), Road Arteries, IoT Nodes, Incidents, Villages, and Hospitals.",
      actionText: "Inspect Critical Zone"
    },
    {
      step: 7,
      title: "Step 6: Map Inspection & Road Corridors",
      phase: "MAP",
      view: "map" as const,
      icon: Map,
      desc: "Clicking any zone reveals instant drill-downs: slope angle, 24h rainfall, affected population (1,850 citizens), nearest medical facility, and recommended civil protection protocols.",
      actionText: "Simulate Disaster Escalation"
    },
    {
      step: 8,
      title: "Step 7: Run 4-Stage Disaster Simulation",
      phase: "SIMULATION",
      view: "overview" as const,
      icon: Sparkles,
      desc: "Let's trigger the 4-stage monsoonal storm sequence: Normal (Risk 28) → Heavy Rain (Risk 52) → Saturated Soil (Risk 74) → Slope Failure Breach (Risk 87 - Critical Red Alert).",
      actionText: "Trigger Simulation Sequence",
      onAction: () => runDisasterSimulation()
    },
    {
      step: 9,
      title: "Step 8: Warn — Multilingual CAP Broadcasts",
      phase: "WARN",
      view: "alerts" as const,
      icon: Radio,
      desc: "Critical risk instantly triggers Common Alerting Protocol (CAP) warnings translated into 5 regional languages: English, Hindi, Assamese (অসমীয়া), Bengali (বাংলা), and Nepali (नेपाली) for immediate citizen comprehension.",
      actionText: "Test Emergency Audio Siren",
      onAction: () => triggerSirenSound()
    },
    {
      step: 10,
      title: "Step 9: Citizen Ground Reporting",
      phase: "VERIFY",
      view: "incidents" as const,
      icon: Camera,
      desc: "Field responders and local citizens report emerging tension cracks or rockfalls with GPS tagging, descriptions, and photographic evidence directly into the central queue.",
      actionText: "Check AI Computer Vision"
    },
    {
      step: 11,
      title: "Step 10: Verify — AI Computer Vision Analysis",
      phase: "VERIFY",
      view: "incidents" as const,
      icon: Camera,
      desc: "Uploaded incident photos are analyzed by AI Computer Vision, classifying landslide types (96% confidence), estimating debris volume (520 m³), and assessing road passability (0% Blocked).",
      actionText: "View Emergency Response Matrix"
    },
    {
      step: 12,
      title: "Step 11: Respond — Village Evacuation Matrix",
      phase: "RESPOND",
      view: "emergency" as const,
      icon: ShieldAlert,
      desc: "Endangered habitations are ranked dynamically in a Priority Response Matrix (Priority 1: Birik Dara, 1,850 pop; Priority 2: Mangan North; Priority 3: Haflong). One-click team dispatch notifies NDRF battalions.",
      actionText: "Examine Road Connectivity"
    },
    {
      step: 13,
      title: "Step 12: Highway Lifelines & Detour Routing",
      phase: "RESPOND",
      view: "roads" as const,
      icon: Truck,
      desc: "When NH-10 is blocked at 29th Mile, SENTINEL-NER automatically calculates and highlights an alternative emergency detour: Siliguri → Lava → Pedong → Pakyong → Gangtok (+42 km, +1.8 hrs) for essential convoys.",
      actionText: "Try What-If Simulator"
    },
    {
      step: 14,
      title: "Step 13: Interactive What-If Scenario Sandbox",
      phase: "SIMULATE",
      view: "simulator" as const,
      icon: Sliders,
      desc: "Disaster planners can slide 24h rainfall (0-300mm), soil saturation, slope steepness, and historical records in real time to evaluate worst-case cloudburst impacts.",
      actionText: "View Situation SITREP"
    },
    {
      step: 15,
      title: "Step 14: Situation SITREP & 24h Audit Trail",
      phase: "AUDIT",
      view: "reports" as const,
      icon: Sparkles,
      desc: "Full time-stamped incident lifecycle log: 14:02 Sensor spike → 14:15 AI prediction → 14:22 Red warning → 14:30 Citizen verification → 14:45 NDRF deployment.",
      actionText: "Check Low-Network Offline Sync"
    },
    {
      step: 16,
      title: "Step 15: Low-Network Field Cache & Offline Sync",
      phase: "OFFLINE",
      view: "overview" as const,
      icon: Compass,
      desc: "Mountain terrain frequently loses cellular connectivity. SENTINEL-NER caches all reports, critical alerts, and offline maps locally in browser storage, syncing automatically when connectivity resumes.",
      actionText: "Complete Demo"
    },
    {
      step: 17,
      title: "Demo Complete: Ready for Hackathon Presentation!",
      phase: "CONCLUSION",
      view: "overview" as const,
      icon: CheckCircle2,
      desc: "You have experienced the complete Sense → Analyse → Predict → Map → Warn → Verify → Respond workflow. SENTINEL-NER provides sub-Himalayan authorities with actionable, explainable intelligence to save lives.",
      actionText: "Return to Command Center",
      onAction: () => {
        confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
      }
    }
  ];

  const currentStepData = demoSteps[guidedDemoStep - 1] || demoSteps[0];
  const Icon = currentStepData.icon;

  const handleNext = () => {
    if (currentStepData.onAction) {
      currentStepData.onAction();
    }
    if (guidedDemoStep >= demoSteps.length) {
      stopGuidedDemo();
    } else {
      nextDemoStep();
      const nextView = demoSteps[guidedDemoStep]?.view;
      if (nextView) setCurrentView(nextView);
    }
  };

  const handlePrev = () => {
    if (guidedDemoStep > 1) {
      prevDemoStep();
      const prevView = demoSteps[guidedDemoStep - 2]?.view;
      if (prevView) setCurrentView(prevView);
    }
  };

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-xl px-4 animate-in fade-in slide-in-from-bottom-8">
      <div className="rounded-2xl bg-slate-900/98 backdrop-blur-2xl border-2 border-cyan-500 shadow-2xl p-5 text-slate-100 space-y-4">
        
        {/* Step Progress & Header */}
        <div className="flex items-center justify-between pb-2 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800 font-bold">
              {currentStepData.phase}
            </span>
            <span className="text-xs text-slate-400 font-mono">
              Step {guidedDemoStep} of {demoSteps.length}
            </span>
          </div>

          <button
            onClick={stopGuidedDemo}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Step Content */}
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-cyan-950 border border-cyan-500/80 flex items-center justify-center text-cyan-400 flex-shrink-0 mt-0.5">
            <Icon className="w-5 h-5" />
          </div>

          <div className="space-y-1 flex-1">
            <h3 className="text-sm font-bold text-slate-100">
              {currentStepData.title}
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              {currentStepData.desc}
            </p>
          </div>
        </div>

        {/* Progress Bar & Actions */}
        <div className="space-y-3 pt-1">
          <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 transition-all duration-300 rounded-full"
              style={{ width: `${(guidedDemoStep / demoSteps.length) * 100}%` }}
            />
          </div>

          <div className="flex items-center justify-between gap-3">
            <button
              onClick={handlePrev}
              disabled={guidedDemoStep === 1}
              className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-300 text-xs font-semibold flex items-center gap-1 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Back</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                onClick={stopGuidedDemo}
                className="px-3 py-1.5 rounded-xl text-xs text-slate-400 hover:text-slate-200 transition-colors"
              >
                Skip Tour
              </button>

              <button
                onClick={handleNext}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-cyan-950 transition-all active:scale-95"
              >
                <span>{currentStepData.actionText || 'Next Step'}</span>
                <ChevronRight className="w-4 h-4 text-slate-950" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
