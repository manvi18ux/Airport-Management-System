import React, { useState } from 'react';
import { useAirport } from '../context/AirportContext';
import { Luggage, ShieldAlert, ArrowRightLeft, Clock, RefreshCw, X } from 'lucide-react';

export const BaggageTrack: React.FC = () => {
  const { baggageBelts, checkInCounters, flights, assignBaggageBelt } = useAirport();
  
  const [selectedBeltId, setSelectedBeltId] = useState<string | null>(null);
  const [showAssignForm, setShowAssignForm] = useState(false);
  const [flightToAssign, setFlightToAssign] = useState('');
  const [beltError, setBeltError] = useState<string | null>(null);

  const selectedBelt = baggageBelts.find(b => b.id === selectedBeltId);
  const assignedFlight = selectedBelt?.flightId 
    ? flights.find(f => f.id === selectedBelt.flightId) 
    : null;

  // Find arrived flights that don't have baggage belts assigned
  const arrivedWithoutBelt = flights.filter(f => 
    f.type === 'Arrival' && 
    f.status === 'Arrived' && 
    !f.baggageBeltId
  );

  const handleAssignSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBeltId || !flightToAssign) return;

    const result = assignBaggageBelt(flightToAssign, selectedBeltId);
    if (result.success) {
      setShowAssignForm(false);
      setFlightToAssign('');
      setBeltError(null);
    } else {
      setBeltError(result.error || 'Failed to assign baggage belt.');
    }
  };

  const handleBeltClick = (id: string) => {
    setSelectedBeltId(id);
    setShowAssignForm(false);
    setFlightToAssign('');
    setBeltError(null);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Header */}
      <div>
        <h2 style={{ fontSize: '24px', fontWeight: 700, letterSpacing: '0.02em' }}>Baggage & Check-In Logistics</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '4px' }}>
          Monitor landside passenger check-in desks and airside baggage carousel claims.
        </p>
      </div>

      {/* Main Layout Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '2fr 1fr',
        gap: '24px'
      }}>
        {/* Left Side: Baggage Belts & Check-in Desks */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Baggage Claims Section */}
          <div className="glass-panel" style={{ padding: '20px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Luggage size={18} color="var(--primary)" />
              Baggage Claim Carousels
            </h3>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
              gap: '16px'
            }}>
              {baggageBelts.map(belt => {
                const isActive = belt.status === 'Active';
                const isMaintenance = belt.status === 'Maintenance';
                const flight = flights.find(f => f.id === belt.flightId);
                const isSelected = selectedBeltId === belt.id;

                let cardBorder = 'rgba(255,255,255,0.06)';
                let pulseColor = 'success';

                if (isActive) {
                  cardBorder = 'rgba(0, 240, 255, 0.2)';
                  pulseColor = 'primary';
                } else if (isMaintenance) {
                  cardBorder = 'rgba(245, 158, 11, 0.15)';
                  pulseColor = 'warning';
                }

                return (
                  <div
                    key={belt.id}
                    onClick={() => handleBeltClick(belt.id)}
                    className="glass-panel"
                    style={{
                      padding: '16px',
                      cursor: 'pointer',
                      borderWidth: isSelected ? '2px' : '1px',
                      borderColor: isSelected ? 'var(--primary)' : cardBorder,
                      boxShadow: isSelected ? '0 0 15px rgba(0, 240, 255, 0.15)' : '',
                      background: isSelected ? 'rgba(0, 240, 255, 0.03)' : '',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '12px',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className="telemetry-font" style={{ fontSize: '16px', fontWeight: 700 }}>
                        {belt.name}
                      </span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span className={`pulse-indicator ${pulseColor}`}></span>
                        <span style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>
                          {belt.status}
                        </span>
                      </div>
                    </div>

                    <div style={{ borderTop: '1px solid rgba(255,255,255,0.04)', paddingTop: '8px' }}>
                      {isActive && flight ? (
                        <div>
                          <p className="telemetry-font" style={{ fontSize: '12px', fontWeight: 700, color: 'var(--primary)' }}>
                            {flight.flightNumber}
                          </p>
                          <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                            from {flight.origin}
                          </p>
                        </div>
                      ) : isMaintenance ? (
                        <p style={{ fontSize: '11px', color: 'var(--warning)' }}>Carousel offline for inspection</p>
                      ) : (
                        <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Idle - Available</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Check-In Desk Section */}
          <div className="glass-panel" style={{ padding: '20px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <RefreshCw size={18} color="var(--primary)" />
              Passenger Check-In Desks
            </h3>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
              gap: '16px'
            }}>
              {checkInCounters.map(counter => {
                const isOpen = counter.status === 'Open';
                const isFull = counter.status === 'Full';
                const flight = flights.find(f => f.id === counter.flightId);
                
                let queueColor = 'var(--success)';
                if (counter.queueSize > 12) queueColor = 'var(--warning)';
                if (counter.queueSize > 22) queueColor = 'var(--danger)';

                return (
                  <div 
                    key={counter.id}
                    className="glass-panel"
                    style={{
                      padding: '14px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '10px',
                      background: 'rgba(0,0,0,0.1)',
                      border: '1px solid rgba(255,255,255,0.04)'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '13px', fontWeight: 600 }}>{counter.name}</span>
                      <span style={{ 
                        fontSize: '9px', 
                        padding: '2px 6px', 
                        borderRadius: '3px',
                        background: isOpen ? 'rgba(16, 185, 129, 0.08)' : isFull ? 'rgba(239, 68, 68, 0.08)' : 'rgba(255,255,255,0.03)',
                        color: isOpen ? 'var(--success)' : isFull ? 'var(--danger)' : 'var(--text-muted)',
                        border: '1px solid transparent',
                        borderColor: isOpen ? 'rgba(16, 185, 129, 0.2)' : isFull ? 'rgba(239, 68, 68, 0.2)' : 'rgba(255,255,255,0.05)'
                      }}>
                        {counter.status}
                      </span>
                    </div>

                    <div style={{ minHeight: '40px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                      {flight && (isOpen || isFull) ? (
                        <div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Flight</span>
                            <span className="telemetry-font" style={{ fontSize: '11px', fontWeight: 700, color: 'var(--primary)' }}>{flight.flightNumber}</span>
                          </div>
                          {/* Queue indicator meter */}
                          <div style={{ marginTop: '6px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', color: 'var(--text-muted)', marginBottom: '2px' }}>
                              <span>Queue load</span>
                              <span style={{ color: queueColor }}>{counter.queueSize} passengers</span>
                            </div>
                            <div style={{ width: '100%', height: '4px', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: '2px', overflow: 'hidden' }}>
                              <div style={{ 
                                width: `${Math.min(100, (counter.queueSize / 30) * 100)}%`, 
                                height: '100%', 
                                backgroundColor: queueColor,
                                borderRadius: '2px',
                                transition: 'width 0.5s ease'
                              }}></div>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <p style={{ fontSize: '11px', color: 'var(--text-muted)', fontStyle: 'italic' }}>Desk Offline</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

        {/* Right Side Detail/Control Panel */}
        <div className="glass-panel" style={{ padding: '24px', height: 'fit-content' }}>
          {!selectedBelt ? (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
              <Luggage size={48} style={{ margin: '0 auto 16px', display: 'block', opacity: 0.3 }} />
              <p style={{ fontSize: '14px' }}>Select a Baggage Carousel belt from the grid to adjust arrivals mappings and view current operations.</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '16px' }}>
                <div>
                  <h3 style={{ fontSize: '20px', fontWeight: 700 }} className="telemetry-font">{selectedBelt.name}</h3>
                  <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>AIRSIDE LOGISTICS</span>
                </div>
                <span className={`status-pill ${selectedBelt.status === 'Active' ? 'boarding' : selectedBelt.status === 'Maintenance' ? 'delayed' : 'scheduled'}`}>
                  {selectedBelt.status}
                </span>
              </div>

              {/* Occupant Detail */}
              <div>
                <h4 style={{ fontSize: '11px', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px' }}>
                  Assigned Cargo Source
                </h4>
                {assignedFlight ? (
                  <div className="glass-panel" style={{ padding: '14px', border: '1px solid rgba(255,255,255,0.05)', background: 'rgba(0,0,0,0.1)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <span className="telemetry-font" style={{ fontWeight: 700, color: 'var(--primary)' }}>{assignedFlight.flightNumber}</span>
                      <span style={{ fontSize: '11px', color: 'var(--success)', fontWeight: 500 }}>Unloading Bags</span>
                    </div>
                    <p style={{ fontSize: '13px', fontWeight: 500 }}>{assignedFlight.airline}</p>
                    <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                      Origin: {assignedFlight.origin}
                    </p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: 'var(--text-muted)', marginTop: '8px' }}>
                      <Clock size={12} />
                      <span>Arrived at: {assignedFlight.actualTime || assignedFlight.scheduleTime}</span>
                    </div>
                  </div>
                ) : (
                  <div style={{ padding: '12px', background: 'rgba(255,255,255,0.02)', borderRadius: '6px', border: '1px dashed rgba(255,255,255,0.05)', textAlign: 'center', color: 'var(--text-muted)', fontSize: '12px' }}>
                    No flight currently feeding this carousel.
                  </div>
                )}
              </div>

              {/* Assignment Form Toggle */}
              {selectedBelt.status !== 'Maintenance' && (
                <div>
                  {!showAssignForm ? (
                    <button 
                      onClick={() => setShowAssignForm(true)}
                      className="btn-outline"
                      style={{ width: '100%', fontSize: '13px', padding: '8px 12px', justifyContent: 'center' }}
                    >
                      <ArrowRightLeft size={14} />
                      <span>Map Incoming Cargo</span>
                    </button>
                  ) : (
                    <form onSubmit={handleAssignSubmit} className="glass-panel" style={{ padding: '14px', border: '1px solid var(--primary)', background: 'rgba(0,0,0,0.15)' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                        <span style={{ fontSize: '12px', fontWeight: 600 }}>Link arrived flight</span>
                        <button type="button" onClick={() => setShowAssignForm(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                          <X size={16} />
                        </button>
                      </div>

                      {beltError && (
                        <div style={{ fontSize: '11px', color: 'var(--danger)', display: 'flex', gap: '4px', alignItems: 'center', marginBottom: '10px' }}>
                          <ShieldAlert size={12} />
                          <span>{beltError}</span>
                        </div>
                      )}

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        <select 
                          value={flightToAssign}
                          onChange={(e) => setFlightToAssign(e.target.value)}
                          className="form-select"
                          style={{ width: '100%', fontSize: '12px' }}
                        >
                          <option value="">Select Arrival Flight...</option>
                          {arrivedWithoutBelt.map(f => (
                            <option key={f.id} value={f.id}>
                              {f.flightNumber} ({f.airline}) - Landed {f.actualTime || f.scheduleTime}
                            </option>
                          ))}
                        </select>

                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button type="button" onClick={() => setShowAssignForm(false)} className="btn-outline" style={{ flexGrow: 1, padding: '6px', fontSize: '12px', justifyContent: 'center' }}>
                            Cancel
                          </button>
                          <button type="submit" className="btn-primary" style={{ flexGrow: 1, padding: '6px', fontSize: '12px', justifyContent: 'center' }} disabled={!flightToAssign}>
                            Assign Carousel
                          </button>
                        </div>
                      </div>
                    </form>
                  )}
                </div>
              )}

              {/* Tips Section */}
              <div className="glass-panel" style={{ padding: '12px', background: 'rgba(255,255,255,0.01)', borderColor: 'rgba(255,255,255,0.03)', fontSize: '11px', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
                <strong style={{ color: 'var(--primary)', display: 'block', marginBottom: '4px' }}>Carousel Allocation Standard</strong>
                When arrivals land, the dispatcher assigns a free baggage belt. Luggage processing automatically expires and frees the belt 60 minutes after the flight landing timestamp.
              </div>
            </div>
          )}
        </div>
      </div>

    </div>
  );
};
