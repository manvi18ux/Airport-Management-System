import React from 'react';
import { useAirport } from '../context/AirportContext';
import { 
  LayoutDashboard, 
  Plane, 
  DoorClosed, 
  Luggage, 
  Users, 
  BarChart3, 
  Play, 
  Pause, 
  Sun, 
  CloudFog, 
  CloudLightning,
  Clock,
  Radio
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const { 
    time, 
    isPlaying, 
    speed, 
    weather, 
    togglePlayPause, 
    setSpeed, 
    setWeather 
  } = useAirport();

  const navigationItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'flights', label: 'Flight Control', icon: Plane },
    { id: 'gates', label: 'Gates & Terminals', icon: DoorClosed },
    { id: 'baggage', label: 'Baggage & Desks', icon: Luggage },
    { id: 'crew', label: 'Crew Rosters', icon: Users },
    { id: 'analytics', label: 'Analytics Board', icon: BarChart3 },
  ];

  return (
    <aside className="glass-panel" style={{
      height: 'calc(100vh - 32px)',
      margin: '16px',
      padding: '20px',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      borderRight: '1px solid var(--card-border)',
      position: 'sticky',
      top: '16px'
    }}>
      <div>
        {/* Logo and Brand */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '28px', borderBottom: '1px solid rgba(255, 255, 255, 0.05)', paddingBottom: '16px' }}>
          <div style={{
            background: 'linear-gradient(135deg, #00f0ff 0%, #0077ff 100%)',
            width: '36px',
            height: '36px',
            borderRadius: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 10px rgba(0, 240, 255, 0.4)'
          }}>
            <Radio size={20} color="#080c14" />
          </div>
          <div>
            <h1 style={{ fontSize: '18px', fontWeight: 700, letterSpacing: '0.05em', color: '#fff', background: 'linear-gradient(90deg, #fff, var(--primary))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>AEROOPS PRO</h1>
            <p style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 600, letterSpacing: '0.1em' }}>AIRPORT TELEMETRY</p>
          </div>
        </div>

        {/* Navigation */}
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`tab-btn ${isActive ? 'active' : ''}`}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  width: '100%',
                  textAlign: 'left',
                  padding: '12px 14px',
                  fontSize: '14px',
                  borderRadius: '8px',
                  color: isActive ? 'var(--primary)' : 'var(--text-secondary)'
                }}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Simulator Control Widget */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', borderTop: '1px solid rgba(255, 255, 255, 0.05)', paddingTop: '20px' }}>
        
        {/* Clock & Status */}
        <div className="glass-panel" style={{ padding: '12px', background: 'rgba(0, 0, 0, 0.25)', border: '1px solid rgba(255, 255, 255, 0.05)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 600, letterSpacing: '0.05em' }}>AIRPORT STANDARD TIME</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span className={`pulse-indicator ${isPlaying ? 'success' : 'warning'}`}></span>
              <span style={{ fontSize: '9px', fontWeight: 600, color: isPlaying ? 'var(--success)' : 'var(--warning)' }}>
                {isPlaying ? 'SIM ACTIVE' : 'SIM PAUSED'}
              </span>
            </div>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', justifySelf: 'start', gap: '8px' }}>
            <Clock size={16} color="var(--primary)" style={{ animation: isPlaying ? 'blink 2s infinite' : 'none' }} />
            <div className="telemetry-font" style={{ fontSize: '28px', fontWeight: 700, color: 'var(--primary)', textShadow: '0 0 10px rgba(0, 240, 255, 0.3)' }}>
              {time}
            </div>
          </div>
        </div>

        {/* Speed & Pause controls */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 500 }}>Simulation Controls</span>
            <span style={{ fontSize: '10px', color: 'var(--primary)', fontWeight: 600, fontFamily: 'var(--font-mono)' }}>{speed} min/sec</span>
          </div>
          
          <div style={{ display: 'flex', gap: '6px' }}>
            <button 
              onClick={togglePlayPause}
              className="btn-outline"
              style={{ padding: '8px', flexGrow: 1, display: 'flex', justifyContent: 'center' }}
              title={isPlaying ? "Pause Simulation" : "Resume Simulation"}
            >
              {isPlaying ? <Pause size={16} /> : <Play size={16} />}
            </button>
            
            <button 
              onClick={() => setSpeed(1)}
              className={`tab-btn ${speed === 1 ? 'active' : ''}`}
              style={{ padding: '6px 10px', fontSize: '11px', border: '1px solid rgba(255,255,255,0.05)' }}
            >
              1x
            </button>
            <button 
              onClick={() => setSpeed(5)}
              className={`tab-btn ${speed === 5 ? 'active' : ''}`}
              style={{ padding: '6px 10px', fontSize: '11px', border: '1px solid rgba(255,255,255,0.05)' }}
            >
              5x
            </button>
            <button 
              onClick={() => setSpeed(15)}
              className={`tab-btn ${speed === 15 ? 'active' : ''}`}
              style={{ padding: '6px 10px', fontSize: '11px', border: '1px solid rgba(255,255,255,0.05)' }}
            >
              15x
            </button>
          </div>
        </div>

        {/* Weather Conditions */}
        <div>
          <span style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 500, display: 'block', marginBottom: '8px' }}>Local Meteorology</span>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px' }}>
            <button 
              onClick={() => setWeather('Sunny')}
              className={`tab-btn ${weather === 'Sunny' ? 'active' : ''}`}
              style={{ 
                padding: '10px 4px', 
                display: 'flex', 
                flexDirection: 'column', 
                alignItems: 'center', 
                gap: '4px',
                border: '1px solid rgba(255,255,255,0.05)',
                color: weather === 'Sunny' ? '#fbbf24' : 'var(--text-secondary)',
                backgroundColor: weather === 'Sunny' ? 'rgba(251, 191, 36, 0.08)' : ''
              }}
              title="Sunny Conditions"
            >
              <Sun size={16} />
              <span style={{ fontSize: '10px' }}>Sunny</span>
            </button>
            <button 
              onClick={() => setWeather('Foggy')}
              className={`tab-btn ${weather === 'Foggy' ? 'active' : ''}`}
              style={{ 
                padding: '10px 4px', 
                display: 'flex', 
                flexDirection: 'column', 
                alignItems: 'center', 
                gap: '4px',
                border: '1px solid rgba(255,255,255,0.05)',
                color: weather === 'Foggy' ? '#94a3b8' : 'var(--text-secondary)',
                backgroundColor: weather === 'Foggy' ? 'rgba(148, 163, 184, 0.08)' : ''
              }}
              title="Fog / Low Visibility"
            >
              <CloudFog size={16} />
              <span style={{ fontSize: '10px' }}>Foggy</span>
            </button>
            <button 
              onClick={() => setWeather('Stormy')}
              className={`tab-btn ${weather === 'Stormy' ? 'active' : ''}`}
              style={{ 
                padding: '10px 4px', 
                display: 'flex', 
                flexDirection: 'column', 
                alignItems: 'center', 
                gap: '4px',
                border: '1px solid rgba(255,255,255,0.05)',
                color: weather === 'Stormy' ? '#ef4444' : 'var(--text-secondary)',
                backgroundColor: weather === 'Stormy' ? 'rgba(239, 68, 68, 0.08)' : ''
              }}
              title="Severe Storms (Auto-Delays)"
            >
              <CloudLightning size={16} />
              <span style={{ fontSize: '10px' }}>Stormy</span>
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
};
