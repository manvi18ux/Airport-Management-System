import React, { createContext, useContext, useState, useEffect, useRef } from 'react';

// Type Definitions
export interface Flight {
  id: string;
  flightNumber: string;
  airline: string;
  type: 'Departure' | 'Arrival';
  origin: string;
  destination: string;
  scheduleTime: string; // "HH:MM"
  actualTime?: string;   // "HH:MM"
  gateId: string;
  status: 'Scheduled' | 'Boarding' | 'Departed' | 'Arrived' | 'Delayed' | 'Cancelled';
  crewIds: string[];
  baggageBeltId?: string;
  terminal: 'A' | 'B';
}

export interface Gate {
  id: string;
  name: string;
  terminal: 'A' | 'B';
  status: 'Available' | 'Occupied' | 'Maintenance';
  occupiedByFlightId?: string;
}

export interface BaggageBelt {
  id: string;
  name: string;
  status: 'Idle' | 'Active' | 'Maintenance';
  flightId?: string;
}

export interface Crew {
  id: string;
  name: string;
  role: 'Captain' | 'First Officer' | 'Purser' | 'Flight Attendant' | 'Ground Staff';
  assignedFlightIds: string[];
  maxHours: number;
  currentHours: number;
}

export interface CheckInCounter {
  id: string;
  name: string;
  status: 'Closed' | 'Open' | 'Full';
  flightId?: string;
  queueSize: number;
}

export interface SystemAlert {
  id: string;
  severity: 'info' | 'warning' | 'error' | 'success';
  message: string;
  timestamp: string; // HH:MM
}

export type WeatherType = 'Sunny' | 'Foggy' | 'Stormy';

interface AirportContextType {
  time: string; // HH:MM
  isPlaying: boolean;
  speed: number; // minutes per second
  weather: WeatherType;
  flights: Flight[];
  gates: Gate[];
  baggageBelts: BaggageBelt[];
  crews: Crew[];
  checkInCounters: CheckInCounter[];
  alerts: SystemAlert[];
  
  togglePlayPause: () => void;
  setSpeed: (speed: number) => void;
  setWeather: (weather: WeatherType) => void;
  
  addFlight: (flight: Omit<Flight, 'id'>) => { success: boolean; error?: string };
  editFlight: (flight: Flight) => { success: boolean; error?: string };
  deleteFlight: (id: string) => void;
  updateFlightStatus: (id: string, status: Flight['status']) => void;
  
  assignGate: (flightId: string, gateId: string) => { success: boolean; error?: string };
  assignBaggageBelt: (flightId: string, beltId: string) => { success: boolean; error?: string };
  assignCrewToFlight: (flightId: string, crewIds: string[]) => { success: boolean; error?: string };
  
  clearAlerts: () => void;
  removeAlert: (id: string) => void;
  triggerConflictCheck: () => void;
}

const AirportContext = createContext<AirportContextType | undefined>(undefined);

// Helper functions for time arithmetic
const timeToMinutes = (t: string) => {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
};

const minutesToTime = (min: number) => {
  const h = Math.floor(min / 60) % 24;
  const m = min % 60;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
};

const addMinutes = (t: string, m: number) => {
  return minutesToTime(timeToMinutes(t) + m);
};

// Initial Mock Data
const initialGates: Gate[] = [
  { id: 'g1', name: 'A1', terminal: 'A', status: 'Available' },
  { id: 'g2', name: 'A2', terminal: 'A', status: 'Available' },
  { id: 'g3', name: 'A3', terminal: 'A', status: 'Available' },
  { id: 'g4', name: 'A4', terminal: 'A', status: 'Maintenance' },
  { id: 'g5', name: 'B1', terminal: 'B', status: 'Available' },
  { id: 'g6', name: 'B2', terminal: 'B', status: 'Available' },
  { id: 'g7', name: 'B3', terminal: 'B', status: 'Available' },
  { id: 'g8', name: 'B4', terminal: 'B', status: 'Available' },
];

const initialBaggageBelts: BaggageBelt[] = [
  { id: 'b1', name: 'Belt 1', status: 'Idle' },
  { id: 'b2', name: 'Belt 2', status: 'Idle' },
  { id: 'b3', name: 'Belt 3', status: 'Idle' },
  { id: 'b4', name: 'Belt 4', status: 'Maintenance' },
];

const initialCrews: Crew[] = [
  { id: 'c1', name: 'Capt. Sarah Jenkins', role: 'Captain', assignedFlightIds: ['f1'], maxHours: 40, currentHours: 32 },
  { id: 'c2', name: 'F/O David Miller', role: 'First Officer', assignedFlightIds: ['f1'], maxHours: 40, currentHours: 24 },
  { id: 'c3', name: 'Capt. James Sterling', role: 'Captain', assignedFlightIds: ['f2'], maxHours: 40, currentHours: 15 },
  { id: 'c4', name: 'F/O Emily Watson', role: 'First Officer', assignedFlightIds: ['f2'], maxHours: 40, currentHours: 28 },
  { id: 'c5', name: 'Purser Marcus Vance', role: 'Purser', assignedFlightIds: ['f1', 'f2'], maxHours: 50, currentHours: 42 },
  { id: 'c6', name: 'FA Amanda Cox', role: 'Flight Attendant', assignedFlightIds: ['f1'], maxHours: 50, currentHours: 45 },
  { id: 'c7', name: 'FA Robert Chen', role: 'Flight Attendant', assignedFlightIds: ['f2'], maxHours: 50, currentHours: 12 },
  { id: 'c8', name: 'Lead Agent Karen Lopez', role: 'Ground Staff', assignedFlightIds: [], maxHours: 45, currentHours: 38 },
];

const initialCheckInCounters: CheckInCounter[] = Array.from({ length: 8 }, (_, i) => ({
  id: `ch${i + 1}`,
  name: `Counter ${i + 1}`,
  status: i < 3 ? 'Open' : 'Closed',
  flightId: i === 0 ? 'f1' : i === 1 ? 'f3' : undefined,
  queueSize: i === 0 ? 18 : i === 1 ? 8 : 0,
}));

const initialFlights: Flight[] = [
  {
    id: 'f1',
    flightNumber: 'AA-242',
    airline: 'American Airlines',
    type: 'Departure',
    origin: 'ORD (Local)',
    destination: 'LHR (London)',
    scheduleTime: '08:45',
    actualTime: '08:45',
    gateId: 'g1',
    status: 'Boarding',
    crewIds: ['c1', 'c2', 'c5', 'c6'],
    terminal: 'A',
  },
  {
    id: 'f2',
    flightNumber: 'DL-789',
    airline: 'Delta Air Lines',
    type: 'Departure',
    origin: 'ORD (Local)',
    destination: 'CDG (Paris)',
    scheduleTime: '09:30',
    actualTime: '09:30',
    gateId: 'g5',
    status: 'Scheduled',
    crewIds: ['c3', 'c4', 'c7'],
    terminal: 'B',
  },
  {
    id: 'f3',
    flightNumber: 'UA-120',
    airline: 'United Airlines',
    type: 'Departure',
    origin: 'ORD (Local)',
    destination: 'SFO (San Francisco)',
    scheduleTime: '09:00',
    actualTime: '09:00',
    gateId: 'g2',
    status: 'Boarding',
    crewIds: [],
    terminal: 'A',
  },
  {
    id: 'f4',
    flightNumber: 'LH-430',
    airline: 'Lufthansa',
    type: 'Arrival',
    origin: 'FRA (Frankfurt)',
    destination: 'ORD (Local)',
    scheduleTime: '08:15',
    actualTime: '08:15',
    gateId: 'g6',
    status: 'Arrived',
    crewIds: [],
    baggageBeltId: 'b1',
    terminal: 'B',
  },
  {
    id: 'f5',
    flightNumber: 'SQ-038',
    airline: 'Singapore Airlines',
    type: 'Arrival',
    origin: 'SIN (Singapore)',
    destination: 'ORD (Local)',
    scheduleTime: '10:15',
    actualTime: '10:15',
    gateId: 'g7',
    status: 'Scheduled',
    crewIds: [],
    terminal: 'B',
  },
  {
    id: 'f6',
    flightNumber: 'BA-294',
    airline: 'British Airways',
    type: 'Arrival',
    origin: 'LHR (London)',
    destination: 'ORD (Local)',
    scheduleTime: '07:45',
    actualTime: '07:45',
    gateId: 'g3',
    status: 'Arrived',
    crewIds: [],
    baggageBeltId: 'b2',
    terminal: 'A',
  },
];

export const AirportProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [time, setTime] = useState<string>('08:00');
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [speed, setSpeed] = useState<number>(1); // minutes per tick
  const [weather, setWeather] = useState<WeatherType>('Sunny');
  const [flights, setFlights] = useState<Flight[]>(initialFlights);
  const [gates, setGates] = useState<Gate[]>(initialGates);
  const [baggageBelts, setBaggageBelts] = useState<BaggageBelt[]>(initialBaggageBelts);
  const [crews, setCrews] = useState<Crew[]>(initialCrews);
  const [checkInCounters, setCheckInCounters] = useState<CheckInCounter[]>(initialCheckInCounters);
  const [alerts, setAlerts] = useState<SystemAlert[]>([
    {
      id: 'a-init-1',
      severity: 'info',
      message: 'AeroOps Pro Core initialized. Airport Operational Standard Time set to 08:00.',
      timestamp: '08:00',
    },
    {
      id: 'a-init-2',
      severity: 'warning',
      message: 'Gate A4 and Baggage Belt 4 are closed for scheduled maintenance.',
      timestamp: '08:00',
    },
    {
      id: 'a-init-3',
      severity: 'warning',
      message: 'Flight UA-120 does not have a registered crew assigned.',
      timestamp: '08:00',
    },
  ]);

  const clockIntervalRef = useRef<any>(null);

  // Helper to add system alerts
  const addAlert = (severity: SystemAlert['severity'], message: string, currentTime = time) => {
    const newAlert: SystemAlert = {
      id: `alert-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      severity,
      message,
      timestamp: currentTime,
    };
    setAlerts((prev) => [newAlert, ...prev].slice(0, 50)); // Cap at 50 alerts
  };

  const removeAlert = (id: string) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id));
  };

  const clearAlerts = () => {
    setAlerts([]);
  };

  const togglePlayPause = () => {
    setIsPlaying((prev) => !prev);
    addAlert('info', isPlaying ? 'Airport Operations Simulator PAUSED.' : 'Airport Operations Simulator RESUMED.');
  };

  // Run validation conflicts
  const triggerConflictCheck = () => {
    const gateAssignments: Record<string, string[]> = {};

    flights.forEach((f) => {
      if (f.status === 'Cancelled' || f.status === 'Departed' || f.status === 'Arrived') return;
      if (!f.gateId) return;

      // Track gates occupied by active flights
      if (!gateAssignments[f.gateId]) {
        gateAssignments[f.gateId] = [];
      }
      gateAssignments[f.gateId].push(f.flightNumber);
    });

    // Check Gate Double Bookings
    Object.entries(gateAssignments).forEach(([gateId, flightNumbers]) => {
      if (flightNumbers.length > 1) {
        const gate = gates.find((g) => g.id === gateId);
        const gateName = gate ? gate.name : gateId;
        addAlert('error', `CONFLICT: Gate ${gateName} is double-booked by flights: ${flightNumbers.join(', ')}`);
      }
    });

    // Check Crew Double Bookings
    const crewAssignments: Record<string, string[]> = {};
    flights.forEach((f) => {
      if (f.status === 'Cancelled' || f.status === 'Departed' || f.status === 'Arrived') return;
      f.crewIds.forEach((cid) => {
        if (!crewAssignments[cid]) {
          crewAssignments[cid] = [];
        }
        crewAssignments[cid].push(f.flightNumber);
      });
    });

    Object.entries(crewAssignments).forEach(([cid, flightNumbers]) => {
      if (flightNumbers.length > 1) {
        const crew = crews.find((c) => c.id === cid);
        const crewName = crew ? crew.name : cid;
        addAlert('error', `CRITICAL: Crew ${crewName} is double-assigned to overlapping flights: ${flightNumbers.join(', ')}`);
      }
    });

    // Check Weather delays
    if (weather === 'Stormy') {
      const activeDepartures = flights.filter(f => f.type === 'Departure' && f.status === 'Scheduled');
      if (activeDepartures.length > 0) {
        addAlert('warning', `Severe weather alert active. ${activeDepartures.length} scheduled departures may experience delays.`);
      }
    }
  };

  // Check Gate conflict upon scheduling
  const isGateConflicting = (gateId: string, flightId: string, schedTime: string, _type: string) => {
    // If gate is in maintenance, conflict!
    const targetGate = gates.find((g) => g.id === gateId);
    if (targetGate?.status === 'Maintenance') return 'Gate is closed for maintenance';

    // Simple conflict check: If another flight is scheduled at the exact same gate +/- 45 mins
    const newMinutes = timeToMinutes(schedTime);
    const conflictingFlight = flights.find((f) => {
      if (f.id === flightId || f.status === 'Cancelled' || f.status === 'Departed' || f.status === 'Arrived') return false;
      if (f.gateId !== gateId) return false;
      
      const otherMinutes = timeToMinutes(f.scheduleTime);
      return Math.abs(newMinutes - otherMinutes) < 45;
    });

    if (conflictingFlight) {
      return `Conflict with Flight ${conflictingFlight.flightNumber} scheduled at ${conflictingFlight.scheduleTime}`;
    }
    return null;
  };

  // Add a flight
  const addFlight = (newFlightData: Omit<Flight, 'id'>) => {
    // Check gate conflict
    const conflict = isGateConflicting(newFlightData.gateId, '', newFlightData.scheduleTime, newFlightData.type);
    if (conflict) {
      return { success: false, error: conflict };
    }

    const newFlight: Flight = {
      ...newFlightData,
      id: `f-${Date.now()}`,
      actualTime: newFlightData.scheduleTime,
    };

    setFlights((prev) => [...prev, newFlight]);
    
    // Assign to gate status if active
    if (newFlight.status === 'Boarding' || newFlight.status === 'Arrived') {
      setGates((prev) =>
        prev.map((g) =>
          g.id === newFlight.gateId ? { ...g, status: 'Occupied', occupiedByFlightId: newFlight.id } : g
        )
      );
    }

    addAlert('info', `Flight ${newFlight.flightNumber} to ${newFlight.destination} scheduled successfully at ${newFlight.scheduleTime}`);
    return { success: true };
  };

  // Edit a flight
  const editFlight = (updatedFlight: Flight) => {
    const conflict = isGateConflicting(updatedFlight.gateId, updatedFlight.id, updatedFlight.scheduleTime, updatedFlight.type);
    if (conflict) {
      // Allow it but raise alert
      addAlert('warning', `Gate warning: Flight ${updatedFlight.flightNumber} assigned to conflicting gate. ${conflict}`);
    }

    setFlights((prev) => prev.map((f) => (f.id === updatedFlight.id ? updatedFlight : f)));
    addAlert('info', `Flight ${updatedFlight.flightNumber} information updated.`);
    return { success: true };
  };

  // Delete a flight
  const deleteFlight = (id: string) => {
    const target = flights.find((f) => f.id === id);
    if (!target) return;
    
    setFlights((prev) => prev.filter((f) => f.id !== id));
    
    // Clear gate & belt assignments
    setGates((prev) =>
      prev.map((g) => (g.occupiedByFlightId === id ? { ...g, status: 'Available', occupiedByFlightId: undefined } : g))
    );
    setBaggageBelts((prev) =>
      prev.map((b) => (b.flightId === id ? { ...b, status: 'Idle', flightId: undefined } : b))
    );
    setCheckInCounters((prev) =>
      prev.map((ch) => (ch.flightId === id ? { ...ch, status: 'Closed', flightId: undefined, queueSize: 0 } : ch))
    );

    addAlert('info', `Flight ${target.flightNumber} was cancelled and purged from scheduler.`);
  };

  // Update flight status
  const updateFlightStatus = (id: string, status: Flight['status']) => {
    setFlights((prev) =>
      prev.map((f) => {
        if (f.id !== id) return f;
        
        let actualTime = f.actualTime || f.scheduleTime;
        if (status === 'Delayed') {
          actualTime = addMinutes(actualTime, 30);
        }

        return { ...f, status, actualTime };
      })
    );

    // Sync gates, check-in counters and baggage belts based on status change
    const flight = flights.find((f) => f.id === id);
    if (!flight) return;

    addAlert('info', `Flight ${flight.flightNumber} status changed to: ${status}`);

    if (status === 'Departed' || status === 'Cancelled') {
      // Free the gate
      setGates((prev) =>
        prev.map((g) => (g.occupiedByFlightId === id ? { ...g, status: 'Available', occupiedByFlightId: undefined } : g))
      );
      // Close checkin
      setCheckInCounters((prev) =>
        prev.map((ch) => (ch.flightId === id ? { ...ch, status: 'Closed', flightId: undefined, queueSize: 0 } : ch))
      );
    } else if (status === 'Boarding') {
      // Occupy Gate
      setGates((prev) =>
        prev.map((g) => (g.id === flight.gateId ? { ...g, status: 'Occupied', occupiedByFlightId: id } : g))
      );
      // Open Checkin desk
      setCheckInCounters((prev) => {
        const available = prev.find((ch) => ch.status === 'Closed');
        if (available) {
          return prev.map((ch) =>
            ch.id === available.id ? { ...ch, status: 'Open', flightId: id, queueSize: 15 } : ch
          );
        }
        return prev;
      });
    } else if (status === 'Arrived') {
      // Occupy gate
      setGates((prev) =>
        prev.map((g) => (g.id === flight.gateId ? { ...g, status: 'Occupied', occupiedByFlightId: id } : g))
      );
      // Assign free baggage belt
      setBaggageBelts((prev) => {
        const availableBelt = prev.find((b) => b.status === 'Idle');
        if (availableBelt) {
          return prev.map((b) =>
            b.id === availableBelt.id ? { ...b, status: 'Active', flightId: id } : b
          );
        }
        return prev;
      });
    }
  };

  // Assign gate
  const assignGate = (flightId: string, gateId: string) => {
    const flight = flights.find((f) => f.id === flightId);
    if (!flight) return { success: false, error: 'Flight not found' };

    const gate = gates.find((g) => g.id === gateId);
    if (!gate) return { success: false, error: 'Gate not found' };
    if (gate.status === 'Maintenance') return { success: false, error: 'Gate is under maintenance' };

    // Check conflict
    const conflict = isGateConflicting(gateId, flightId, flight.scheduleTime, flight.type);
    if (conflict) {
      return { success: false, error: conflict };
    }

    // Update flight gate
    setFlights((prev) => prev.map((f) => (f.id === flightId ? { ...f, gateId, terminal: gate.terminal } : f)));
    
    // Sync Gate Occupancy
    setGates((prev) =>
      prev.map((g) => {
        // Free old gate if occupied by this flight
        if (g.occupiedByFlightId === flightId) {
          return { ...g, status: 'Available', occupiedByFlightId: undefined };
        }
        // Occupy new gate if flight is boarding/arrived
        if (g.id === gateId && (flight.status === 'Boarding' || flight.status === 'Arrived')) {
          return { ...g, status: 'Occupied', occupiedByFlightId: flightId };
        }
        return g;
      })
    );

    addAlert('info', `Gate ${gate.name} assigned to Flight ${flight.flightNumber}`);
    return { success: true };
  };

  // Assign baggage belt
  const assignBaggageBelt = (flightId: string, beltId: string) => {
    const flight = flights.find((f) => f.id === flightId);
    if (!flight) return { success: false, error: 'Flight not found' };

    const belt = baggageBelts.find((b) => b.id === beltId);
    if (!belt) return { success: false, error: 'Baggage belt not found' };
    if (belt.status === 'Maintenance') return { success: false, error: 'Baggage belt is under maintenance' };

    // Update flight belt
    setFlights((prev) => prev.map((f) => (f.id === flightId ? { ...f, baggageBeltId: beltId } : f)));

    // Update belt occupancy
    setBaggageBelts((prev) =>
      prev.map((b) => {
        if (b.flightId === flightId) {
          return { ...b, status: 'Idle', flightId: undefined };
        }
        if (b.id === beltId) {
          return { ...b, status: 'Active', flightId: flightId };
        }
        return b;
      })
    );

    addAlert('info', `Baggage Carousel ${belt.name} assigned to Flight ${flight.flightNumber}`);
    return { success: true };
  };

  // Assign crew
  const assignCrewToFlight = (flightId: string, crewIds: string[]) => {
    const flight = flights.find((f) => f.id === flightId);
    if (!flight) return { success: false, error: 'Flight not found' };

    // Check maximum hours rule for each crew member
    for (const cid of crewIds) {
      const crew = crews.find((c) => c.id === cid);
      if (crew) {
        if (crew.currentHours >= crew.maxHours) {
          return { success: false, error: `Crew member ${crew.name} has exceeded maximum duty hours (${crew.currentHours}/${crew.maxHours} hrs)` };
        }
      }
    }

    // Update flight
    setFlights((prev) => prev.map((f) => (f.id === flightId ? { ...f, crewIds } : f)));

    // Update crew member schedules
    setCrews((prev) =>
      prev.map((c) => {
        const isAssigned = crewIds.includes(c.id);
        const flightList = c.assignedFlightIds.filter((fid) => fid !== flightId);
        
        if (isAssigned) {
          return { ...c, assignedFlightIds: [...flightList, flightId] };
        } else {
          return { ...c, assignedFlightIds: flightList };
        }
      })
    );

    addAlert('info', `Flight crew updated for Flight ${flight.flightNumber}. ${crewIds.length} members assigned.`);
    return { success: true };
  };

  // Handle weather changes
  const handleWeatherChange = (newWeather: WeatherType) => {
    setWeather(newWeather);
    addAlert(
      newWeather === 'Sunny' ? 'info' : newWeather === 'Foggy' ? 'warning' : 'error',
      `WEATHER UPDATE: Local conditions changed to ${newWeather.toUpperCase()}.`
    );

    if (newWeather === 'Stormy') {
      // Delay departures that are scheduled in the next 2 hours
      setFlights((prev) =>
        prev.map((f) => {
          if (f.type === 'Departure' && (f.status === 'Scheduled' || f.status === 'Boarding')) {
            const newActual = addMinutes(f.actualTime || f.scheduleTime, 45);
            return { ...f, status: 'Delayed', actualTime: newActual };
          }
          return f;
        })
      );
      addAlert('error', 'WEATHER ADVISORY: All scheduled departures delayed by 45 minutes due to severe thunderstorms.');
    }
  };

  // Simulation Clock Tick Logic
  useEffect(() => {
    if (!isPlaying) {
      if (clockIntervalRef.current) clearInterval(clockIntervalRef.current);
      return;
    }

    clockIntervalRef.current = setInterval(() => {
      setTime((prevTime) => {
        const nextTime = addMinutes(prevTime, speed);
        
        // Dynamic Simulation Actions based on Time Progression
        setFlights((prevFlights) => {
          let updatedFlights = [...prevFlights];
          
          updatedFlights = updatedFlights.map((f) => {
            const schedMin = timeToMinutes(f.scheduleTime);
            const currMin = timeToMinutes(nextTime);
            
            // Automatic Boarding: 40 mins prior to scheduled departure
            if (f.type === 'Departure' && f.status === 'Scheduled' && currMin >= schedMin - 40 && currMin < schedMin) {
              addAlert('info', `Flight Boarding Announcement: Flight ${f.flightNumber} to ${f.destination} is now boarding at Gate ${gates.find(g=>g.id===f.gateId)?.name || f.gateId}.`, nextTime);
              
              // Open check-in desk automatically
              setCheckInCounters(prevCh => {
                const closed = prevCh.find(c => c.status === 'Closed');
                if (closed) {
                  return prevCh.map(c => c.id === closed.id ? { ...c, status: 'Open', flightId: f.id, queueSize: 20 } : c);
                }
                return prevCh;
              });
              
              return { ...f, status: 'Boarding' };
            }
            
            // Automatic Departure: At scheduled time
            if (f.type === 'Departure' && f.status === 'Boarding' && currMin >= schedMin) {
              addAlert('success', `Departure telemetry: Flight ${f.flightNumber} has successfully departed for ${f.destination}.`, nextTime);
              
              // Free gate
              setGates((prevGates) =>
                prevGates.map((g) => (g.occupiedByFlightId === f.id ? { ...g, status: 'Available', occupiedByFlightId: undefined } : g))
              );
              
              // Close counters
              setCheckInCounters(prevCh => prevCh.map(c => c.flightId === f.id ? { ...c, status: 'Closed', flightId: undefined, queueSize: 0 } : c));
              
              return { ...f, status: 'Departed' };
            }

            // Automatic Arrival: At scheduled time
            if (f.type === 'Arrival' && f.status === 'Scheduled' && currMin >= schedMin) {
              addAlert('success', `Arrival telemetry: Flight ${f.flightNumber} from ${f.origin} has landed. Taxiing to Gate ${gates.find(g=>g.id===f.gateId)?.name || f.gateId}.`, nextTime);
              
              // Free gate or occupy it
              setGates((prevGates) =>
                prevGates.map((g) => (g.id === f.gateId ? { ...g, status: 'Occupied', occupiedByFlightId: f.id } : g))
              );

              // Assign baggage claim
              setBaggageBelts((prevBelts) => {
                const idleBelt = prevBelts.find((b) => b.status === 'Idle');
                if (idleBelt) {
                  addAlert('info', `Baggage claim active: Luggage for Flight ${f.flightNumber} is assigned to Carousel ${idleBelt.name}.`, nextTime);
                  return prevBelts.map((b) => (b.id === idleBelt.id ? { ...b, status: 'Active', flightId: f.id } : b));
                }
                return prevBelts;
              });
              
              return { ...f, status: 'Arrived' };
            }

            // Clear Arrivals: 60 mins after arrival
            if (f.type === 'Arrival' && f.status === 'Arrived' && currMin >= schedMin + 60) {
              // Free gate and baggage belt
              setGates((prevGates) =>
                prevGates.map((g) => (g.occupiedByFlightId === f.id ? { ...g, status: 'Available', occupiedByFlightId: undefined } : g))
              );
              
              setBaggageBelts((prevBelts) =>
                prevBelts.map((b) => (b.flightId === f.id ? { ...b, status: 'Idle', flightId: undefined } : b))
              );
            }

            return f;
          });

          return updatedFlights;
        });

        // Simulating Check-in Counters Queues
        setCheckInCounters((prevCounters) =>
          prevCounters.map((c) => {
            if (c.status !== 'Open') return c;
            // Passenger flow simulation: line shrinks as agents clear them
            const shrink = Math.floor(Math.random() * 2) + 1;
            const newQueue = Math.max(0, c.queueSize - shrink);
            return {
              ...c,
              queueSize: newQueue,
              status: newQueue === 0 ? 'Closed' : newQueue > 25 ? 'Full' : 'Open',
              flightId: newQueue === 0 ? undefined : c.flightId,
            };
          })
        );

        return nextTime;
      });
    }, 1000);

    return () => {
      if (clockIntervalRef.current) clearInterval(clockIntervalRef.current);
    };
  }, [isPlaying, speed, weather, gates]);

  // Run a conflict check every time flights or weather change
  useEffect(() => {
    triggerConflictCheck();
  }, [flights, weather]);

  return (
    <AirportContext.Provider
      value={{
        time,
        isPlaying,
        speed,
        weather,
        flights,
        gates,
        baggageBelts,
        crews,
        checkInCounters,
        alerts,
        togglePlayPause,
        setSpeed,
        setWeather: handleWeatherChange,
        addFlight,
        editFlight,
        deleteFlight,
        updateFlightStatus,
        assignGate,
        assignBaggageBelt,
        assignCrewToFlight,
        clearAlerts,
        removeAlert,
        triggerConflictCheck,
      }}
    >
      {children}
    </AirportContext.Provider>
  );
};

export const useAirport = () => {
  const context = useContext(AirportContext);
  if (!context) {
    throw new Error('useAirport must be used within an AirportProvider');
  }
  return context;
};
