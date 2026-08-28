# SENTINEL-NER 🛡️

### AI-Powered Landslide Early-Warning & Emergency-Response Platform for North Eastern Region of India

> **Core Mission Flow:**
> $$\text{MONITOR} \longrightarrow \text{PREDICT} \longrightarrow \text{WARN} \longrightarrow \text{REPORT} \longrightarrow \text{RESPOND}$$

---

## 📌 Executive Summary

**SENTINEL-NER** is a disaster intelligence platform built specifically for the fragile sub-Himalayan geography of North East India (covering critical corridors like NH-10 in Sikkim, Noney in Manipur, Sonapur in Meghalaya, Dima Hasao in Assam, and Tawang in Arunachal Pradesh). 

The platform continuously evaluates multi-parameter geological and meteorological risks, explains AI predictions to human operators, broadcasts emergency multilingual warnings (English, Hindi, Assamese), ingests citizen field reports with deterministic image verification, and dynamically computes multi-factor response priorities for civil defense and NDRF units.

---

## 🏛️ Modular Monolithic Architecture

The project is structured as a **Modular Monolith** in a single repository with clean boundaries between frontend features and backend domain modules.

```
sentinel-ner/
├── frontend/                     # React 19 + TypeScript + Vite + Tailwind CSS
│   ├── .env                      # VITE_API_BASE_URL=http://localhost:8000/api
│   ├── .env.example
│   ├── package.json
│   ├── vite.config.ts
│   └── src/
│       ├── config/               # env.ts centralized configuration
│       ├── services/             # apiClient.ts, offlineStorage.ts, api.ts
│       ├── types/                # Domain models, enums & interfaces
│       ├── components/
│       │   ├── layout/           # Header, Sidebar navigation
│       │   ├── map/              # Leaflet GIS RiskMap & compact detail drawers
│       │   └── common/           # RiskBadge & road status indicators
│       ├── features/
│       │   ├── risk/             # Explainable AI breakdown & What-If simulator
│       │   ├── simulation/       # Primary Rainfall Hackathon Cascade Demo
│       │   ├── alerts/           # Critical Broadcast Banner & Alert Center
│       │   ├── incidents/        # Ground Incident Reporting & AI Photo Analysis
│       │   ├── sensors/          # IoT Soil Moisture & Inclinometer Telemetry
│       │   └── response/         # Multi-Factor Priority Matrix & Road Corridors
│       └── pages/
│           ├── OverviewPage.tsx  # Executive disaster intelligence dashboard
│           ├── RiskMapPage.tsx   # Geospatial mapping & what-if simulator
│           ├── IncidentsPage.tsx # Field queue verification & response actions
│           └── ResponsePage.tsx  # Resource dispatch & transport lifelines
│
├── backend/                      # Node.js + Express + TypeScript (Modular Monolith)
│   ├── .env                      # PORT=8000, CORS_ORIGIN=http://localhost:3000
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── config/               # Centralized backend configuration
│       ├── middleware/           # Centralized error handler & validation
│       ├── types/                # Shared backend domain types
│       ├── data/                 # Synthetic NE India dataset (10 locs, 10 sensors, 8 roads, 10 villages)
│       ├── modules/
│       │   ├── risk/             # AI Risk Engine (Weighted multi-factor model)
│       │   ├── simulation/       # 4-Stage Rainfall cascade simulation engine
│       │   ├── incidents/        # Incident submission & verification
│       │   ├── alerts/           # Multi-lingual alert dispatching
│       │   ├── sensors/          # IoT telemetry simulation
│       │   ├── response/         # Multi-criteria emergency ranking
│       │   ├── weather/          # Precipitation forecasting
│       │   └── satellite/        # SAR & optical overpass telemetry
│       └── server.ts             # REST API server & routing
│
├── .env.example
└── README.md
```

---

## 🧠 AI Risk Engine & Explainable Intelligence

The platform uses a transparent, weighted prototype risk engine to ensure full explainability:

$$\text{Risk Score} = 0.30 \cdot \text{Rainfall} + 0.25 \cdot \text{Soil Moisture} + 0.20 \cdot \text{Slope} + 0.15 \cdot \text{Historical Landslides} + 0.10 \cdot \text{Terrain Vulnerability}$$

### Risk Thresholds
| Score Range | Risk Level | Indicator Color | Recommended Response Action |
|:---:|:---:|:---:|:---|
| **0 – 30** | `LOW` | 🟢 Emerald | Routine monitoring; standard parameters |
| **31 – 50** | `MODERATE` | 🟡 Yellow | Continued observation; inspect drainage systems |
| **51 – 70** | `HIGH` | 🟠 Amber | Deploy field monitoring; issue travel advisory |
| **71 – 100** | `CRITICAL` | 🔴 Red | Immediate slope inspection; traffic closure & evacuation |

---

## 📡 REST API Reference

All backend responses follow a unified structure:
```json
{
  "success": true,
  "data": { ... },
  "message": "Optional descriptive status"
}
```

### Key Endpoints

| Method | Endpoint | Description |
|:---|:---|:---|
| `GET` | `/api/health` | Service health status & demo mode indicator |
| `GET` | `/api/risk` | Get all monitored regional risk locations |
| `GET` | `/api/risk/:locationId` | Get specific location risk and explanation |
| `POST` | `/api/risk/calculate` | Calculate risk score from arbitrary inputs |
| `GET` | `/api/incidents` | Fetch all active and historical incidents |
| `POST` | `/api/incidents` | Submit a new field/citizen ground report |
| `PATCH` | `/api/incidents/:id` | Update incident status (`VERIFY`, `DISPATCH`, `RESOLVE`) |
| `GET` | `/api/alerts` | Fetch active early-warning alerts |
| `PATCH` | `/api/alerts/:id` | Update alert state (`ACKNOWLEDGE`, `DISPATCH`, `RESOLVE`) |
| `GET` | `/api/sensors` | Fetch readings for 10 sub-surface IoT telemetry nodes |
| `POST` | `/api/sensors/simulate-update` | Trigger synthetic sensor telemetry updates |
| `GET` | `/api/roads` | Fetch connectivity state of 8 highway corridors |
| `GET` | `/api/response/priorities` | Fetch dynamically ranked village response queue |
| `POST` | `/api/simulation/run` | Advance rainfall cascade (`stage: 0 | 1 | 2 | 3`) |
| `POST` | `/api/simulation/reset` | Reset simulation state to baseline |

---

## 🚀 Quick Start Guide

### Prerequisites
- **Node.js:** v18.0.0 or later
- **npm:** v9.0.0 or later

### 1. Backend Setup
```bash
# Navigate to backend
cd backend

# Install dependencies
npm install

# Start development API server (port 8000)
npm start
```
*Backend is accessible at: `http://localhost:8000/api`*

### 2. Frontend Setup
```bash
# Open a new terminal and navigate to frontend
cd frontend

# Install dependencies
npm install

# Start Vite dev server (port 3000)
npm run dev
```
*Dashboard is accessible at: `http://localhost:3000`*

---

## ⚡ Hackathon Live Demo Flow

To demonstrate the full platform capabilities to evaluators:

1. **Executive Dashboard (`http://localhost:3000`):**
   - Review live KPIs (Critical Zones, High Risk Zones, Active Alerts, Blocked Roads).
   - Inspect the **Highest-Risk Spotlight** for `NH-10, East Sikkim` (Risk: 87/100, CRITICAL).
2. **Explainable AI (XAI):**
   - Review the *“WHY IS THIS LOCATION AT RISK?”* breakdown showing weighted impacts of Rainfall, Soil Moisture, Slope, and Historical Landslides.
3. **Disaster Simulation Cascade:**
   - Click **`RUN RAINFALL SIMULATION`** at the top.
   - Watch the state automatically cascade:
     - **Base:** Rain = 40mm, Moisture = 45%, Risk = 28 (`LOW`), NH-10 `OPEN`.
     - **Stage 1:** Rain = 80mm, Moisture = 58%, Risk = 42 (`MODERATE`).
     - **Stage 2:** Rain = 120mm, Moisture = 72%, Risk = 58 (`HIGH`), NH-10 `PARTIALLY_BLOCKED`.
     - **Stage 3:** Rain = 180mm, Moisture = 82%, Risk = 87 (`CRITICAL`), NH-10 `BLOCKED`.
   - A pulsing **`CRITICAL LANDSLIDE WARNING`** broadcast banner appears.
4. **Multilingual Alert Broadcasts:**
   - On the warning banner, toggle between **English**, **हिन्दी (Hindi)**, and **অসমীয়া (Assamese)** to preview localized citizen warnings.
   - Click **`ACKNOWLEDGE`** or **`DISPATCH TEAM`** to update response logs.
5. **Interactive What-If Scenario Simulator:**
   - Go to the **Risk Map** tab, adjust sliders (Rainfall, Soil Saturation, Slope Angle), and click **`CALCULATE RISK`**.
6. **Citizen Reporting & AI Demo Image Analysis:**
   - Click **`REPORT INCIDENT`** in the top right.
   - Attach a ground photograph to trigger the **AI DEMO ANALYSIS** (identifies surface cracks, soil displacement, road obstruction, confidence: 86%).
   - Submit the report (`INC-XXXX`) and observe it entering the **Incidents Queue** with status `NEW`.
7. **Emergency Prioritization:**
   - Switch to the **Response** tab to view auto-ranked settlements (`Singtam`, `Noney`) sorted by Risk + Road Blockage + Population.
8. **Offline Mode & Sync:**
   - Toggle **`ONLINE`** to **`OFFLINE MODE`** in the header.
   - Submit a new incident report while offline (persisted locally in offline storage with a `SYNC NOW (N)` badge).
   - Toggle back to Online and click **`SYNC NOW`** to synchronize data with the backend.

---

## 🔑 Configuration & API Keys

> **Note:** **NO external API keys or paid third-party services are required to run this application.**

- The platform is designed to be **100% self-contained and hackathon-ready** using built-in synthetic datasets and mathematical risk models.
- Map tiles are rendered via free OpenStreetMap / CartoDB raster layers (no token needed).
- All configuration settings can be adjusted via environment files:

### Frontend Environment (`frontend/.env`)
```env
VITE_API_BASE_URL=http://localhost:8000/api
VITE_DEMO_MODE=true
```

### Backend Environment (`backend/.env`)
```env
PORT=8000
HOST=0.0.0.0
CORS_ORIGIN=http://localhost:3000
API_PREFIX=/api
DEMO_MODE=true
```
