import React, { useState } from 'react';
import { useSentinel } from '../../context/SentinelContext';
import { IncidentType, Severity, IncidentData } from '../../types';
import { X, Camera, MapPin, Sparkles, CheckCircle2, AlertTriangle, UploadCloud, RefreshCw } from 'lucide-react';
import { RiskBadge } from '../../components/common/RiskBadge';

export const IncidentReportingModal: React.FC = () => {
  const { isReportModalOpen, closeReportModal, submitIncidentReport } = useSentinel();

  const [type, setType] = useState<IncidentType>('LANDSLIDE');
  const [locationName, setLocationName] = useState('NH-10 Km 38, East Sikkim');
  const [district, setDistrict] = useState('East Sikkim');
  const [lat, setLat] = useState<number>(27.3389);
  const [lng, setLng] = useState<number>(88.6065);
  const [severity, setSeverity] = useState<Severity>('HIGH');
  const [description, setDescription] = useState('Observed soil movement and widening ground cracks along the highway embankment.');
  const [reportedBy, setReportedBy] = useState('Citizen Reporter');
  const [peopleHarmed, setPeopleHarmed] = useState<number>(0);
  const [injuredCount, setInjuredCount] = useState<number>(0);
  const [deceasedCount, setDeceasedCount] = useState<number>(0);
  const [medicalNeeds, setMedicalNeeds] = useState('Pain relief, dehydration support, basic first aid, and trauma triage.');
  const [recommendedMedicines, setRecommendedMedicines] = useState('Paracetamol, ORS, antiseptic wipes, sterile dressings, oxygen support if needed.');

  // Image and AI demo analysis state
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isAnalyzingImage, setIsAnalyzingImage] = useState(false);
  const [aiAnalysisResult, setAiAnalysisResult] = useState<{
    detectedFeatures: string[];
    estimatedSeverity: Severity;
    confidence: number;
    recommendedAction: string;
  } | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionSuccess, setSubmissionSuccess] = useState<string | null>(null);
  const [isGettingGps, setIsGettingGps] = useState(false);

  if (!isReportModalOpen) return null;

  // Handle GPS location query
  const handleGetLocation = () => {
    setIsGettingGps(true);
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLat(Number(pos.coords.latitude.toFixed(4)));
          setLng(Number(pos.coords.longitude.toFixed(4)));
          setLocationName(`GPS: ${pos.coords.latitude.toFixed(4)}°N, ${pos.coords.longitude.toFixed(4)}°E`);
          setIsGettingGps(false);
        },
        (err) => {
          console.warn('Geolocation failed or permission denied, using fallback', err.message);
          // Fallback demo coordinates
          setLat(27.3389);
          setLng(88.6065);
          setLocationName('NH-10 Birik Dara (Demo Fallback)');
          setDistrict('East Sikkim');
          setIsGettingGps(false);
        },
        { timeout: 5000 }
      );
    } else {
      setLat(27.3389);
      setLng(88.6065);
      setLocationName('NH-10 Birik Dara (Demo Fallback)');
      setIsGettingGps(false);
    }
  };

  // Handle File Upload and AI Analysis
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    // Check size (< 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setUploadError('File exceeds maximum size of 5MB. Please upload a smaller image.');
      return;
    }

    // Check file type
    if (!file.type.startsWith('image/')) {
      setUploadError('Unsupported file format. Please upload JPG, PNG, or WEBP images.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setImagePreview(reader.result as string);
      // Run AI Demo Analysis
      setIsAnalyzingImage(true);
      setTimeout(() => {
        setAiAnalysisResult({
          detectedFeatures: [
            'Surface cracks detected (12cm width)',
            'Soil displacement & tension fissures',
            'Possible slope instability',
            'Road obstruction danger',
          ],
          estimatedSeverity: 'HIGH',
          confidence: 86,
          recommendedAction: 'Field inspection recommended. Dispatch geotechnical assessment unit.',
        });
        setIsAnalyzingImage(false);
      }, 700);
    };
    reader.onerror = () => {
      setUploadError('Error reading image file.');
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const newInc = await submitIncidentReport({
        type,
        locationName,
        district,
        lat,
        lng,
        severity,
        riskScore: severity === 'CRITICAL' ? 88 : severity === 'HIGH' ? 72 : severity === 'MEDIUM' ? 52 : 28,
        description: `${description}\n\nReporter: ${reportedBy}\nPeople harmed: ${peopleHarmed}\nInjured: ${injuredCount}\nDeceased: ${deceasedCount}\nMedical needs: ${medicalNeeds}\nRecommended medicines: ${recommendedMedicines}`,
        imageUrl: imagePreview || undefined,
        aiAnalysis: aiAnalysisResult || undefined,
      });

      setSubmissionSuccess(newInc.id);
      setTimeout(() => {
        setSubmissionSuccess(null);
        closeReportModal();
      }, 1400);
    } catch (err) {
      console.error('Failed to submit report', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700/80 rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200 my-8">
        
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800 bg-slate-950/60">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-red-950/80 border border-red-500/40 flex items-center justify-center text-red-400">
              <Camera className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-tight">
                Submit Ground Incident Report
              </h3>
              <p className="text-xs text-slate-400">
                Citizen & field responder real-time hazard verification
              </p>
            </div>
          </div>
          <button
            onClick={closeReportModal}
            className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Success Alert */}
        {submissionSuccess && (
          <div className="m-5 p-4 rounded-xl bg-emerald-950/90 border border-emerald-500 flex items-center gap-3 text-emerald-200">
            <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" />
            <div>
              <h4 className="font-bold text-sm">Report submitted successfully!</h4>
              <p className="text-xs font-mono text-emerald-300">
                Incident ID: <strong>{submissionSuccess}</strong> &bull; Status: Pending Verification
              </p>
            </div>
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
          
          {/* Incident Type & Severity Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono uppercase font-semibold text-slate-300 mb-1.5">
                Incident Hazard Type
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as IncidentType)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-cyan-500"
              >
                <option value="LANDSLIDE">Landslide</option>
                <option value="CRACK">Ground / Slope Crack</option>
                <option value="SLOPE_MOVEMENT">Slope Movement</option>
                <option value="ROAD_BLOCKAGE">Road Blockage</option>
                <option value="FALLING_ROCKS">Falling Rocks</option>
                <option value="FLOODING">Flash Flooding</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-mono uppercase font-semibold text-slate-300 mb-1.5">
                Observed Severity
              </label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value as Severity)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-cyan-500"
              >
                <option value="LOW">Low - Minor debris / small crack</option>
                <option value="MEDIUM">Medium - Partial road obstruction</option>
                <option value="HIGH">High - Significant slope displacement</option>
                <option value="CRITICAL">Critical - Road blocked / settlements threatened</option>
              </select>
            </div>
          </div>

          {/* Location & GPS Fallback */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-mono uppercase font-semibold text-slate-300">
                Location Name / Landmark
              </label>
              <button
                type="button"
                onClick={handleGetLocation}
                disabled={isGettingGps}
                className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1 font-medium cursor-pointer"
              >
                <MapPin className={`w-3.5 h-3.5 ${isGettingGps ? 'animate-bounce' : ''}`} />
                <span>{isGettingGps ? 'Fetching GPS...' : 'Use Current GPS'}</span>
              </button>
            </div>
            <input
              type="text"
              required
              value={locationName}
              onChange={(e) => setLocationName(e.target.value)}
              placeholder="e.g. NH-10 Km 42 near Birik Dara"
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-cyan-500"
            />
            <div className="flex gap-2 text-xs text-slate-500 font-mono">
              <span>District: {district}</span>
              <span>Lat: {lat}°</span>
              <span>Lng: {lng}°</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block text-xs font-mono uppercase font-semibold text-slate-300">
              Reported by
              <input
                value={reportedBy}
                onChange={(e) => setReportedBy(e.target.value)}
                placeholder="Citizen reporter name"
                className="mt-1.5 w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-cyan-500"
              />
            </label>

            <label className="block text-xs font-mono uppercase font-semibold text-slate-300">
              People harmed
              <input
                type="number"
                min={0}
                value={peopleHarmed}
                onChange={(e) => setPeopleHarmed(Number(e.target.value) || 0)}
                className="mt-1.5 w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-cyan-500"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block text-xs font-mono uppercase font-semibold text-slate-300">
              Injured
              <input
                type="number"
                min={0}
                value={injuredCount}
                onChange={(e) => setInjuredCount(Number(e.target.value) || 0)}
                className="mt-1.5 w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-cyan-500"
              />
            </label>

            <label className="block text-xs font-mono uppercase font-semibold text-slate-300">
              Deceased
              <input
                type="number"
                min={0}
                value={deceasedCount}
                onChange={(e) => setDeceasedCount(Number(e.target.value) || 0)}
                className="mt-1.5 w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-cyan-500"
              />
            </label>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-mono uppercase font-semibold text-slate-300 mb-1.5">
              Incident Description & Details
            </label>
            <textarea
              rows={2}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe observations, current weather, affected roads or settlements..."
              className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-sm text-slate-100 focus:outline-none focus:border-cyan-500"
            />
          </div>

          <div className="grid grid-cols-1 gap-4">
            <label className="block text-xs font-mono uppercase font-semibold text-slate-300">
              Immediate medical needs
              <textarea
                rows={2}
                value={medicalNeeds}
                onChange={(e) => setMedicalNeeds(e.target.value)}
                className="mt-1.5 w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-sm text-slate-100 focus:outline-none focus:border-cyan-500"
              />
            </label>

            <label className="block text-xs font-mono uppercase font-semibold text-slate-300">
              Suggested medicine names
              <textarea
                rows={2}
                value={recommendedMedicines}
                onChange={(e) => setRecommendedMedicines(e.target.value)}
                className="mt-1.5 w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-sm text-slate-100 focus:outline-none focus:border-cyan-500"
              />
            </label>
          </div>

          {/* Photo Upload & AI Demo Analysis */}
          <div className="space-y-2 border border-slate-800 rounded-xl p-3.5 bg-slate-950/60">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-mono uppercase font-semibold text-slate-300">
                Ground Photograph (Optional)
              </label>
              <span className="text-[11px] text-slate-500">Max 5MB (JPG, PNG)</span>
            </div>

            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="block w-full text-xs text-slate-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-slate-800 file:text-cyan-400 hover:file:bg-slate-700 cursor-pointer"
            />

            {uploadError && (
              <p className="text-xs text-red-400 flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5" /> {uploadError}
              </p>
            )}

            {/* AI DEMO ANALYSIS BOX */}
            {imagePreview && (
              <div className="mt-3 p-3 rounded-lg bg-slate-900 border border-cyan-900/60 space-y-2.5">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-cyan-400">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>AI DEMO ANALYSIS</span>
                  </div>
                  <span className="text-[10px] font-mono bg-cyan-950 text-cyan-300 px-2 py-0.5 rounded border border-cyan-800">
                    Confidence: 86%
                  </span>
                </div>

                {isAnalyzingImage ? (
                  <div className="flex items-center justify-center py-4 text-xs text-cyan-300 gap-2">
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Processing computer vision analysis...</span>
                  </div>
                ) : (
                  aiAnalysisResult && (
                    <div className="space-y-2 text-xs">
                      <div>
                        <span className="text-slate-400 text-[11px] block font-mono">Possible Indicators:</span>
                        <ul className="list-disc list-inside text-slate-200 space-y-0.5 mt-0.5">
                          {aiAnalysisResult.detectedFeatures.map((f, i) => (
                            <li key={i}>{f}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="flex items-center justify-between pt-1 text-[11px] text-slate-300">
                        <span>Estimated Severity: <strong className="text-amber-400">HIGH</strong></span>
                        <span className="text-slate-400">Recommendation: Field inspection recommended</span>
                      </div>
                    </div>
                  )
                )}
              </div>
            )}
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={closeReportModal}
              className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow-lg shadow-red-950 transition-all cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? 'Submitting Report...' : 'SUBMIT REPORT'}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
