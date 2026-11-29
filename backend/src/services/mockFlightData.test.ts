import { describe, expect, it } from "vitest";
import {
  generateDynamicMockFlight,
  getMockDiscoveredFlights,
  getMockFlight,
} from "./mockFlightData";

describe("mockFlightData", () => {
  describe("getMockFlight", () => {
    it("returns curated flight details for known flights like BA249", () => {
      const flight = getMockFlight("BA249");

      expect(flight).toBeDefined();
      expect(flight.flight.iata).toBe("BA249");
      expect(flight.airline.name).toBe("British Airways");
      expect(flight.route.departure.iata).toBe("LHR");
      expect(flight.route.arrival.iata).toBe("GIG");
      expect(flight.isMock).toBe(true);
      expect(flight.flight.status).toBe("in_flight");
      expect(flight.live).not.toBeNull();
      expect(flight.live?.altitudeMeters).toBeGreaterThan(0);
      expect(flight.retrievedAt).toBeDefined();
    });

    it("returns curated flight details for SU1531 matching test specifications", () => {
      const flight = getMockFlight("SU1531");

      expect(flight.flight.iata).toBe("SU1531");
      expect(flight.airline.name).toBe("Aeroflot");
      expect(flight.route.departure.iata).toBe("TOF");
      expect(flight.route.arrival.iata).toBe("SVO");
      expect(flight.insight.delayStatus).toBe("delayed");
      expect(flight.insight.delayMinutes).toBe(25);
      expect(flight.isMock).toBe(true);
    });

    it("dynamically generates a plausible flight for any arbitrary valid flight number", () => {
      const flight = getMockFlight("DL100");

      expect(flight).toBeDefined();
      expect(flight.flight.iata).toBe("DL100");
      expect(flight.airline.name).toBe("Delta Air Lines");
      expect(flight.route.departure.iata).toBe("ATL");
      expect(flight.isMock).toBe(true);
      expect(flight.insight.summary).toBeDefined();
    });

    it("correctly extracts numeric flight numbers without eating digits on 2-char codes", () => {
      const ai101 = getMockFlight("AI101");
      expect(ai101.flight.number).toBe("101");

      const indigo = getMockFlight("6E204");
      expect(indigo.flight.number).toBe("204");

      const ai302 = getMockFlight("AI302");
      expect(ai302.flight.number).toBe("302");
    });

    it("synchronizes flight date with scheduled departure date", () => {
      const fixedNow = new Date("2026-11-30T01:00:00Z");
      // BA249 departs 4.5 hours before 'now', which is 2026-11-29T20:30:00Z
      const ba249 = getMockFlight("BA249", fixedNow);
      expect(ba249.flight.date).toBe("2026-11-29");
      expect(ba249.departure.scheduled.startsWith("2026-11-29")).toBe(true);
    });

    it("returns realistic destination that never collides with departure hub", () => {
      // Delta hub is ATL, even number arrives at JFK
      const dl100 = generateDynamicMockFlight("DL100");
      expect(dl100.route.departure.iata).not.toBe(dl100.route.arrival.iata);

      // If an airline hub is JFK, arrival should switch to LHR
      const fakeJfkFlight = generateDynamicMockFlight("AA100");
      expect(fakeJfkFlight.route.departure.iata).not.toBe(fakeJfkFlight.route.arrival.iata);
    });

    it("accurately represents cancelled and diverted flight lifecycles", () => {
      const uaCancelled = getMockFlight("UA999");
      expect(uaCancelled.flight.status).toBe("cancelled");
      expect(uaCancelled.departure.actual).toBeNull();
      expect(uaCancelled.arrival.actual).toBeNull();
      expect(uaCancelled.insight.delayStatus).toBe("cancelled");

      const dlDiverted = getMockFlight("DL106");
      expect(dlDiverted.flight.status).toBe("diverted");
      expect(dlDiverted.departure.actual).not.toBeNull();
      expect(dlDiverted.arrival.actual).toBeNull();
      expect(dlDiverted.insight.delayStatus).toBe("diverted");
    });

    it("generates fallback details for unknown airline codes cleanly", () => {
      const flight = generateDynamicMockFlight("ZZ999");

      expect(flight.flight.iata).toBe("ZZ999");
      expect(flight.airline.name).toBe("ZZ Airways");
      expect(flight.isMock).toBe(true);
      expect(flight.route.departure.iata).toBe("DEL");
    });
  });

  describe("getMockDiscoveredFlights", () => {
    it("returns a bounded list of discovered flights", () => {
      const discovery = getMockDiscoveredFlights(5);

      expect(discovery.flights).toHaveLength(5);
      expect(discovery.isMock).toBe(true);
      expect(discovery.retrievedAt).toBeDefined();
      expect(discovery.flights[0].flightNumber).toBeDefined();
      expect(discovery.flights[0].departure.iata).toBeDefined();
      expect(discovery.flights[0].arrival.iata).toBeDefined();
    });

    it("defaults to up to 10 flights when limit is omitted", () => {
      const discovery = getMockDiscoveredFlights();

      expect(discovery.flights.length).toBeGreaterThanOrEqual(1);
      expect(discovery.flights.length).toBeLessThanOrEqual(10);
      expect(discovery.isMock).toBe(true);
    });
  });
});
