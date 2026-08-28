import React from 'react';
import { SentinelProvider, useSentinel } from './context/SentinelContext';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { OverviewPage } from './pages/OverviewPage';
import { RiskMapPage } from './pages/RiskMapPage';
import { IncidentsPage } from './pages/IncidentsPage';
import { ResponsePage } from './pages/ResponsePage';
import { IncidentReportingModal } from './features/incidents/IncidentReportingModal';

const AppContent: React.FC = () => {
  const { currentTab } = useSentinel();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-cyan-500/30 selection:text-cyan-200">
      
      {/* Top Header */}
      <Header />

      {/* Main App Layout */}
      <div className="flex-1 flex flex-col md:flex-row max-w-7xl w-full mx-auto">
        
        {/* Left Navigation Sidebar */}
        <Sidebar />

        {/* Dynamic Center Page View */}
        <main className="flex-1 min-w-0 p-4 lg:p-6 overflow-y-auto">
          {currentTab === 'overview' && <OverviewPage />}
          {currentTab === 'map' && <RiskMapPage />}
          {currentTab === 'incidents' && <IncidentsPage />}
          {currentTab === 'response' && <ResponsePage />}
        </main>

      </div>

      {/* Global Incident Reporting Modal */}
      <IncidentReportingModal />

    </div>
  );
};

export function App() {
  return (
    <SentinelProvider>
      <AppContent />
    </SentinelProvider>
  );
}

export default App;
