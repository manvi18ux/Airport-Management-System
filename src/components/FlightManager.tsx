import React, { useState } from 'react';
import type { Flight } from '../context/AirportContext';
import { useAirport } from '../context/AirportContext';
import { Plus, Edit2, Trash2, ShieldAlert, X } from 'lucide-react';

export const FlightManager: React.FC = () => {
  const { 
    flights, 
    gates, 
    addFlight, 
    editFlight, 
    deleteFlight, 
    updateFlightStatus,
  } = useAirport();

  // Filters
  const [filterType, setFilterType] = useState<'All' | 'Departure' | 'Arrival'>('All');
  const [filterStatus, setFilterStatus] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Modals state
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [showEditModal, setShowEditModal] = useState<boolean>(false);
  const [selectedFlight, setSelectedFlight] = useState<Flight | null>(null);

  // Form Fields State
  const [flightNumber, setFlightNumber] = useState('');
  const [airline, setAirline] = useState('');
  const [type, setType] = useState<'Departure' | 'Arrival'>('Departure');
  const [origin, setOrigin] = useState('ORD (Local)');
  const [destination, setDestination] = useState('');
  const [scheduleTime, setScheduleTime] = useState('12:00');
  const [gateId, setGateId] = useState('');
  const [status, setStatus] = useState<Flight['status']>('Scheduled');
  
  // Validation feedback
  const [formError, setFormError] = useState<string | null>(null);

  // Set default values when open modal
  const handleOpenAddModal = () => {
    setFlightNumber('');
    setAirline('');
    setType('Departure');
    setOrigin('ORD (Local)');
    setDestination('');
    setScheduleTime('12:00');
    // Set first available gate as default
    const availableGates = gates.filter(g => g.status === 'Available');
    setGateId(availableGates.length > 0 ? availableGates[0].id : gates[0]?.id || '');
    setStatus('Scheduled');
    setFormError(null);
    setShowAddModal(true);
  };

  const handleOpenEditModal = (flight: Flight) => {
    setSelectedFlight(flight);
    setFlightNumber(flight.flightNumber);
    setAirline(flight.airline);
    setType(flight.type);
    setOrigin(flight.origin);
    setDestination(flight.destination);
    setScheduleTime(flight.scheduleTime);
    setGateId(flight.gateId);
    setStatus(flight.status);
    setFormError(null);
    setShowEditModal(true);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!flightNumber || !airline || !destination || !scheduleTime || !gateId) {
      setFormError('Please fill out all required fields.');
      return;
    }

    const assignedGate = gates.find(g => g.id === gateId);
    const terminal = assignedGate ? assignedGate.terminal : 'A';

    const result = addFlight({
      flightNumber: flightNumber.toUpperCase(),
      airline,
      type,
      origin: type === 'Arrival' ? origin : 'ORD (Local)',
      destination: type === 'Departure' ? destination : 'ORD (Local)',
      scheduleTime,
      actualTime: scheduleTime,
      gateId,
      status,
      crewIds: [],
      terminal,
    });

    if (result.success) {
      setShowAddModal(false);
      setFormError(null);
    } else {
      setFormError(result.error || 'Failed to schedule flight due to gate conflict.');
    }
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFlight) return;
    if (!flightNumber || !airline || !destination || !scheduleTime || !gateId) {
      setFormError('Please fill out all required fields.');
      return;
    }

    const assignedGate = gates.find(g => g.id === gateId);
    const terminal = assignedGate ? assignedGate.terminal : 'A';

    const result = editFlight({
      ...selectedFlight,
      flightNumber: flightNumber.toUpperCase(),
      airline,
      type,
      origin: type === 'Arrival' ? origin : 'ORD (Local)',
      destination: type === 'Departure' ? destination : 'ORD (Local)',
      scheduleTime,
      gateId,
      status,
      terminal,
    });

    if (result.success) {
      setShowEditModal(false);
      setSelectedFlight(null);
      setFormError(null);
    } else {
      setFormError(result.error || 'Failed to update flight.');
    }
  };

  // Filtered flights
  const filteredFlights = flights.filter(f => {
    const matchesType = filterType === 'All' || f.type === filterType;
    const matchesStatus = filterStatus === 'All' || f.status === filterStatus;
    const matchesSearch = 
      f.flightNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.airline.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.destination.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.origin.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesType && matchesStatus && matchesSearch;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Header and Controls */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2 style={{ fontSize: '24px', fontWeight: 700, letterSpacing: '0.02em' }}>Flight Control Center</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '4px' }}>
            Schedule new services, assign departure/arrival slots, and coordinate statuses.
          </p>
        </div>
        <button onClick={handleOpenAddModal} className="btn-primary">
          <Plus size={16} />
          <span>Schedule Flight</span>
        </button>
      </div>

      {/* Filters Panel */}
      <div className="glass-panel" style={{ padding: '16px', display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button 
            onClick={() => setFilterType('All')}
            className={`tab-btn ${filterType === 'All' ? 'active' : ''}`}
            style={{ fontSize: '13px', padding: '6px 12px' }}
          >
            All Flights
          </button>
          <button 
            onClick={() => setFilterType('Departure')}
            className={`tab-btn ${filterType === 'Departure' ? 'active' : ''}`}
            style={{ fontSize: '13px', padding: '6px 12px' }}
          >
            Departures
          </button>
          <button 
            onClick={() => setFilterType('Arrival')}
            className={`tab-btn ${filterType === 'Arrival' ? 'active' : ''}`}
            style={{ fontSize: '13px', padding: '6px 12px' }}
          >
            Arrivals
          </button>
        </div>

        <div style={{ display: 'flex', gap: '12px', flexGrow: 1, justifySelf: 'end', maxWidth: '500px', flexWrap: 'wrap' }}>
          <select 
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="form-select"
            style={{ fontSize: '13px', flexGrow: 1 }}
          >
            <option value="All">All Statuses</option>
            <option value="Scheduled">Scheduled</option>
            <option value="Boarding">Boarding</option>
            <option value="Arrived">Arrived</option>
            <option value="Delayed">Delayed</option>
            <option value="Cancelled">Cancelled</option>
            <option value="Departed">Departed</option>
          </select>

          <input 
            type="text" 
            placeholder="Search by flight number, airline, or destination..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="form-input"
            style={{ fontSize: '13px', flexGrow: 2 }}
          />
        </div>
      </div>

      {/* Main Flights Grid/Table */}
      <div className="glass-panel" style={{ padding: '20px' }}>
        {filteredFlights.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
            No flights found matching the specified filters.
          </div>
        ) : (
          <div className="custom-table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Flight</th>
                  <th>Airline</th>
                  <th>Origin &rarr; Dest</th>
                  <th>Sched Time</th>
                  <th>Est Time</th>
                  <th>Gate</th>
                  <th>Terminal</th>
                  <th>Crew Count</th>
                  <th>Status Control</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredFlights.map((flight) => (
                  <tr key={flight.id}>
                    <td className="telemetry-font" style={{ fontWeight: 700, color: 'var(--primary)' }}>
                      {flight.flightNumber}
                    </td>
                    <td style={{ fontWeight: 500 }}>{flight.airline}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px' }}>
                        <span style={{ color: flight.type === 'Departure' ? '#38bdf8' : 'var(--text-muted)' }}>{flight.origin}</span>
                        <span style={{ color: 'var(--text-muted)' }}>&rarr;</span>
                        <span style={{ color: flight.type === 'Arrival' ? '#4ade80' : 'var(--text-primary)' }}>{flight.destination}</span>
                      </div>
                    </td>
                    <td className="telemetry-font">{flight.scheduleTime}</td>
                    <td className="telemetry-font" style={{ 
                      color: flight.status === 'Delayed' ? 'var(--warning)' : 
                             flight.status === 'Cancelled' ? 'var(--danger)' : 'var(--text-secondary)'
                    }}>
                      {flight.actualTime || flight.scheduleTime}
                    </td>
                    <td className="telemetry-font">
                      Gate {gates.find(g => g.id === flight.gateId)?.name || flight.gateId}
                    </td>
                    <td>
                      <span style={{ 
                        fontSize: '11px', 
                        padding: '2px 6px', 
                        background: 'rgba(255, 255, 255, 0.05)', 
                        borderRadius: '3px',
                        border: '1px solid rgba(255, 255, 255, 0.08)'
                      }}>
                        T-{flight.terminal}
                      </span>
                    </td>
                    <td>
                      <span className="telemetry-font" style={{ 
                        color: flight.crewIds.length < 3 ? 'var(--warning)' : 'var(--text-primary)' 
                      }}>
                        {flight.crewIds.length} Assigned
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '4px' }}>
                        {flight.status !== 'Departed' && flight.status !== 'Cancelled' && (
                          <>
                            {flight.type === 'Departure' && flight.status === 'Scheduled' && (
                              <button 
                                onClick={() => updateFlightStatus(flight.id, 'Boarding')}
                                className="tab-btn" 
                                style={{ padding: '3px 8px', fontSize: '11px', color: '#38bdf8', border: '1px solid rgba(56, 189, 248, 0.15)' }}
                              >
                                Board
                              </button>
                            )}
                            {flight.type === 'Departure' && flight.status === 'Boarding' && (
                              <button 
                                onClick={() => updateFlightStatus(flight.id, 'Departed')}
                                className="tab-btn" 
                                style={{ padding: '3px 8px', fontSize: '11px', color: '#10b981', border: '1px solid rgba(16, 185, 129, 0.15)' }}
                              >
                                Depart
                              </button>
                            )}
                            {flight.type === 'Arrival' && flight.status === 'Scheduled' && (
                              <button 
                                onClick={() => updateFlightStatus(flight.id, 'Arrived')}
                                className="tab-btn" 
                                style={{ padding: '3px 8px', fontSize: '11px', color: '#10b981', border: '1px solid rgba(16, 185, 129, 0.15)' }}
                              >
                                Land
                              </button>
                            )}
                            {flight.status !== 'Delayed' && (
                              <button 
                                onClick={() => updateFlightStatus(flight.id, 'Delayed')}
                                className="tab-btn" 
                                style={{ padding: '3px 8px', fontSize: '11px', color: 'var(--warning)', border: '1px solid rgba(245, 158, 11, 0.15)' }}
                              >
                                Delay
                              </button>
                            )}
                            <button 
                              onClick={() => updateFlightStatus(flight.id, 'Cancelled')}
                              className="tab-btn" 
                              style={{ padding: '3px 8px', fontSize: '11px', color: 'var(--danger)', border: '1px solid rgba(239, 68, 68, 0.15)' }}
                            >
                              Cancel
                            </button>
                          </>
                        )}
                        {(flight.status === 'Departed' || flight.status === 'Cancelled' || flight.status === 'Arrived') && (
                          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Locked</span>
                        )}
                      </div>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '6px' }}>
                        <button 
                          onClick={() => handleOpenEditModal(flight)} 
                          className="tab-btn"
                          style={{ padding: '6px', display: 'flex', alignItems: 'center' }}
                          title="Edit Flight details"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button 
                          onClick={() => deleteFlight(flight.id)} 
                          className="tab-btn"
                          style={{ padding: '6px', color: 'var(--danger)', display: 'flex', alignItems: 'center' }}
                          title="Delete / Cancel Flight"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ADD FLIGHT MODAL */}
      {showAddModal && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0, 0, 0, 0.75)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000,
          backdropFilter: 'blur(4px)'
        }}>
          <div className="glass-panel" style={{
            width: '90%',
            maxWidth: '500px',
            padding: '24px',
            background: 'var(--bg-secondary)',
            border: '1px solid var(--primary)',
            boxShadow: '0 0 25px rgba(0, 240, 255, 0.15)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 600 }}>Schedule Flight Operations</h3>
              <button onClick={() => setShowAddModal(false)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            {formError && (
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
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleAddSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Flight Number*</label>
                  <input 
                    type="text" 
                    placeholder="e.g. AA-402"
                    value={flightNumber}
                    onChange={(e) => setFlightNumber(e.target.value)}
                    className="form-input"
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Carrier Airline*</label>
                  <input 
                    type="text" 
                    placeholder="e.g. American Airlines"
                    value={airline}
                    onChange={(e) => setAirline(e.target.value)}
                    className="form-input"
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Operation Type</label>
                  <select 
                    value={type}
                    onChange={(e) => setType(e.target.value as 'Departure' | 'Arrival')}
                    className="form-select"
                  >
                    <option value="Departure">Departure</option>
                    <option value="Arrival">Arrival</option>
                  </select>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Scheduled Slot (HH:MM)*</label>
                  <input 
                    type="text" 
                    value={scheduleTime}
                    onChange={(e) => setScheduleTime(e.target.value)}
                    className="form-input telemetry-font"
                  />
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                  {type === 'Departure' ? 'Destination Airport*' : 'Origin Airport*'}
                </label>
                <input 
                  type="text" 
                  placeholder={type === 'Departure' ? 'e.g. LAX (Los Angeles)' : 'e.g. JFK (New York)'}
                  value={type === 'Departure' ? destination : origin}
                  onChange={(e) => type === 'Departure' ? setDestination(e.target.value) : setOrigin(e.target.value)}
                  className="form-input"
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Gate Assignment</label>
                  <select 
                    value={gateId}
                    onChange={(e) => setGateId(e.target.value)}
                    className="form-select telemetry-font"
                  >
                    {gates.map(gate => (
                      <option key={gate.id} value={gate.id}>
                        Gate {gate.name} ({gate.status})
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Initial Status</label>
                  <select 
                    value={status}
                    onChange={(e) => setStatus(e.target.value as Flight['status'])}
                    className="form-select"
                  >
                    <option value="Scheduled">Scheduled</option>
                    <option value="Boarding">Boarding</option>
                    <option value="Delayed">Delayed</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '12px' }}>
                <button type="button" onClick={() => setShowAddModal(false)} className="btn-outline" style={{ padding: '8px 16px' }}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary" style={{ padding: '8px 16px' }}>
                  Schedule Flight
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT FLIGHT MODAL */}
      {showEditModal && selectedFlight && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0, 0, 0, 0.75)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000,
          backdropFilter: 'blur(4px)'
        }}>
          <div className="glass-panel" style={{
            width: '90%',
            maxWidth: '500px',
            padding: '24px',
            background: 'var(--bg-secondary)',
            border: '1px solid var(--primary)',
            boxShadow: '0 0 25px rgba(0, 240, 255, 0.15)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: 600 }}>Modify Flight Telemetry</h3>
              <button onClick={() => setShowEditModal(false)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            {formError && (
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
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleEditSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Flight Number</label>
                  <input 
                    type="text" 
                    value={flightNumber}
                    onChange={(e) => setFlightNumber(e.target.value)}
                    className="form-input"
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Carrier Airline</label>
                  <input 
                    type="text" 
                    value={airline}
                    onChange={(e) => setAirline(e.target.value)}
                    className="form-input"
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Operation Type</label>
                  <select 
                    value={type}
                    onChange={(e) => setType(e.target.value as 'Departure' | 'Arrival')}
                    className="form-select"
                  >
                    <option value="Departure">Departure</option>
                    <option value="Arrival">Arrival</option>
                  </select>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Scheduled Time (HH:MM)</label>
                  <input 
                    type="text" 
                    value={scheduleTime}
                    onChange={(e) => setScheduleTime(e.target.value)}
                    className="form-input telemetry-font"
                  />
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                  {type === 'Departure' ? 'Destination Airport' : 'Origin Airport'}
                </label>
                <input 
                  type="text" 
                  value={type === 'Departure' ? destination : origin}
                  onChange={(e) => type === 'Departure' ? setDestination(e.target.value) : setOrigin(e.target.value)}
                  className="form-input"
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Gate Assignment</label>
                  <select 
                    value={gateId}
                    onChange={(e) => setGateId(e.target.value)}
                    className="form-select telemetry-font"
                  >
                    {gates.map(gate => (
                      <option key={gate.id} value={gate.id}>
                        Gate {gate.name} ({gate.status})
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Operational Status</label>
                  <select 
                    value={status}
                    onChange={(e) => setStatus(e.target.value as Flight['status'])}
                    className="form-select"
                  >
                    <option value="Scheduled">Scheduled</option>
                    <option value="Boarding">Boarding</option>
                    <option value="Arrived">Arrived</option>
                    <option value="Delayed">Delayed</option>
                    <option value="Cancelled">Cancelled</option>
                    <option value="Departed">Departed</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '12px' }}>
                <button type="button" onClick={() => setShowEditModal(false)} className="btn-outline" style={{ padding: '8px 16px' }}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary" style={{ padding: '8px 16px' }}>
                  Save Modifications
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
