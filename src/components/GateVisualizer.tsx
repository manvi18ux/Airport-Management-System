import React, { useState } from 'react';
import { useAirport } from '../context/AirportContext';
import type { Gate } from '../context/AirportContext';
import { DoorClosed, ShieldAlert, ArrowRightLeft, Clock, ShieldCheck, Wrench, X } from 'lucide-react';

export const GateVisualizer: React.FC = () => {
  const { gates, flights, assignGate } = useAirport();
  const [selectedGateId, setSelectedGateId] = useState<string | null>(null);
  
  // Re-assign form state
  const [showAssignForm, setShowAssignForm] = useState(false);
  const [flightToAssign, setFlightToAssign] = useState('');
  const [assignError, setAssignError] = useState<string | null>(null);

  const selectedGate = gates.find(g => g.id === selectedGateId);

  // Active flights at the selected gate
  const currentFlight = selectedGate?.occupiedByFlightId 
    ? flights.find(f => f.id === selectedGate.occupiedByFlightId)
    : flights.find(f => f.gateId === selectedGate?.id && (f.status === 'Boarding' || f.status === 'Arrived'));

  // Scheduled queue at the selected gate (excluding completed ones)
  const scheduledQueue = selectedGate
    ? flights
        .filter(f => f.gateId === selectedGate.id && f.id !== currentFlight?.id && f.status !== 'Departed' && f.status !== 'Cancelled' && f.status !== 'Arrived')
        .sort((a, b) => a.scheduleTime.localeCompare(b.scheduleTime))
    : [];

  // Filter flights eligible for gate assignment
  const assignableFlights = flights.filter(f => 
    f.status !== 'Departed' && 
    f.status !== 'Cancelled' && 
    f.status !== 'Arrived' &&
    f.gateId !== selectedGateId
  );

  const handleAssignSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGateId || !flightToAssign) return;

    const result = assignGate(flightToAssign, selectedGateId);
    if (result.success) {
      setShowAssignForm(false);
      setFlightToAssign('');
      setAssignError(null);
    } else {
      setAssignError(result.error || 'Failed to assign flight to this gate.');
    }
  };

  const handleGateClick = (id: string) => {
    setSelectedGateId(id);
    setShowAssignForm(false);
    setFlightToAssign('');
    setAssignError(null);
  };

  // Group gates by Terminal
  const terminalAGates = gates.filter(g => g.terminal === 'A');
  const terminalBGates = gates.filter(g => g.terminal === 'B');

  const renderGateCard = (gate: Gate) => {
    const isOccupied = gate.status === 'Occupied';
    const isMaintenance = gate.status === 'Maintenance';
    const isAvailable = gate.status === 'Available';

    // Find if any flight is currently boarding or docked here
    const flight = flights.find(f => f.id === gate.occupiedByFlightId);

    let borderColor = 'rgba(255, 255, 255, 0.08)';
    let pulseClass = 'success';

    if (isOccupied) {
      borderColor = 'rgba(239, 68, 68, 0.25)';
      pulseClass = 'danger';
    } else if (isMaintenance) {
      borderColor = 'rgba(245, 158, 11, 0.25)';
      pulseClass = 'warning';
    } else {
      borderColor = 'rgba(16, 185, 129, 0.25)';
    }

    const isSelected = selectedGateId === gate.id;

    return (
      <div 
        key={gate.id}
        onClick={() => handleGateClick(gate.id)}
        className="glass-panel"
        style={{
          padding: '16px',
          cursor: 'pointer',
          borderWidth: isSelected ? '2px' : '1px',
          borderColor: isSelected ? 'var(--primary)' : borderColor,
          boxShadow: isSelected ? '0 0 15px rgba(0, 240, 255, 0.15)' : '',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          height: '130px',
          transition: 'all 0.2s ease',
          background: isSelected ? 'rgba(0, 240, 255, 0.04)' : ''
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600 }}>GATE</span>
            <h4 style={{ fontSize: '24px', fontWeight: 700 }} className="telemetry-font">
              {gate.name}
            </h4>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span className={`pulse-indicator ${pulseClass}`}></span>
            <span style={{ fontSize: '10px', color: 'var(--text-secondary)', fontWeight: 500 }}>
              {isAvailable ? 'FREE' : isOccupied ? 'DOCKED' : 'OFFLINE'}
            </span>
          </div>
        </div>

        <div style={{ borderTop: '1px solid rgba(255,255,255,0.03)', paddingTop: '8px', marginTop: '8px' }}>
          {isOccupied && flight ? (
            <div>
              <p style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)' }}>{flight.flightNumber}</p>
              <p style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>
                {flight.type === 'Departure' ? `to ${flight.destination}` : `from ${flight.origin}`}
              </p>
            </div>
          ) : isMaintenance ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--warning)', fontSize: '11px' }}>
              <Wrench size={12} />
              <span>Offline - Tech Refit</span>
            </div>
          ) : (
            <span style={{ fontSize: '11px', color: 'var(--success)' }}>Ready for Assignment</span>
          )}
        </div>
      </div>
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Header */}
      <div>
        <h2 style={{ fontSize: '24px', fontWeight: 700, letterSpacing: '0.02em' }}>Terminal & Gate Map</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '4px' }}>
          Visual layout of Gate docking positions, flight allocations, and maintenance status.
        </p>
      </div>

      {/* Grid: Terminal map (left) & detail drawer (right) */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '2fr 1fr',
        gap: '24px'
      }}>
        {/* Terminal Map Area */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Terminal A */}
          <div className="glass-panel" style={{ padding: '20px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--primary)' }}></span>
              Terminal A (Gates A1 - A4)
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '16px' }}>
              {terminalAGates.map(renderGateCard)}
            </div>
          </div>

          {/* Terminal B */}
          <div className="glass-panel" style={{ padding: '20px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#a855f7' }}></span>
              Terminal B (Gates B1 - B4)
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '16px' }}>
              {terminalBGates.map(renderGateCard)}
            </div>
          </div>
        </div>

        {/* Detail Panel */}
        <div className="glass-panel" style={{ padding: '24px', height: 'fit-content' }}>
          {!selectedGate ? (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
              <DoorClosed size={48} style={{ margin: '0 auto 16px', display: 'block', opacity: 0.3 }} />
              <p style={{ fontSize: '14px' }}>Select a Gate from the map to view detailed occupancies, logs, and assignment queues.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {/* Title Info */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '16px' }}>
                <div>
                  <h3 style={{ fontSize: '20px', fontWeight: 700 }} className="telemetry-font">Gate {selectedGate.name}</h3>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600 }}>TERMINAL {selectedGate.terminal}</span>
                </div>
                <span className={`status-pill ${selectedGate.status.toLowerCase()}`}>
                  {selectedGate.status}
                </span>
              </div>

              {/* Occupant Detail */}
              <div>
                <h4 style={{ fontSize: '11px', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px' }}>
                  Current Docked Flight
                </h4>
                {currentFlight ? (
                  <div className="glass-panel" style={{ padding: '14px', border: '1px solid rgba(255,255,255,0.05)', background: 'rgba(0,0,0,0.1)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <span className="telemetry-font" style={{ fontWeight: 700, color: 'var(--primary)' }}>{currentFlight.flightNumber}</span>
                      <span className={`status-pill ${currentFlight.status.toLowerCase()}`} style={{ fontSize: '10px', padding: '2px 8px' }}>
                        {currentFlight.status}
                      </span>
                    </div>
                    <p style={{ fontSize: '13px', fontWeight: 500 }}>{currentFlight.airline}</p>
                    <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                      {currentFlight.type === 'Departure' ? `Destination: ${currentFlight.destination}` : `Origin: ${currentFlight.origin}`}
                    </p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: 'var(--text-muted)', marginTop: '8px' }}>
                      <Clock size={12} />
                      <span>Scheduled: {currentFlight.scheduleTime}</span>
                    </div>
                  </div>
                ) : selectedGate.status === 'Maintenance' ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px', background: 'rgba(245, 158, 11, 0.05)', border: '1px solid rgba(245, 158, 11, 0.15)', borderRadius: '6px', color: 'var(--warning)', fontSize: '13px' }}>
                    <Wrench size={16} />
                    <span>Gate closed for scheduled engineering. No flights can be assigned.</span>
                  </div>
                ) : (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px', background: 'rgba(16, 185, 129, 0.05)', border: '1px solid rgba(16, 185, 129, 0.15)', borderRadius: '6px', color: 'var(--success)', fontSize: '13px' }}>
                    <ShieldCheck size={16} />
                    <span>Gate unoccupied. Available for immediate taxiing.</span>
                  </div>
                )}
              </div>

              {/* Assignment Form Toggle */}
              {selectedGate.status !== 'Maintenance' && (
                <div>
                  {!showAssignForm ? (
                    <button 
                      onClick={() => setShowAssignForm(true)}
                      className="btn-outline"
                      style={{ width: '100%', fontSize: '13px', padding: '8px 12px', justifyContent: 'center' }}
                    >
                      <ArrowRightLeft size={14} />
                      <span>Reassign / Dock Flight</span>
                    </button>
                  ) : (
                    <form onSubmit={handleAssignSubmit} className="glass-panel" style={{ padding: '14px', border: '1px solid var(--primary)', background: 'rgba(0,0,0,0.15)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                        <span style={{ fontSize: '12px', fontWeight: 600 }}>Dock Flight to {selectedGate.name}</span>
                        <button type="button" onClick={() => setShowAssignForm(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                          <X size={16} />
                        </button>
                      </div>

                      {assignError && (
                        <div style={{ fontSize: '11px', color: 'var(--danger)', display: 'flex', gap: '4px', alignItems: 'center', marginBottom: '10px' }}>
                          <ShieldAlert size={12} />
                          <span>{assignError}</span>
                        </div>
                      )}

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        <select 
                          value={flightToAssign}
                          onChange={(e) => setFlightToAssign(e.target.value)}
                          className="form-select"
                          style={{ width: '100%', fontSize: '12px' }}
                        >
                          <option value="">Select Flight...</option>
                          {assignableFlights.map(f => (
                            <option key={f.id} value={f.id}>
                              {f.flightNumber} ({f.airline}) - {f.scheduleTime}
                            </option>
                          ))}
                        </select>

                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button type="button" onClick={() => setShowAssignForm(false)} className="btn-outline" style={{ flexGrow: 1, padding: '6px', fontSize: '12px', justifyContent: 'center' }}>
                            Cancel
                          </button>
                          <button type="submit" className="btn-primary" style={{ flexGrow: 1, padding: '6px', fontSize: '12px', justifyContent: 'center' }} disabled={!flightToAssign}>
                            Confirm
                          </button>
                        </div>
                      </div>
                    </form>
                  )}
                </div>
              )}

              {/* Scheduled Queue */}
              <div>
                <h4 style={{ fontSize: '11px', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px' }}>
                  Upcoming Departures/Arrivals Queue
                </h4>
                {scheduledQueue.length === 0 ? (
                  <p style={{ fontSize: '12px', color: 'var(--text-muted)', fontStyle: 'italic' }}>No subsequent slots scheduled.</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {scheduledQueue.map(f => (
                      <div 
                        key={f.id} 
                        style={{
                          display: 'flex', 
                          justifyContent: 'space-between', 
                          alignItems: 'center', 
                          padding: '8px 10px', 
                          background: 'rgba(255,255,255,0.02)', 
                          borderRadius: '4px',
                          border: '1px solid rgba(255,255,255,0.04)'
                        }}
                      >
                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                          <span className="telemetry-font" style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-primary)' }}>{f.flightNumber}</span>
                          <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>{f.type === 'Departure' ? `to ${f.destination}` : `from ${f.origin}`}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: 'var(--text-secondary)' }} className="telemetry-font">
                          <Clock size={10} />
                          <span>{f.scheduleTime}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

    </div>
  );
};
