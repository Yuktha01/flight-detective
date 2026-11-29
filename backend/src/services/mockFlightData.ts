import type {
  DiscoveredFlight,
  DiscoveryResponse,
  FlightResponse,
  FlightStatus,
} from "../types/flight";

interface CuratedFlightSpec {
  flightNumber: string;
  airlineName: string;
  airlineIata: string;
  airlineIcao: string;
  flightIcao: string;
  departureAirport: string;
  departureIata: string;
  departureIcao: string;
  departureTerminal: string | null;
  departureGate: string | null;
  arrivalAirport: string;
  arrivalIata: string;
  arrivalIcao: string;
  arrivalTerminal: string | null;
  arrivalGate: string | null;
  aircraftModel: string;
  aircraftReg: string;
  aircraftIata: string;
  aircraftIcao: string;
  status: FlightStatus;
  depOffsetHours: number; // relative to now: negative = departed, positive = future
  durationHours: number;
  delayMinutes: number | null;
  liveAltitudeMeters?: number;
  liveSpeedKmh?: number;
  liveHeading?: number;
  liveLat?: number;
  liveLng?: number;
}

const CURATED_FLIGHTS: CuratedFlightSpec[] = [
  {
    flightNumber: "BA249",
    airlineName: "British Airways",
    airlineIata: "BA",
    airlineIcao: "BAW",
    flightIcao: "BAW249",
    departureAirport: "London Heathrow Airport",
    departureIata: "LHR",
    departureIcao: "EGLL",
    departureTerminal: "5",
    departureGate: "B32",
    arrivalAirport: "Rio de Janeiro-Galeão International",
    arrivalIata: "GIG",
    arrivalIcao: "SBGL",
    arrivalTerminal: "2",
    arrivalGate: "C21",
    aircraftModel: "Boeing 777-200ER",
    aircraftReg: "G-YMMD",
    aircraftIata: "B772",
    aircraftIcao: "B772",
    status: "in_flight",
    depOffsetHours: -4.5,
    durationHours: 11.5,
    delayMinutes: 10,
    liveAltitudeMeters: 11277,
    liveSpeedKmh: 885,
    liveHeading: 215,
    liveLat: 12.542,
    liveLng: -28.914,
  },
  {
    flightNumber: "EK202",
    airlineName: "Emirates",
    airlineIata: "EK",
    airlineIcao: "UAE",
    flightIcao: "UAE202",
    departureAirport: "Dubai International Airport",
    departureIata: "DXB",
    departureIcao: "OMDB",
    departureTerminal: "3",
    departureGate: "B14",
    arrivalAirport: "John F. Kennedy International Airport",
    arrivalIata: "JFK",
    arrivalIcao: "KJFK",
    arrivalTerminal: "4",
    arrivalGate: "A6",
    aircraftModel: "Airbus A380-800",
    aircraftReg: "A6-EVC",
    aircraftIata: "A388",
    aircraftIcao: "A388",
    status: "in_flight",
    depOffsetHours: -6.0,
    durationHours: 14.0,
    delayMinutes: 0,
    liveAltitudeMeters: 11887,
    liveSpeedKmh: 910,
    liveHeading: 280,
    liveLat: 55.321,
    liveLng: -15.421,
  },
  {
    flightNumber: "AI302",
    airlineName: "Air India",
    airlineIata: "AI",
    airlineIcao: "AIC",
    flightIcao: "AIC302",
    departureAirport: "Indira Gandhi International Airport",
    departureIata: "DEL",
    departureIcao: "VIDP",
    departureTerminal: "3",
    departureGate: "18",
    arrivalAirport: "Sydney Kingsford Smith Airport",
    arrivalIata: "SYD",
    arrivalIcao: "YSSY",
    arrivalTerminal: "1",
    arrivalGate: "32",
    aircraftModel: "Boeing 787-8 Dreamliner",
    aircraftReg: "VT-ANI",
    aircraftIata: "B788",
    aircraftIcao: "B788",
    status: "scheduled",
    depOffsetHours: 2.0,
    durationHours: 12.5,
    delayMinutes: 0,
  },
  {
    flightNumber: "W24979",
    airlineName: "Flexflight",
    airlineIata: "W2",
    airlineIcao: "FXT",
    flightIcao: "FXT4979",
    departureAirport: "Copenhagen Airport",
    departureIata: "CPH",
    departureIcao: "EKCH",
    departureTerminal: "2",
    departureGate: "A12",
    arrivalAirport: "Billund Airport",
    arrivalIata: "BLL",
    arrivalIcao: "EKBI",
    arrivalTerminal: "1",
    arrivalGate: "5",
    aircraftModel: "ATR 72-600",
    aircraftReg: "OY-JZV",
    aircraftIata: "AT76",
    aircraftIcao: "AT76",
    status: "landed",
    depOffsetHours: -3.0,
    durationHours: 0.9,
    delayMinutes: 0,
  },
  {
    flightNumber: "AI101",
    airlineName: "Air India",
    airlineIata: "AI",
    airlineIcao: "AIC",
    flightIcao: "AIC101",
    departureAirport: "Indira Gandhi International Airport",
    departureIata: "DEL",
    departureIcao: "VIDP",
    departureTerminal: "3",
    departureGate: "12",
    arrivalAirport: "John F. Kennedy International Airport",
    arrivalIata: "JFK",
    arrivalIcao: "KJFK",
    arrivalTerminal: "4",
    arrivalGate: "B25",
    aircraftModel: "Boeing 777-300ER",
    aircraftReg: "VT-ALX",
    aircraftIata: "B77W",
    aircraftIcao: "B77W",
    status: "in_flight",
    depOffsetHours: -5.0,
    durationHours: 15.5,
    delayMinutes: 0,
    liveAltitudeMeters: 10668,
    liveSpeedKmh: 890,
    liveHeading: 295,
    liveLat: 62.451,
    liveLng: 15.342,
  },
  {
    flightNumber: "6E204",
    airlineName: "IndiGo",
    airlineIata: "6E",
    airlineIcao: "IGO",
    flightIcao: "IGO204",
    departureAirport: "Indira Gandhi International Airport",
    departureIata: "DEL",
    departureIcao: "VIDP",
    departureTerminal: "1",
    departureGate: "8",
    arrivalAirport: "Chhatrapati Shivaji Maharaj International",
    arrivalIata: "BOM",
    arrivalIcao: "VABB",
    arrivalTerminal: "2",
    arrivalGate: "45",
    aircraftModel: "Airbus A321neo",
    aircraftReg: "VT-ILQ",
    aircraftIata: "A21N",
    aircraftIcao: "A21N",
    status: "in_flight",
    depOffsetHours: -1.0,
    durationHours: 2.2,
    delayMinutes: 15,
    liveAltitudeMeters: 10363,
    liveSpeedKmh: 840,
    liveHeading: 198,
    liveLat: 24.123,
    liveLng: 75.456,
  },
  {
    flightNumber: "LH760",
    airlineName: "Lufthansa",
    airlineIata: "LH",
    airlineIcao: "DLH",
    flightIcao: "DLH760",
    departureAirport: "Frankfurt Airport",
    departureIata: "FRA",
    departureIcao: "EDDF",
    departureTerminal: "1",
    departureGate: "Z25",
    arrivalAirport: "Indira Gandhi International Airport",
    arrivalIata: "DEL",
    arrivalIcao: "VIDP",
    arrivalTerminal: "3",
    arrivalGate: "15",
    aircraftModel: "Boeing 747-8I",
    aircraftReg: "D-ABYM",
    aircraftIata: "B748",
    aircraftIcao: "B748",
    status: "scheduled",
    depOffsetHours: 3.5,
    durationHours: 7.8,
    delayMinutes: 0,
  },
  {
    flightNumber: "AF226",
    airlineName: "Air France",
    airlineIata: "AF",
    airlineIcao: "AFR",
    flightIcao: "AFR226",
    departureAirport: "Paris Charles de Gaulle Airport",
    departureIata: "CDG",
    departureIcao: "LFPG",
    departureTerminal: "2E",
    departureGate: "K34",
    arrivalAirport: "Indira Gandhi International Airport",
    arrivalIata: "DEL",
    arrivalIcao: "VIDP",
    arrivalTerminal: "3",
    arrivalGate: "17",
    aircraftModel: "Airbus A350-900",
    aircraftReg: "F-HTYA",
    aircraftIata: "A359",
    aircraftIcao: "A359",
    status: "in_flight",
    depOffsetHours: -3.0,
    durationHours: 8.5,
    delayMinutes: 0,
    liveAltitudeMeters: 11500,
    liveSpeedKmh: 905,
    liveHeading: 115,
    liveLat: 38.12,
    liveLng: 45.34,
  },
  {
    flightNumber: "SQ406",
    airlineName: "Singapore Airlines",
    airlineIata: "SQ",
    airlineIcao: "SIA",
    flightIcao: "SIA406",
    departureAirport: "Singapore Changi Airport",
    departureIata: "SIN",
    departureIcao: "WSSS",
    departureTerminal: "3",
    departureGate: "B4",
    arrivalAirport: "Indira Gandhi International Airport",
    arrivalIata: "DEL",
    arrivalIcao: "VIDP",
    arrivalTerminal: "3",
    arrivalGate: "19",
    aircraftModel: "Airbus A380-800",
    aircraftReg: "9V-SKZ",
    aircraftIata: "A388",
    aircraftIcao: "A388",
    status: "landed",
    depOffsetHours: -6.5,
    durationHours: 5.5,
    delayMinutes: 0,
  },
  {
    flightNumber: "SU1531",
    airlineName: "Aeroflot",
    airlineIata: "SU",
    airlineIcao: "AFL",
    flightIcao: "AFL1531",
    departureAirport: "Tomsk Bogashevo Airport",
    departureIata: "TOF",
    departureIcao: "UNTT",
    departureTerminal: null,
    departureGate: null,
    arrivalAirport: "Sheremetyevo International Airport",
    arrivalIata: "SVO",
    arrivalIcao: "UUEE",
    arrivalTerminal: null,
    arrivalGate: null,
    aircraftModel: "Sukhoi Superjet 100",
    aircraftReg: "RA-89015",
    aircraftIata: "SU95",
    aircraftIcao: "SU95",
    status: "scheduled",
    depOffsetHours: 1.5,
    durationHours: 4.5,
    delayMinutes: 25,
  },
  {
    flightNumber: "UA999",
    airlineName: "United Airlines",
    airlineIata: "UA",
    airlineIcao: "UAL",
    flightIcao: "UAL999",
    departureAirport: "Newark Liberty International Airport",
    departureIata: "EWR",
    departureIcao: "KEWR",
    departureTerminal: "C",
    departureGate: "C124",
    arrivalAirport: "London Heathrow Airport",
    arrivalIata: "LHR",
    arrivalIcao: "EGLL",
    arrivalTerminal: "2",
    arrivalGate: "B38",
    aircraftModel: "Boeing 777-200ER",
    aircraftReg: "N78001",
    aircraftIata: "B772",
    aircraftIcao: "B772",
    status: "cancelled",
    depOffsetHours: 2.0,
    durationHours: 7.2,
    delayMinutes: null,
  },
  {
    flightNumber: "DL106",
    airlineName: "Delta Air Lines",
    airlineIata: "DL",
    airlineIcao: "DAL",
    flightIcao: "DAL106",
    departureAirport: "John F. Kennedy International Airport",
    departureIata: "JFK",
    departureIcao: "KJFK",
    departureTerminal: "4",
    departureGate: "B28",
    arrivalAirport: "Frankfurt Airport",
    arrivalIata: "FRA",
    arrivalIcao: "EDDF",
    arrivalTerminal: "2",
    arrivalGate: "D5",
    aircraftModel: "Boeing 767-400ER",
    aircraftReg: "N828MH",
    aircraftIata: "B764",
    aircraftIcao: "B764",
    status: "diverted",
    depOffsetHours: -4.0,
    durationHours: 8.0,
    delayMinutes: 45,
    liveAltitudeMeters: 4200,
    liveSpeedKmh: 540,
    liveHeading: 180,
    liveLat: 50.11,
    liveLng: 8.68,
  },
];

function buildFlightFromSpec(spec: CuratedFlightSpec, now = new Date()): FlightResponse {
  const depTime = new Date(now.getTime() + spec.depOffsetHours * 3600 * 1000);
  const arrTime = new Date(depTime.getTime() + spec.durationHours * 3600 * 1000);
  const flightDate = depTime.toISOString().slice(0, 10);

  const delayMinutes = spec.delayMinutes;
  const isDelayed = delayMinutes !== null && delayMinutes > 0;

  const depScheduled = depTime.toISOString();
  const depEstimated = isDelayed
    ? new Date(depTime.getTime() + (delayMinutes ?? 0) * 60 * 1000).toISOString()
    : depScheduled;
  const depActual =
    spec.status === "in_flight" || spec.status === "landed" || spec.status === "diverted"
      ? depEstimated
      : null;

  const arrScheduled = arrTime.toISOString();
  const arrEstimated = isDelayed
    ? new Date(arrTime.getTime() + (delayMinutes ?? 0) * 60 * 1000).toISOString()
    : arrScheduled;
  const arrActual = spec.status === "landed" ? arrEstimated : null;

  let delayStatus: FlightResponse["insight"]["delayStatus"] = "on_time";
  let delaySummary = "This flight is currently on time.";

  if (spec.status === "cancelled") {
    delayStatus = "cancelled";
    delaySummary = "This flight is cancelled.";
  } else if (spec.status === "diverted") {
    delayStatus = "diverted";
    delaySummary = "This flight has been diverted.";
  } else if (delayMinutes !== null && delayMinutes > 0) {
    if (delayMinutes < 15) {
      delayStatus = "minor_delay";
      delaySummary = `This flight has a minor delay of ${delayMinutes} minutes.`;
    } else if (delayMinutes < 60) {
      delayStatus = "delayed";
      delaySummary = `This flight is delayed by ${delayMinutes} minutes.`;
    } else {
      delayStatus = "significant_delay";
      delaySummary = `This flight has a significant delay of ${delayMinutes} minutes.`;
    }
  }

  const live =
    spec.status === "in_flight" && spec.liveAltitudeMeters !== undefined
      ? {
          updated: new Date(now.getTime() - 2 * 60 * 1000).toISOString(),
          latitude: spec.liveLat ?? 28.5,
          longitude: spec.liveLng ?? 77.1,
          altitudeMeters: spec.liveAltitudeMeters,
          direction: spec.liveHeading ?? 180,
          speedKmh: spec.liveSpeedKmh ?? 850,
          speedVertical: 0,
          isGround: false,
        }
      : null;

  const flightNumberOnly = spec.flightNumber.match(/\d+$/)?.[0] ?? spec.flightNumber;

  return {
    flight: {
      number: flightNumberOnly,
      iata: spec.flightNumber,
      icao: spec.flightIcao,
      status: spec.status,
      date: flightDate,
    },
    airline: {
      name: spec.airlineName,
      iata: spec.airlineIata,
      icao: spec.airlineIcao,
    },
    route: {
      departure: {
        airport: spec.departureAirport,
        iata: spec.departureIata,
        icao: spec.departureIcao,
        terminal: spec.departureTerminal,
        gate: spec.departureGate,
      },
      arrival: {
        airport: spec.arrivalAirport,
        iata: spec.arrivalIata,
        icao: spec.arrivalIcao,
        terminal: spec.arrivalTerminal,
        gate: spec.arrivalGate,
      },
    },
    departure: {
      scheduled: depScheduled,
      estimated: depEstimated,
      actual: depActual,
      delayMinutes,
    },
    arrival: {
      scheduled: arrScheduled,
      estimated: arrEstimated,
      actual: arrActual,
      delayMinutes,
    },
    aircraft: {
      registration: spec.aircraftReg,
      iata: spec.aircraftIata,
      icao: spec.aircraftIcao,
    },
    live,
    insight: {
      delayMinutes: spec.status === "cancelled" ? null : delayMinutes,
      delayStatus,
      summary: delaySummary,
    },
    retrievedAt: now.toISOString(),
    isMock: true,
  };
}

const AIRLINE_PREFIX_MAP: Record<
  string,
  { name: string; icao: string; hubIata: string; hubName: string; hubIcao: string; regPrefix: string }
> = {
  AI: { name: "Air India", icao: "AIC", hubIata: "DEL", hubName: "Indira Gandhi International Airport", hubIcao: "VIDP", regPrefix: "VT-" },
  "6E": { name: "IndiGo", icao: "IGO", hubIata: "DEL", hubName: "Indira Gandhi International Airport", hubIcao: "VIDP", regPrefix: "VT-" },
  BA: { name: "British Airways", icao: "BAW", hubIata: "LHR", hubName: "London Heathrow Airport", hubIcao: "EGLL", regPrefix: "G-" },
  EK: { name: "Emirates", icao: "UAE", hubIata: "DXB", hubName: "Dubai International Airport", hubIcao: "OMDB", regPrefix: "A6-" },
  LH: { name: "Lufthansa", icao: "DLH", hubIata: "FRA", hubName: "Frankfurt Airport", hubIcao: "EDDF", regPrefix: "D-" },
  AF: { name: "Air France", icao: "AFR", hubIata: "CDG", hubName: "Paris Charles de Gaulle Airport", hubIcao: "LFPG", regPrefix: "F-" },
  SQ: { name: "Singapore Airlines", icao: "SIA", hubIata: "SIN", hubName: "Singapore Changi Airport", hubIcao: "WSSS", regPrefix: "9V-" },
  DL: { name: "Delta Air Lines", icao: "DAL", hubIata: "ATL", hubName: "Hartsfield-Jackson Atlanta International Airport", hubIcao: "KATL", regPrefix: "N" },
  UA: { name: "United Airlines", icao: "UAL", hubIata: "ORD", hubName: "O'Hare International Airport", hubIcao: "KORD", regPrefix: "N" },
  AA: { name: "American Airlines", icao: "AAL", hubIata: "DFW", hubName: "Dallas/Fort Worth International Airport", hubIcao: "KDFW", regPrefix: "N" },
  QF: { name: "Qantas", icao: "QFA", hubIata: "SYD", hubName: "Sydney Kingsford Smith Airport", hubIcao: "YSSY", regPrefix: "VH-" },
  KL: { name: "KLM", icao: "KLM", hubIata: "AMS", hubName: "Amsterdam Airport Schiphol", hubIcao: "EHAM", regPrefix: "PH-" },
  QR: { name: "Qatar Airways", icao: "QTR", hubIata: "DOH", hubName: "Hamad International Airport", hubIcao: "OTHH", regPrefix: "A7-" },
  EY: { name: "Etihad Airways", icao: "ETD", hubIata: "AUH", hubName: "Abu Dhabi International Airport", hubIcao: "OMAA", regPrefix: "A6-" },
  CX: { name: "Cathay Pacific", icao: "CPA", hubIata: "HKG", hubName: "Hong Kong International Airport", hubIcao: "VHHH", regPrefix: "B-" },
};

export function generateDynamicMockFlight(flightNumber: string, now = new Date()): FlightResponse {
  const normalized = flightNumber.trim().toUpperCase();
  const match = normalized.match(/^([A-Z0-9]{2,3}?)(\d{1,4})$/);

  const prefix = match ? match[1] : "XX";
  const numPart = match ? match[2] : "100";
  const num = parseInt(numPart, 10);
  const airlineInfo = AIRLINE_PREFIX_MAP[prefix] ?? {
    name: `${prefix} Airways`,
    icao: `${prefix}X`,
    hubIata: "DEL",
    hubName: "Indira Gandhi International Airport",
    hubIcao: "VIDP",
    regPrefix: "N",
  };

  const isEven = num % 2 === 0;
  const status: FlightStatus = isEven ? "in_flight" : "scheduled";

  const defaultDest = isEven
    ? { airport: "John F. Kennedy International Airport", iata: "JFK", icao: "KJFK" }
    : { airport: "London Heathrow Airport", iata: "LHR", icao: "EGLL" };

  const arrivalDest =
    airlineInfo.hubIata === defaultDest.iata
      ? defaultDest.iata === "JFK"
        ? { airport: "London Heathrow Airport", iata: "LHR", icao: "EGLL" }
        : { airport: "John F. Kennedy International Airport", iata: "JFK", icao: "KJFK" }
      : defaultDest;

  const spec: CuratedFlightSpec = {
    flightNumber: normalized,
    airlineName: airlineInfo.name,
    airlineIata: prefix,
    airlineIcao: airlineInfo.icao,
    flightIcao: `${airlineInfo.icao}${numPart}`,
    departureAirport: airlineInfo.hubName,
    departureIata: airlineInfo.hubIata,
    departureIcao: airlineInfo.hubIcao,
    departureTerminal: "3",
    departureGate: `G${(num % 30) + 1}`,
    arrivalAirport: arrivalDest.airport,
    arrivalIata: arrivalDest.iata,
    arrivalIcao: arrivalDest.icao,
    arrivalTerminal: "1",
    arrivalGate: `A${(num % 20) + 1}`,
    aircraftModel: "Boeing 787-9 Dreamliner",
    aircraftReg: `${airlineInfo.regPrefix ?? "N"}${numPart.slice(-2)}FD`,
    aircraftIata: "B789",
    aircraftIcao: "B789",
    status,
    depOffsetHours: isEven ? -2.5 : 1.5,
    durationHours: 8.0,
    delayMinutes: 0,
    liveAltitudeMeters: isEven ? 10972 : undefined,
    liveSpeedKmh: isEven ? 895 : undefined,
    liveHeading: isEven ? 310 : undefined,
    liveLat: isEven ? 41.2 : undefined,
    liveLng: isEven ? 12.8 : undefined,
  };

  return buildFlightFromSpec(spec, now);
}

export function getMockFlight(flightNumber: string, now = new Date()): FlightResponse {
  const normalized = flightNumber.trim().toUpperCase();
  const found = CURATED_FLIGHTS.find((f) => f.flightNumber === normalized);

  if (found) {
    return buildFlightFromSpec(found, now);
  }

  return generateDynamicMockFlight(normalized, now);
}

export function getMockDiscoveredFlights(limit = 10, now = new Date()): DiscoveryResponse {
  const boundedLimit = Math.max(1, Math.min(limit, 30));

  const flights: DiscoveredFlight[] = CURATED_FLIGHTS.slice(0, boundedLimit).map((spec) => {
    const depTime = new Date(now.getTime() + spec.depOffsetHours * 3600 * 1000);
    return {
      flightNumber: spec.flightNumber,
      airlineName: spec.airlineName,
      status: spec.status,
      departure: {
        airport: spec.departureAirport,
        iata: spec.departureIata,
      },
      arrival: {
        airport: spec.arrivalAirport,
        iata: spec.arrivalIata,
      },
      flightDate: depTime.toISOString().slice(0, 10),
    };
  });

  return {
    flights,
    retrievedAt: now.toISOString(),
    isMock: true,
  };
}
