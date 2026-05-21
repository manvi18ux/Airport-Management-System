import React from 'react';
import { useAirport } from '../context/AirportContext';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import { TrendingUp, Compass, Activity } from 'lucide-react';

export const Analytics: React.FC = () => {
  const { flights, gates } = useAirport();

  // 1. Data Prep: Flight Status Pie/Donut Chart
  const statusCounts = flights.reduce((acc, f) => {
    acc[f.status] = (acc[f.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const statusData = Object.entries(statusCounts).map(([name, value]) => ({
    name,
    value
  }));

  const COLORS = {
    Scheduled: '#2dd4bf',
    Boarding: '#38bdf8',
    Arrived: '#10b981',
    Departed: '#94a3b8',
    Delayed: '#f59e0b',
    Cancelled: '#ef4444',
  };

  // 2. Data Prep: Gate Usage Frequency (Bar Chart)
  // Let's count how many flights are allocated to each gate
  const gateUsageCounts = gates.reduce((acc, g) => {
    // Count flights assigned to this gate
    const count = flights.filter(f => f.gateId === g.id).length;
    acc.push({
      gate: g.name,
      flights: count,
      status: g.status
    });
    return acc;
  }, [] as Array<{ gate: string; flights: number; status: string }>);

  // 3. Data Prep: Hourly Traffic Flow (Area Chart)
  // Group scheduled flight movements by hour
  const hourlyTraffic: Record<number, { hourLabel: string; Departures: number; Arrivals: number }> = {};
  
  // Pre-populate business hours (6 AM to 11 PM)
  for (let h = 6; h <= 23; h++) {
    hourlyTraffic[h] = {
      hourLabel: `${h.toString().padStart(2, '0')}:00`,
      Departures: 0,
      Arrivals: 0
    };
  }

  flights.forEach(f => {
    const [hourStr] = f.scheduleTime.split(':');
    const h = parseInt(hourStr, 10);
    if (h >= 6 && h <= 23) {
      if (f.type === 'Departure') {
        hourlyTraffic[h].Departures += 1;
      } else {
        hourlyTraffic[h].Arrivals += 1;
      }
    }
  });

  const trafficData = Object.values(hourlyTraffic);

  // Custom styling for charts
  const tooltipContentStyle = {
    backgroundColor: '#0f1626',
    border: '1px solid rgba(0, 240, 255, 0.15)',
    borderRadius: '8px',
    color: '#f1f5f9'
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      
      {/* Header */}
      <div>
        <h2 style={{ fontSize: '24px', fontWeight: 700, letterSpacing: '0.02em' }}>Airport Analytics Board</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '4px' }}>
          Historical flight logs analysis, real-time runway queues loads, and structural bottlenecks diagnostics.
        </p>
      </div>

      {/* Analytics Main Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
        gap: '24px'
      }}>
        {/* Hourly Traffic Load Chart */}
        <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', height: '350px' }}>
          <h3 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <TrendingUp size={16} color="var(--primary)" />
            Runway Loading & Hourly Operations (6:00 - 23:00)
          </h3>
          <div style={{ width: '100%', height: '100%' }}>
            <ResponsiveContainer width="100%" height="90%">
              <AreaChart data={trafficData}>
                <defs>
                  <linearGradient id="colorDepartures" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#38bdf8" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorArrivals" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                <XAxis dataKey="hourLabel" stroke="var(--text-muted)" fontSize={11} />
                <YAxis stroke="var(--text-muted)" fontSize={11} />
                <Tooltip contentStyle={tooltipContentStyle} />
                <Area type="monotone" dataKey="Departures" stroke="#38bdf8" fillOpacity={1} fill="url(#colorDepartures)" />
                <Area type="monotone" dataKey="Arrivals" stroke="#10b981" fillOpacity={1} fill="url(#colorArrivals)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Flight Status Distribution Chart */}
        <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', height: '350px' }}>
          <h3 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Compass size={16} color="var(--primary)" />
            Flight Status Ratios
          </h3>
          <div style={{ display: 'flex', alignItems: 'center', height: '90%' }}>
            <div style={{ width: '50%', height: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[entry.name as keyof typeof COLORS] || '#fff'} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={tooltipContentStyle} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            
            {/* Custom Pie Legend */}
            <div style={{ width: '50%', display: 'flex', flexDirection: 'column', gap: '8px', paddingLeft: '20px' }}>
              {statusData.map((entry) => {
                const color = COLORS[entry.name as keyof typeof COLORS] || '#fff';
                return (
                  <div key={entry.name} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px' }}>
                    <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: color }}></span>
                    <span style={{ fontWeight: 500 }}>{entry.name}:</span>
                    <span className="telemetry-font" style={{ color: 'var(--text-secondary)' }}>{entry.value}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Gate Utilization Chart */}
        <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', height: '350px', gridColumn: 'span 2' }}>
          <h3 style={{ fontSize: '15px', fontWeight: 600, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Activity size={16} color="var(--primary)" />
            Gate Assignment Loads (Allocated Flights Count)
          </h3>
          <div style={{ width: '100%', height: '100%' }}>
            <ResponsiveContainer width="100%" height="90%">
              <BarChart data={gateUsageCounts}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                <XAxis dataKey="gate" stroke="var(--text-muted)" fontSize={11} />
                <YAxis stroke="var(--text-muted)" fontSize={11} allowDecimals={false} />
                <Tooltip contentStyle={tooltipContentStyle} />
                <Bar dataKey="flights" name="Allocated Flights">
                  {gateUsageCounts.map((entry, index) => {
                    const barColor = entry.status === 'Maintenance' ? 'var(--warning)' : 'var(--primary)';
                    return <Cell key={`cell-${index}`} fill={barColor} fillOpacity={0.8} />;
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

    </div>
  );
};
