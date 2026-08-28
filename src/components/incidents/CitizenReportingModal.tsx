import React, { useState } from 'react';
import { 
  X, 
  Upload, 
  Camera, 
  Sparkles, 
  MapPin, 
  AlertTriangle, 
  CheckCircle2, 
  ShieldAlert, 
  Radio, 
  BrainCircuit,
  Eye,
  Layers,
  HeartPulse,
  BedDouble,
  Building2,
  Send,
  Skull,
  ArrowLeft,
  Compass,
  CloudRain,
  Clock,
  Crosshair,
  Mountain
} from 'lucide-react';
import { useSentinel } from '../../context/SentinelContext';
import { IncidentType, IncidentSeverity, CasualtyData } from '../../types';

export const CitizenReportingModal: React.FC = () => {
  const {
    isCitizenModalOpen,
    setIsCitizenModalOpen,
    addCitizenReport,
    isOfflineMode,
    locations,
    getNearbyShelters,
    setCurrentView
  } = useSentinel();

  const [incidentType, setIncidentType] = useState<IncidentType>('LANDSLIDE');
  const [selectedLocationId, setSelectedLocationId] = useState<string>(locations[0].id);
  const [severity, setSeverity] = useState<IncidentSeverity>('HIGH');
  const [description, setDescription] = useState<string>('Major soil slippage observed along uphill slope. Rocks falling onto roadway.');
  
  // Specific Location & Occurrence Details
  const [specificLandmark, setSpecificLandmark] = useState<string>('NH-10 Corridor, 29th Mile near Teesta River bend');
  const [customLat, setCustomLat] = useState<number>(locations[0].lat);
  const [customLng, setCustomLng] = useState<number>(locations[0].lng);
  const [slopeSteepness, setSlopeSteepness] = useState<string>('38° (Steep Hillside)');
  const [weatherCondition, setWeatherCondition] = useState<string>('Heavy Monsoon Torrent (Cloudburst)');
  const [occurrenceTime, setOccurrenceTime] = useState<string>('Just now (Live Event)');
  const [isDetectingGps, setIsDetectingGps] = useState<boolean>(false);
  const [gpsStatusMessage, setGpsStatusMessage] = useState<string | null>(null);

  const [selectedImageIndex, setSelectedImageIndex] = useState<number>(0);
  const [isAnalyzingImage, setIsAnalyzingImage] = useState<boolean>(false);
  const [aiAnalysisResult, setAiAnalysisResult] = useState<{
    detectedType: string;
    confidence: number;
    debrisVolumeEstimate: string;
    roadPassability: string;
    urgency: string;
  } | null>(null);

  // Casualty reporting states
  const [hasCasualties, setHasCasualties] = useState<boolean>(false);
  const [injuredCount, setInjuredCount] = useState<number>(0);
  const [deceasedCount, setDeceasedCount] = useState<number>(0);
  const [trappedCount, setTrappedCount] = useState<number>(0);
  const [criticalCount, setCriticalCount] = useState<number>(0);
  const [selectedNeeds, setSelectedNeeds] = useState<string[]>(['Trauma Stabilization', 'Ambulance Transport']);
  const [notifyShelters, setNotifyShelters] = useState<boolean>(true);
  const [triageNotes, setTriageNotes] = useState<string>('');

  const medicalNeedsOptions = [
    'Trauma Stabilization',
    'Ambulance Transport',
    'Oxygen & Ventilation',
    'Orthopedic Splints',
    'Blood Units Type O-',
    'Stretcher Evacuation',
    'Pediatric Emergency',
    'Mortuary Protocol'
  ];

  const toggleMedicalNeed = (need: string) => {
    setSelectedNeeds(prev => 
      prev.includes(need) ? prev.filter(n => n !== need) : [...prev, need]
    );
  };

  // Pre-loaded realistic landslide demo images
  const sampleImages = [
    {
      id: 'img1',
      title: 'NH-10 Rockslide Blockage',
      url: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=600&q=80',
      detected: 'Heavy Rock & Debris Landslide',
      confidence: 96,
      volume: '520 m³',
      passability: '0% (Fully Blocked)',
      urgency: 'Immediate NDRF & Heavy Excavator Dispatch'
    },
    {
      id: 'img2',
      title: 'Dima Hasao Mudflow',
      url: 'https://images.unsplash.com/photo-1547683905-f686c993aae5?auto=format&fit=crop&w=600&q=80',
      detected: 'High-Saturation Mudflow',
      confidence: 92,
      volume: '340 m³',
      passability: '20% (Light 4WD only)',
      urgency: 'Slope Stabilization & Traffic Diversion'
    },
    {
      id: 'img3',
      title: 'Slope Tensile Cracks',
      url: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=600&q=80',
      detected: 'Active Ground Tension Cracking',
      confidence: 89,
      volume: 'Early Stage / Creeping',
      passability: '100% (High Pre-Failure Risk)',
      urgency: 'Pre-emptive Evacuation Warning'
    }
  ];

  if (!isCitizenModalOpen) return null;

  const activeLoc = locations.find(l => l.id === selectedLocationId) || locations[0];
  const nearbySheltersPreview = getNearbyShelters(customLat || activeLoc.lat, customLng || activeLoc.lng).slice(0, 2);

  const handleDetectGps = () => {
    setIsDetectingGps(true);
    setGpsStatusMessage('Acquiring high-accuracy GNSS fix...');

    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setCustomLat(Math.round(pos.coords.latitude * 10000) / 10000);
          setCustomLng(Math.round(pos.coords.longitude * 10000) / 10000);
          setIsDetectingGps(false);
          setGpsStatusMessage(`GPS Lock: ${pos.coords.latitude.toFixed(4)}°N, ${pos.coords.longitude.toFixed(4)}°E (±${Math.round(pos.coords.accuracy)}m)`);
        },
        (err) => {
          // Fallback to active location coordinates
          setIsDetectingGps(false);
          setCustomLat(activeLoc.lat);
          setCustomLng(activeLoc.lng);
          setGpsStatusMessage(`Defaulted to ${activeLoc.name} Coordinates (${activeLoc.lat.toFixed(4)}, ${activeLoc.lng.toFixed(4)})`);
        },
        { enableHighAccuracy: true, timeout: 5000 }
      );
    } else {
      setIsDetectingGps(false);
      setCustomLat(activeLoc.lat);
      setCustomLng(activeLoc.lng);
      setGpsStatusMessage(`GPS: ${activeLoc.name} (${activeLoc.lat.toFixed(4)}, ${activeLoc.lng.toFixed(4)})`);
    }
  };

  const handleRunAiVision = () => {
    setIsAnalyzingImage(true);
    setAiAnalysisResult(null);

    setTimeout(() => {
      const activeSample = sampleImages[selectedImageIndex];
      setAiAnalysisResult({
        detectedType: activeSample.detected,
        confidence: activeSample.confidence,
        debrisVolumeEstimate: activeSample.volume,
        roadPassability: activeSample.passability,
        urgency: activeSample.urgency
      });
      setIsAnalyzingImage(false);
    }, 1200);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const loc = activeLoc;

    let casualtyData: CasualtyData | undefined = undefined;
    if (hasCasualties || injuredCount > 0 || deceasedCount > 0 || trappedCount > 0) {
      casualtyData = {
        injuredCount,
        deceasedCount,
        trappedOrMissingCount: trappedCount,
        criticalTriageCount: criticalCount,
        medicalNeeds: selectedNeeds,
        triageNotes: triageNotes.trim() || undefined,
        shelterAlertSent: notifyShelters
      };
    }

    addCitizenReport({
      locationName: `${loc.name} (${specificLandmark})`,
      state: loc.state,
      district: loc.district,
      country: loc.country,
      flag: loc.flag,
      globalRegion: loc.globalRegion,
      lat: customLat || loc.lat,
      lng: customLng || loc.lng,
      type: incidentType,
      severity: deceasedCount > 0 ? 'CRITICAL' : severity,
      description: `${description} | Landmark: ${specificLandmark} | Slope: ${slopeSteepness} | Weather: ${weatherCondition} | Time: ${occurrenceTime}` + (aiAnalysisResult ? ` [AI Verified: ${aiAnalysisResult.detectedType} (${aiAnalysisResult.confidence}%)]` : ''),
      source: 'CITIZEN',
      imageUrl: sampleImages[selectedImageIndex].url,
      casualties: casualtyData
    });

    setIsCitizenModalOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
      <div className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl p-6 text-slate-100 space-y-5">
        
        {/* Top Back Navigation & Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-3">
            
            {/* Dedicated Back Button */}
            <button
              type="button"
              onClick={() => setIsCitizenModalOpen(false)}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-white flex items-center gap-1 text-xs font-semibold transition-colors"
              title="Return to main dashboard interface"
            >
              <ArrowLeft className="w-4 h-4 text-cyan-400" />
              <span className="hidden sm:inline">Back to Dashboard</span>
            </button>

            <div>
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                <span>Citizen & Field Incident Report</span>
                {isOfflineMode && (
                  <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-amber-950 border border-amber-700 text-amber-300">
                    Offline Queue Mode
                  </span>
                )}
              </h3>
              <p className="text-xs text-slate-400">Transmitting field coordinates, slope status, casualties, and emergency shelter dispatches</p>
            </div>
          </div>

          <button
            onClick={() => setIsCitizenModalOpen(false)}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
            title="Close modal and return to main interface"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          
          {/* Incident Type & Severity */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Incident Classification</label>
              <select
                value={incidentType}
                onChange={(e) => setIncidentType(e.target.value as IncidentType)}
                className="w-full bg-slate-950 border border-slate-700 text-slate-200 rounded-xl p-2.5 focus:border-cyan-500 focus:outline-none"
              >
                <option value="LANDSLIDE">Landslide / Slope Failure</option>
                <option value="MUDFLOW">Mudflow / Slurry</option>
                <option value="ROAD_BLOCKAGE">Road Blockage & Debris</option>
                <option value="SLOPE_CRACKS">Tension Cracks on Hillside</option>
                <option value="FLASH_FLOOD">Flash Flood Overtopping</option>
                <option value="FALLEN_TREE_DEBRIS">Fallen Tree / Infrastructure Damage</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Observed Severity</label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value as IncidentSeverity)}
                className="w-full bg-slate-950 border border-slate-700 text-slate-200 rounded-xl p-2.5 focus:border-cyan-500 focus:outline-none"
              >
                <option value="CRITICAL">Critical (Total Blockage / Life Threat)</option>
                <option value="HIGH">High (Major Obstruction)</option>
                <option value="MEDIUM">Medium (Partial Restriction)</option>
                <option value="LOW">Low (Early Warning / Minor Creep)</option>
              </select>
            </div>
          </div>

          {/* INCIDENT OCCURRENCE LOCATION & DETAILS SECTION */}
          <div className="rounded-xl border border-cyan-700/60 bg-cyan-950/20 p-4 space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-cyan-900/60 text-cyan-300 border border-cyan-700">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-bold text-cyan-200 text-xs block">Where Did Incident Occur? (Location & Site Details)</span>
                  <span className="text-[11px] text-cyan-300/70">Pinpoint coordinates, roadway corridor, terrain slope, and occurrence time</span>
                </div>
              </div>

              {/* Auto GPS Detection Button */}
              <button
                type="button"
                onClick={handleDetectGps}
                disabled={isDetectingGps}
                className="px-2.5 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-[11px] flex items-center gap-1.5 shadow-sm transition-all"
                title="Detect GPS from browser / device sensor"
              >
                <Crosshair className={`w-3.5 h-3.5 ${isDetectingGps ? 'animate-spin' : ''}`} />
                <span>{isDetectingGps ? 'Locking GPS...' : 'Auto-Detect GPS'}</span>
              </button>
            </div>

            {gpsStatusMessage && (
              <div className="p-2 rounded-lg bg-slate-950 border border-cyan-800 text-[11px] text-cyan-300 font-mono">
                {gpsStatusMessage}
              </div>
            )}

            {/* Region / District Selector */}
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Administrative District / Sector</label>
              <select
                value={selectedLocationId}
                onChange={(e) => {
                  setSelectedLocationId(e.target.value);
                  const loc = locations.find(l => l.id === e.target.value);
                  if (loc) {
                    setCustomLat(loc.lat);
                    setCustomLng(loc.lng);
                  }
                }}
                className="w-full bg-slate-950 border border-slate-700 text-slate-200 rounded-xl p-2.5 focus:border-cyan-500 focus:outline-none"
              >
                {locations.map(l => (
                  <option key={l.id} value={l.id}>
                    {l.flag || '📍'} {l.name} — {l.district}, {l.state} ({l.country})
                  </option>
                ))}
              </select>
            </div>

            {/* Specific Landmark / Mile Marker */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Specific Landmark / Highway Stretch
                </label>
                <input
                  type="text"
                  value={specificLandmark}
                  onChange={(e) => setSpecificLandmark(e.target.value)}
                  placeholder="e.g. NH-10 KM 29 Birik Dara, Teesta Bridge"
                  className="w-full bg-slate-950 border border-slate-700 text-slate-200 rounded-xl p-2.5 focus:border-cyan-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Occurrence Time
                </label>
                <select
                  value={occurrenceTime}
                  onChange={(e) => setOccurrenceTime(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 text-slate-200 rounded-xl p-2.5 focus:border-cyan-500 focus:outline-none"
                >
                  <option value="Just now (Live Event)">Just now (Active / Live Event)</option>
                  <option value="15 minutes ago">15 minutes ago</option>
                  <option value="30 minutes ago">30 minutes ago</option>
                  <option value="1 hour ago">1 hour ago</option>
                  <option value="Past 3-6 hours">Past 3-6 hours (Earlier today)</option>
                  <option value="Last Night">Last Night (Overnight Failure)</option>
                </select>
              </div>
            </div>

            {/* Coordinate Lat/Lng + Terrain & Weather */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
              <div>
                <label className="block text-slate-400 font-mono mb-1">Latitude (°N)</label>
                <input
                  type="number"
                  step="0.0001"
                  value={customLat}
                  onChange={(e) => setCustomLat(parseFloat(e.target.value) || 0)}
                  className="w-full bg-slate-950 border border-slate-800 text-slate-200 rounded-lg p-2 font-mono focus:border-cyan-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-mono mb-1">Longitude (°E)</label>
                <input
                  type="number"
                  step="0.0001"
                  value={customLng}
                  onChange={(e) => setCustomLng(parseFloat(e.target.value) || 0)}
                  className="w-full bg-slate-950 border border-slate-800 text-slate-200 rounded-lg p-2 font-mono focus:border-cyan-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Slope Steepness</label>
                <select
                  value={slopeSteepness}
                  onChange={(e) => setSlopeSteepness(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 text-slate-200 rounded-lg p-2 focus:border-cyan-500 focus:outline-none"
                >
                  <option value="> 45° (Very Steep Cliff)">{`> 45° (Very Steep Cliff)`}</option>
                  <option value="35° - 45° (Steep Mountain)">35° - 45° (Steep Mountain)</option>
                  <option value="20° - 35° (Moderate Slope)">20° - 35° (Moderate Slope)</option>
                  <option value="< 20° (Gentle Foothills)">{`< 20° (Gentle Foothills)`}</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Site Weather</label>
                <select
                  value={weatherCondition}
                  onChange={(e) => setWeatherCondition(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 text-slate-200 rounded-lg p-2 focus:border-cyan-500 focus:outline-none"
                >
                  <option value="Heavy Monsoon Torrent (Cloudburst)">Heavy Cloudburst</option>
                  <option value="Continuous Moderate Rain">Continuous Rain</option>
                  <option value="Dense Fog & High Moisture">Dense Mountain Fog</option>
                  <option value="Dry / Pre-monsoon Creep">Dry / Tension Creep</option>
                </select>
              </div>
            </div>
          </div>

          {/* CASUALTY & SHELTER DISPATCH SECTION */}
          <div className="rounded-xl border border-rose-800/60 bg-rose-950/20 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-rose-900/60 text-rose-300 border border-rose-700">
                  <HeartPulse className="w-4 h-4" />
                </div>
                <div>
                  <span className="font-bold text-rose-200 text-xs block">Casualty Reporting & Nearby Shelter Dispatch</span>
                  <span className="text-[11px] text-rose-300/70">Report injuries/fatalities to immediately alert nearest shelters & hospitals</span>
                </div>
              </div>

              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={hasCasualties}
                  onChange={(e) => {
                    setHasCasualties(e.target.checked);
                    if (e.target.checked && injuredCount === 0 && deceasedCount === 0) {
                      setInjuredCount(1);
                    }
                  }}
                  className="sr-only peer" 
                />
                <div className="w-9 h-5 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-rose-600"></div>
              </label>
            </div>

            {hasCasualties && (
              <div className="space-y-3.5 pt-2 border-t border-rose-900/40 animate-in fade-in">
                {/* Casualty Counters */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <div className="p-2.5 rounded-xl bg-slate-950/80 border border-rose-900/50">
                    <label className="block text-[11px] font-semibold text-rose-300 mb-1 flex items-center gap-1">
                      <HeartPulse className="w-3 h-3 text-rose-400" />
                      <span>Injured Count</span>
                    </label>
                    <input 
                      type="number" 
                      min="0" 
                      max="100"
                      value={injuredCount}
                      onChange={(e) => setInjuredCount(Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-full bg-slate-900 border border-slate-700 text-rose-200 font-bold text-sm rounded-lg p-1.5 focus:border-rose-500 focus:outline-none"
                    />
                  </div>

                  <div className="p-2.5 rounded-xl bg-slate-950/80 border border-rose-900/50">
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1 flex items-center gap-1">
                      <Skull className="w-3 h-3 text-slate-400" />
                      <span>Deceased Count</span>
                    </label>
                    <input 
                      type="number" 
                      min="0" 
                      max="100"
                      value={deceasedCount}
                      onChange={(e) => setDeceasedCount(Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-full bg-slate-900 border border-slate-700 text-slate-200 font-bold text-sm rounded-lg p-1.5 focus:border-rose-500 focus:outline-none"
                    />
                  </div>

                  <div className="p-2.5 rounded-xl bg-slate-950/80 border border-amber-900/50">
                    <label className="block text-[11px] font-semibold text-amber-300 mb-1 flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3 text-amber-400" />
                      <span>Trapped / Missing</span>
                    </label>
                    <input 
                      type="number" 
                      min="0" 
                      max="100"
                      value={trappedCount}
                      onChange={(e) => setTrappedCount(Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-full bg-slate-900 border border-slate-700 text-amber-200 font-bold text-sm rounded-lg p-1.5 focus:border-amber-500 focus:outline-none"
                    />
                  </div>

                  <div className="p-2.5 rounded-xl bg-slate-950/80 border border-red-900/50">
                    <label className="block text-[11px] font-semibold text-red-300 mb-1 flex items-center gap-1">
                      <ShieldAlert className="w-3 h-3 text-red-400" />
                      <span>Critical / ICU Care</span>
                    </label>
                    <input 
                      type="number" 
                      min="0" 
                      max="100"
                      value={criticalCount}
                      onChange={(e) => setCriticalCount(Math.max(0, parseInt(e.target.value) || 0))}
                      className="w-full bg-slate-900 border border-slate-700 text-red-200 font-bold text-sm rounded-lg p-1.5 focus:border-red-500 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Medical Needs Tags */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1.5">Required Medical Services & Equipment</label>
                  <div className="flex flex-wrap gap-1.5">
                    {medicalNeedsOptions.map(need => (
                      <button
                        type="button"
                        key={need}
                        onClick={() => toggleMedicalNeed(need)}
                        className={`text-[10px] font-semibold px-2.5 py-1 rounded-lg border transition-all ${
                          selectedNeeds.includes(need)
                            ? 'bg-rose-900/70 border-rose-500 text-rose-100 shadow-sm'
                            : 'bg-slate-950/60 border-slate-700 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {selectedNeeds.includes(need) ? '✓ ' : '+ '}{need}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Triage / Patient Notes */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-300 mb-1">Triage Notes / Patient Condition Details</label>
                  <input 
                    type="text"
                    value={triageNotes}
                    onChange={(e) => setTriageNotes(e.target.value)}
                    placeholder="e.g., 2 passengers with severe fractures, 1 unconscious from vehicle impact..."
                    className="w-full bg-slate-950 border border-slate-700 text-slate-200 rounded-xl p-2 text-xs focus:border-rose-500 focus:outline-none"
                  />
                </div>

                {/* Shelter Notification Auto-Dispatch Checkbox & Target Shelters List */}
                <div className="p-3 rounded-xl bg-slate-950/90 border border-rose-900/60 space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input 
                        type="checkbox"
                        checked={notifyShelters}
                        onChange={(e) => setNotifyShelters(e.target.checked)}
                        className="rounded border-slate-700 text-rose-600 focus:ring-rose-500"
                      />
                      <span className="font-bold text-rose-200 text-xs flex items-center gap-1.5">
                        <Send className="w-3.5 h-3.5 text-rose-400" />
                        Send alert & dispatch request to nearby shelters immediately
                      </span>
                    </label>
                    <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800">
                      Auto-Targeting
                    </span>
                  </div>

                  {notifyShelters && (
                    <div className="space-y-1.5 pt-1">
                      <span className="text-[10px] text-slate-400 block font-medium">Nearest responding relief shelters & medical facilities:</span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {nearbySheltersPreview.map(shelter => (
                          <div key={shelter.id} className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-[11px] space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-slate-200 truncate flex items-center gap-1">
                                <Building2 className="w-3 h-3 text-cyan-400 shrink-0" />
                                <span className="truncate">{shelter.name}</span>
                              </span>
                              <span className="font-mono text-[10px] text-cyan-400 shrink-0">{shelter.distanceKm} km away</span>
                            </div>
                            <div className="flex items-center gap-3 text-[10px] text-slate-400">
                              <span>Trauma Beds: <strong className="text-emerald-400 font-mono">{shelter.traumaBeds || 20}</strong></span>
                              <span>ICU: <strong className="text-cyan-400 font-mono">{shelter.icuBeds || 4}</strong></span>
                              <span>Ambulances: <strong className="text-amber-400 font-mono">{shelter.ambulancesAvailable || 2}</strong></span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Photo Selection / AI Vision Verification Demo */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-slate-300 font-semibold flex items-center gap-1.5">
                <Camera className="w-3.5 h-3.5 text-cyan-400" />
                <span>Field Image Attachment (AI Computer Vision Demo)</span>
              </label>
              <span className="text-[10px] text-slate-500">Select pre-loaded or mock image</span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {sampleImages.map((sample, idx) => (
                <div
                  key={sample.id}
                  onClick={() => {
                    setSelectedImageIndex(idx);
                    setAiAnalysisResult(null);
                  }}
                  className={`cursor-pointer rounded-xl overflow-hidden border-2 transition-all p-1 relative ${
                    selectedImageIndex === idx
                      ? 'border-cyan-500 bg-cyan-950/40 ring-2 ring-cyan-500/20'
                      : 'border-slate-800 bg-slate-950 opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={sample.url} alt={sample.title} className="w-full h-16 object-cover rounded-lg" />
                  <div className="text-[10px] text-slate-300 font-medium truncate mt-1 text-center">
                    {sample.title}
                  </div>
                </div>
              ))}
            </div>

            {/* Run AI Vision Analysis Button */}
            <div className="pt-1">
              <button
                type="button"
                onClick={handleRunAiVision}
                disabled={isAnalyzingImage}
                className="w-full py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-cyan-300 font-bold text-xs flex items-center justify-center gap-2 transition-colors"
              >
                <BrainCircuit className="w-4 h-4 text-cyan-400" />
                <span>{isAnalyzingImage ? 'Analyzing Image Features...' : 'Run AI Image Analysis'}</span>
              </button>
            </div>

            {/* AI Image Vision Result Output Box */}
            {aiAnalysisResult && (
              <div className="p-3.5 rounded-xl bg-cyan-950/40 border border-cyan-700/80 space-y-2 animate-in fade-in">
                <div className="flex items-center justify-between text-cyan-300 font-bold">
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                    AI Vision Detection Result
                  </span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-900 border border-cyan-600 text-cyan-100 font-bold">
                    {aiAnalysisResult.confidence}% Confidence
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div className="p-2 rounded bg-slate-950/70 border border-slate-800">
                    <span className="text-slate-400 block text-[10px]">Classification</span>
                    <span className="font-semibold text-slate-100">{aiAnalysisResult.detectedType}</span>
                  </div>
                  <div className="p-2 rounded bg-slate-950/70 border border-slate-800">
                    <span className="text-slate-400 block text-[10px]">Debris Volume</span>
                    <span className="font-semibold text-amber-300 font-mono">{aiAnalysisResult.debrisVolumeEstimate}</span>
                  </div>
                </div>

                <div className="text-[11px] text-slate-300 p-2 rounded bg-slate-950/70 border border-slate-800">
                  <span className="text-slate-400 block text-[10px]">Passability & Protocol:</span>
                  <span className="text-slate-200 font-medium">{aiAnalysisResult.roadPassability}</span> • {aiAnalysisResult.urgency}
                </div>
              </div>
            )}
          </div>

          {/* Description Text */}
          <div>
            <label className="block text-slate-300 font-semibold mb-1">Field Observations / Details</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe scale of blockage, injured persons, or road cutoffs..."
              className="w-full bg-slate-950 border border-slate-700 text-slate-200 rounded-xl p-2.5 focus:border-cyan-500 focus:outline-none"
            />
          </div>

          {/* Action Buttons: Cancel/Back + Submit */}
          <div className="pt-2 flex flex-col sm:flex-row items-center gap-2.5">
            <button
              type="button"
              onClick={() => setIsCitizenModalOpen(false)}
              className="w-full sm:w-auto px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
            >
              <ArrowLeft className="w-4 h-4 text-slate-400" />
              <span>Back / Cancel</span>
            </button>

            <button
              type="submit"
              className={`flex-1 w-full py-3 rounded-xl text-white font-black text-xs uppercase tracking-wider shadow-lg transition-all active:scale-98 flex items-center justify-center gap-2 ${
                hasCasualties && (injuredCount > 0 || deceasedCount > 0)
                  ? 'bg-gradient-to-r from-rose-600 via-red-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 shadow-rose-950/50'
                  : 'bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 shadow-cyan-950/50'
              }`}
            >
              <Send className="w-4 h-4" />
              <span>
                {isOfflineMode 
                  ? 'Save Report to Offline Sync Queue' 
                  : (hasCasualties && notifyShelters) 
                    ? 'Transmit Incident & Dispatch Nearby Shelters' 
                    : 'Transmit Official Incident Alert'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
