import React from 'react';
import { useAirport } from '../context/AirportContext';
import { 
  PlaneTakeoff, 
  PlaneLanding, 
  DoorOpen, 
  AlertTriangle, 
  AlertOctagon,
  Info,
  Calendar,
  X,
  CheckCircle
} from 'lucide-react';

export const Dashboard: React.FC = () => {
  const { 
    flights, 
    gates, 
    alerts, 
    removeAlert, 
    clearAlerts,
    triggerConflictCheck
  } = useAirport();

  // Metrics Calculations
  const departures = flights.filter(f => f.type === 'Departure');
  const arrivals = flights.filter(f => f.type === 'Arrival');
  
  const occupiedGates = gates.filter(g => g.status === 'Occupied').length;
  const maintenanceGates = gates.filter(g => g.status === 'Maintenance').length;
  const totalGates = gates.length;

  const delayedFlights = flights.filter(f => f.status === 'Delayed').length;
  const cancelledFlights = flights.filter(f => f.status === 'Cancelled').length;

  // Flight filter for board (only show active or upcoming today)
  const boardFlights = [...flights]
    .sort((a, b) => a.scheduleTime.localeCompare(b.scheduleTime))
    .slice(0, 8); // top 8 flights for telemetry board

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header Banner */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '24px', fontWeight: 700, letterSpacing: '0.02em' }}>Operations Dashboard</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '4px' }}>
            Real-time terminal telemetry, logistics management, and scheduling boards.
          </p>
        </div>
        <button 
          onClick={triggerConflictCheck} 
          className="btn-primary"
          style={{ fontSize: '13px', padding: '8px 16px' }}
        >
          Run Telemetry Scan
        </button>
      </div>

      {/* Metric Cards Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '16px'
      }}>
        {/* Metric 1 */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <span style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Active Departures
            </span>
            <h3 style={{ fontSize: '28px', fontWeight: 700, marginTop: '8px' }} className="telemetry-font">
              {departures.filter(f => f.status !== 'Departed').length}
              <span style={{ fontSize: '14px', color: 'var(--text-muted)', marginLeft: '6px', fontWeight: 400 }}>
                / {departures.length} total
              </span>
            </h3>
          </div>
          <div style={{ padding: '12px', borderRadius: '8px', background: 'rgba(0, 240, 255, 0.08)', color: 'var(--primary)' }}>
            <PlaneTakeoff size={24} />
          </div>
        </div>

        {/* Metric 2 */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <span style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Active Arrivals
            </span>
            <h3 style={{ fontSize: '28px', fontWeight: 700, marginTop: '8px' }} className="telemetry-font">
              {arrivals.filter(f => f.status !== 'Arrived').length}
              <span style={{ fontSize: '14px', color: 'var(--text-muted)', marginLeft: '6px', fontWeight: 400 }}>
                / {arrivals.length} total
              </span>
            </h3>
          </div>
          <div style={{ padding: '12px', borderRadius: '8px', background: 'rgba(16, 185, 129, 0.08)', color: 'var(--success)' }}>
            <PlaneLanding size={24} />
          </div>
        </div>

        {/* Metric 3 */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <span style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Gate Occupancy
            </span>
            <h3 style={{ fontSize: '28px', fontWeight: 700, marginTop: '8px' }} className="telemetry-font">
              {occupiedGates}
              <span style={{ fontSize: '14px', color: 'var(--text-muted)', marginLeft: '6px', fontWeight: 400 }}>
                / {totalGates - maintenanceGates} active
              </span>
            </h3>
          </div>
          <div style={{ padding: '12px', borderRadius: '8px', background: 'rgba(245, 158, 11, 0.08)', color: 'var(--warning)' }}>
            <DoorOpen size={24} />
          </div>
        </div>

        {/* Metric 4 */}
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <span style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Delayed / Cancelled
            </span>
            <h3 style={{ fontSize: '28px', fontWeight: 700, marginTop: '8px', color: delayedFlights + cancelledFlights > 0 ? 'var(--danger)' : 'var(--text-primary)' }} className="telemetry-font">
              {delayedFlights + cancelledFlights}
              <span style={{ fontSize: '14px', color: 'var(--text-muted)', marginLeft: '6px', fontWeight: 400 }}>
                / {flights.length} total
              </span>
            </h3>
          </div>
          <div style={{ padding: '12px', borderRadius: '8px', background: 'rgba(239, 68, 68, 0.08)', color: 'var(--danger)' }}>
            <AlertTriangle size={24} />
          </div>
        </div>
      </div>

      {/* Main Grid: Telemetry Flight Board & Alert Center */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '2fr 1fr',
        gap: '24px'
      }}>
        {/* Telemetry Board */}
        <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Calendar size={18} color="var(--primary)" />
              <h3 style={{ fontSize: '16px', fontWeight: 600 }}>Active Terminal Scheduling Board</h3>
            </div>
            <span style={{ 
              fontSize: '11px', 
              color: 'var(--primary)', 
              fontWeight: 500, 
              background: 'rgba(0, 240, 255, 0.08)', 
              padding: '4px 10px', 
              borderRadius: '4px',
              border: '1px solid rgba(0, 240, 255, 0.15)'
            }}>
              LIVE FEED
            </span>
          </div>

          <div className="custom-table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Flight</th>
                  <th>Carrier</th>
                  <th>Type</th>
                  <th>Route</th>
                  <th>Sched Time</th>
                  <th>Actual Time</th>
                  <th>Gate</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {boardFlights.map((flight) => (
                  <tr key={flight.id}>
                    <td className="telemetry-font" style={{ fontWeight: 700, color: 'var(--primary)' }}>
                      {flight.flightNumber}
                    </td>
                    <td>{flight.airline}</td>
                    <td>
                      <span style={{ fontSize: '11px', color: flight.type === 'Departure' ? '#38bdf8' : '#4ade80' }}>
                        {flight.type}
                      </span>
                    </td>
                    <td style={{ fontSize: '13px' }}>
                      {flight.type === 'Departure' ? (
                        <span>ORD &rarr; <strong style={{ color: '#fff' }}>{flight.destination}</strong></span>
                      ) : (
                        <span><strong style={{ color: '#fff' }}>{flight.origin}</strong> &rarr; ORD</span>
                      )}
                    </td>
                    <td className="telemetry-font">{flight.scheduleTime}</td>
                    <td className="telemetry-font" style={{ color: flight.status === 'Delayed' ? 'var(--warning)' : 'var(--text-secondary)' }}>
                      {flight.actualTime || flight.scheduleTime}
                    </td>
                    <td className="telemetry-font" style={{ fontWeight: 600 }}>
                      Gate {gates.find(g => g.id === flight.gateId)?.name || flight.gateId}
                    </td>
                    <td>
                      <span className={`status-pill ${flight.status.toLowerCase()}`}>
                        <span className={`pulse-indicator ${
                          flight.status === 'Boarding' ? 'primary' :
                          flight.status === 'Arrived' || flight.status === 'Departed' ? 'success' :
                          flight.status === 'Delayed' ? 'warning' :
                          flight.status === 'Cancelled' ? 'danger' : 'success'
                        }`} style={{ width: '6px', height: '6px' }}></span>
                        {flight.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Live Advisory Alerts & System Advisories */}
        <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', height: 'fit-content' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 600 }}>Advisory & Conflict Desk</h3>
            {alerts.length > 0 && (
              <button 
                onClick={clearAlerts}
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: '12px', cursor: 'pointer' }}
              >
                Clear All
              </button>
            )}
          </div>

          <div style={{ 
            display: 'flex', 
            flexDirection: 'column', 
            gap: '12px',
            maxHeight: '400px',
            overflowY: 'auto',
            paddingRight: '4px'
          }}>
            {alerts.length === 0 ? (
              <div style={{
                textAlign: 'center',
                padding: '40px 20px',
                color: 'var(--text-muted)',
                fontSize: '13px'
              }}>
                <Info size={32} color="var(--text-muted)" style={{ margin: '0 auto 12px', display: 'block' }} />
                No active operational alerts. Run a scan to verify telemetry rules.
              </div>
            ) : (
              alerts.map((alert) => {
                let alertColor = 'var(--primary)';
                let alertBg = 'rgba(0, 240, 255, 0.05)';
                let alertBorder = 'rgba(0, 240, 255, 0.15)';
                let Icon = Info;

                if (alert.severity === 'warning') {
                  alertColor = 'var(--warning)';
                  alertBg = 'rgba(245, 158, 11, 0.05)';
                  alertBorder = 'rgba(245, 158, 11, 0.15)';
                  Icon = AlertTriangle;
                } else if (alert.severity === 'error') {
                  alertColor = 'var(--danger)';
                  alertBg = 'rgba(239, 68, 68, 0.05)';
                  alertBorder = 'rgba(239, 68, 68, 0.2)';
                  Icon = AlertOctagon;
                } else if (alert.severity === 'success') {
                  alertColor = 'var(--success)';
                  alertBg = 'rgba(16, 185, 129, 0.05)';
                  alertBorder = 'rgba(16, 185, 129, 0.15)';
                  Icon = CheckCircle;
                }

                return (
                  <div 
                    key={alert.id}
                    className="glass-panel"
                    style={{
                      padding: '12px',
                      background: alertBg,
                      borderColor: alertBorder,
                      display: 'flex',
                      gap: '10px',
                      alignItems: 'flex-start',
                      position: 'relative'
                    }}
                  >
                    <Icon size={16} color={alertColor} style={{ flexShrink: 0, marginTop: '2px' }} />
                    <div style={{ flexGrow: 1, paddingRight: '12px' }}>
                      <p style={{ fontSize: '12px', color: 'var(--text-primary)', lineHeight: '1.4' }}>
                        {alert.message}
                      </p>
                      <span className="telemetry-font" style={{ fontSize: '10px', color: 'var(--text-muted)', display: 'block', marginTop: '4px' }}>
                        Timestamp: {alert.timestamp}
                      </span>
                    </div>
                    <button
                      onClick={() => removeAlert(alert.id)}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: 'var(--text-muted)',
                        cursor: 'pointer',
                        position: 'absolute',
                        top: '8px',
                        right: '8px'
                      }}
                    >
                      <X size={12} />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
