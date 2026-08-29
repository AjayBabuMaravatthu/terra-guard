import React from 'react';
import { SentinelProvider, useSentinel } from './context/SentinelContext';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { OverviewPage } from './pages/OverviewPage';
import { RiskMapPage } from './pages/RiskMapPage';
import { IncidentsPage } from './pages/IncidentsPage';
import { ResponsePage } from './pages/ResponsePage';
import { IncidentReportingModal } from './features/incidents/IncidentReportingModal';
import { OperationsAssistant } from './components/assistant/OperationsAssistant';
import { SignUpModal } from './components/auth/SignUpModal';

const AppContent: React.FC = () => {
  const { currentTab } = useSentinel();
  const [isAssistantOpen, setIsAssistantOpen] = React.useState(false);
  const [isSignupOpen, setIsSignupOpen] = React.useState(false);

  React.useEffect(() => {
    const handleToggle = () => setIsAssistantOpen((prev) => !prev);
    window.addEventListener('terra-assistant-toggle', handleToggle);
    return () => window.removeEventListener('terra-assistant-toggle', handleToggle);
  }, []);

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

      <OperationsAssistant isOpen={isAssistantOpen} onClose={() => setIsAssistantOpen(false)} />
      <SignUpModal isOpen={isSignupOpen} onClose={() => setIsSignupOpen(false)} />

      <button
        onClick={() => setIsAssistantOpen((prev) => !prev)}
        className="fixed bottom-5 left-5 z-40 flex items-center gap-2 rounded-full border border-cyan-500/50 bg-cyan-500/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-cyan-200 shadow-lg shadow-cyan-950/40 backdrop-blur-md transition hover:bg-cyan-500/20"
      >
        <span className="inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
        AI CHAT
      </button>

      <button
        onClick={() => setIsSignupOpen(true)}
        className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full border border-cyan-500/50 bg-cyan-500/15 px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-cyan-100 shadow-lg shadow-cyan-950/40 backdrop-blur-md transition hover:bg-cyan-500/25"
      >
        <span className="inline-flex h-2.5 w-2.5 rounded-full bg-amber-400 animate-pulse" />
        SIGN UP
      </button>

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
