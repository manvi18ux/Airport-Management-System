import React, { useState } from 'react';
import { useAirport } from '../context/AirportContext';
import { Users, ShieldAlert, Award, UserCheck, X } from 'lucide-react';

export const CrewPlanner: React.FC = () => {
  const { crews, flights, assignCrewToFlight, gates } = useAirport();
  
  const [selectedFlightId, setSelectedFlightId] = useState<string | null>(null);
  const [assignError, setAssignError] = useState<string | null>(null);

  const selectedFlight = flights.find(f => f.id === selectedFlightId);

  // Filter flights that require crew assignments (active or scheduled departures)
  const activeFlights = flights.filter(f => f.status !== 'Departed' && f.status !== 'Cancelled');

  const handleCrewToggle = (crewId: string) => {
    if (!selectedFlight) return;
    setAssignError(null);

    const isCurrentlyAssigned = selectedFlight.crewIds.includes(crewId);
    let updatedCrewIds = [...selectedFlight.crewIds];

    if (isCurrentlyAssigned) {
      updatedCrewIds = updatedCrewIds.filter(id => id !== crewId);
    } else {
      updatedCrewIds.push(crewId);
    }

    const result = assignCrewToFlight(selectedFlight.id, updatedCrewIds);
    if (!result.success) {
      setAssignError(result.error || 'Failed to update crew assignment.');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Header */}
      <div>
        <h2 style={{ fontSize: '24px', fontWeight: 700, letterSpacing: '0.02em' }}>Crew Allocator & Planner</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '4px' }}>
          Schedule pilot crews, attendants, and flight operations personnel. Verify duty rest hours limit.
        </p>
      </div>

      {/* Grid: Flights list (left) & Crew roster (right) */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1.2fr 1.8fr',
        gap: '24px'
      }}>
        {/* Left Side: Flights List for Allocation */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Award size={18} color="var(--primary)" />
            Crew Operations Board
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', overflowY: 'auto', maxHeight: '550px' }}>
            {activeFlights.map(flight => {
              const isSelected = selectedFlightId === flight.id;
              const hasCrew = flight.crewIds.length >= 3; // basic checklist
              const captainAssigned = crews.some(c => flight.crewIds.includes(c.id) && c.role === 'Captain');
              const foAssigned = crews.some(c => flight.crewIds.includes(c.id) && c.role === 'First Officer');

              let alertBorder = 'rgba(255,255,255,0.04)';
              if (isSelected) alertBorder = 'var(--primary)';
              else if (!captainAssigned || !foAssigned) alertBorder = 'rgba(239, 68, 68, 0.15)';
              else if (!hasCrew) alertBorder = 'rgba(245, 158, 11, 0.15)';

              return (
                <div
                  key={flight.id}
                  onClick={() => {
                    setSelectedFlightId(flight.id);
                    setAssignError(null);
                  }}
                  className="glass-panel"
                  style={{
                    padding: '14px',
                    cursor: 'pointer',
                    background: isSelected ? 'rgba(0, 240, 255, 0.03)' : '',
                    borderColor: alertBorder,
                    borderWidth: isSelected ? '2px' : '1px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="telemetry-font" style={{ fontWeight: 700, color: 'var(--primary)' }}>
                      {flight.flightNumber}
                    </span>
                    <span style={{ 
                      fontSize: '10px', 
                      color: flight.type === 'Departure' ? '#38bdf8' : '#4ade80'
                    }}>
                      {flight.type} ({flight.scheduleTime})
                    </span>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                    <span>{flight.destination}</span>
                    <span style={{ color: 'var(--text-secondary)' }}>
                      Gate {gates.find(g => g.id === flight.gateId)?.name || flight.gateId}
                    </span>
                  </div>

                  {/* Crewing Indicators */}
                  <div style={{ 
                    display: 'flex', 
                    flexWrap: 'wrap', 
                    gap: '6px', 
                    marginTop: '4px',
                    borderTop: '1px solid rgba(255,255,255,0.03)',
                    paddingTop: '6px'
                  }}>
                    <span style={{
                      fontSize: '9px',
                      padding: '2px 6px',
                      borderRadius: '3px',
                      background: captainAssigned ? 'rgba(16, 185, 129, 0.08)' : 'rgba(239, 68, 68, 0.08)',
                      color: captainAssigned ? 'var(--success)' : 'var(--danger)',
                      border: '1px solid',
                      borderColor: captainAssigned ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)'
                    }}>
                      Captain: {captainAssigned ? 'YES' : 'NO'}
                    </span>
                    <span style={{
                      fontSize: '9px',
                      padding: '2px 6px',
                      borderRadius: '3px',
                      background: foAssigned ? 'rgba(16, 185, 129, 0.08)' : 'rgba(239, 68, 68, 0.08)',
                      color: foAssigned ? 'var(--success)' : 'var(--danger)',
                      border: '1px solid',
                      borderColor: foAssigned ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)'
                    }}>
                      First Officer: {foAssigned ? 'YES' : 'NO'}
                    </span>
                    <span style={{
                      fontSize: '9px',
                      padding: '2px 6px',
                      borderRadius: '3px',
                      background: 'rgba(255, 255, 255, 0.05)',
                      color: 'var(--text-secondary)',
                      border: '1px solid rgba(255,255,255,0.08)'
                    }}>
                      Crew: {flight.crewIds.length} Assigned
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Side: Crew Roster / Assignment Panel */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {selectedFlight ? (
            <div>
              {/* Header Info for Selected Flight */}
              <div style={{ 
                borderBottom: '1px solid rgba(255, 255, 255, 0.05)', 
                paddingBottom: '16px', 
                marginBottom: '16px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <div>
                  <h3 style={{ fontSize: '18px', fontWeight: 600 }}>
                    Allocate Flight Crew: <span className="telemetry-font" style={{ color: 'var(--primary)' }}>{selectedFlight.flightNumber}</span>
                  </h3>
                  <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                    Route: {selectedFlight.origin} &rarr; {selectedFlight.destination} | Sched: {selectedFlight.scheduleTime}
                  </p>
                </div>
                <button 
                  onClick={() => setSelectedFlightId(null)}
                  style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
                >
                  <X size={20} />
                </button>
              </div>

              {/* Assignment Error Warnings */}
              {assignError && (
                <div style={{
                  background: 'rgba(239, 68, 68, 0.08)',
                  color: 'var(--danger)',
                  border: '1px solid rgba(239, 68, 68, 0.2)',
                  padding: '10px 12px',
                  borderRadius: '6px',
                  fontSize: '13px',
                  marginBottom: '16px',
                  display: 'flex',
                  gap: '8px',
                  alignItems: 'center'
                }}>
                  <ShieldAlert size={16} />
                  <span>{assignError}</span>
                </div>
              )}

              {/* Roster Selection Grid */}
              <h4 style={{ fontSize: '12px', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '12px' }}>
                Operational Roster Directory
              </h4>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '12px' }}>
                {crews.map(crew => {
                  const isAssigned = selectedFlight.crewIds.includes(crew.id);
                  const isOverworked = crew.currentHours >= crew.maxHours;
                  
                  // Check if crew member is busy with another overlapping flight
                  const concurrentFlight = flights.find(f => 
                    f.id !== selectedFlight.id &&
                    f.crewIds.includes(crew.id) &&
                    f.status !== 'Departed' && f.status !== 'Cancelled' && f.status !== 'Arrived'
                  );

                  let activeHoursColor = 'var(--success)';
                  if (crew.currentHours > 30) activeHoursColor = 'var(--warning)';
                  if (isOverworked) activeHoursColor = 'var(--danger)';

                  return (
                    <div
                      key={crew.id}
                      onClick={() => !isOverworked && handleCrewToggle(crew.id)}
                      className="glass-panel"
                      style={{
                        padding: '12px',
                        cursor: isOverworked ? 'not-allowed' : 'pointer',
                        borderColor: isAssigned ? 'var(--success)' : 'rgba(255,255,255,0.04)',
                        borderWidth: isAssigned ? '1.5px' : '1px',
                        background: isAssigned ? 'rgba(16, 185, 129, 0.03)' : isOverworked ? 'rgba(239, 68, 68, 0.02)' : 'rgba(0,0,0,0.1)',
                        opacity: isOverworked ? 0.6 : 1,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '8px',
                        transition: 'all 0.2s ease'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                          <p style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>{crew.name}</p>
                          <span style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 500 }}>
                            {crew.role}
                          </span>
                        </div>
                        {isAssigned && <UserCheck size={16} color="var(--success)" />}
                      </div>

                      {/* Overlap Busy Warning */}
                      {concurrentFlight && (
                        <div style={{ fontSize: '9px', color: 'var(--warning)', display: 'flex', gap: '4px', alignItems: 'center' }}>
                          <ShieldAlert size={10} />
                          <span>Assigned to {concurrentFlight.flightNumber}</span>
                        </div>
                      )}

                      {/* Flight Hours limit bar */}
                      <div style={{ marginTop: '4px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '9px', color: 'var(--text-muted)', marginBottom: '2px' }}>
                          <span>Duty Hours (Weekly)</span>
                          <span style={{ color: activeHoursColor }}>{crew.currentHours} / {crew.maxHours} hrs</span>
                        </div>
                        <div style={{ width: '100%', height: '3px', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: '2px', overflow: 'hidden' }}>
                          <div style={{ 
                            width: `${(crew.currentHours / crew.maxHours) * 100}%`, 
                            height: '100%', 
                            backgroundColor: activeHoursColor 
                          }}></div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-muted)' }}>
              <Users size={48} style={{ margin: '0 auto 16px', display: 'block', opacity: 0.3 }} />
              <p style={{ fontSize: '14px' }}>Select an active flight from the Operations Board on the left to review minimum qualifications, check fatigue ratings, and allocate crew members.</p>
            </div>
          )}
        </div>
      </div>

    </div>
  );
};
