import { useState } from 'react';
import { AirportProvider } from './context/AirportContext';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { FlightManager } from './components/FlightManager';
import { GateVisualizer } from './components/GateVisualizer';
import { BaggageTrack } from './components/BaggageTrack';
import { CrewPlanner } from './components/CrewPlanner';
import { Analytics } from './components/Analytics';

function AppContent() {
  const [activeTab, setActiveTab] = useState<string>('dashboard');

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'flights':
        return <FlightManager />;
      case 'gates':
        return <GateVisualizer />;
      case 'baggage':
        return <BaggageTrack />;
      case 'crew':
        return <CrewPlanner />;
      case 'analytics':
        return <Analytics />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="app-container">
      <div className="sidebar-wrapper">
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      </div>
      <main className="main-content">
        {renderContent()}
      </main>
    </div>
  );
}

function App() {
  return (
    <AirportProvider>
      <AppContent />
    </AirportProvider>
  );
}

export default App;
