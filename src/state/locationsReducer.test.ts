import { describe, it, expect } from "vitest";
import { locationsReducer } from "./locationsReducer";
import type { SavedLocation, Weather } from "../types";

const location: SavedLocation = {
  id: "44.8,20.46,metric",
  name: "Belgrade",
  latitude: 44.8,
  longitude: 20.46,
  units: "metric",
  status: "idle",
};

const weather: Weather = {
  temperature: 5,
  windSpeed: 10,
  weatherCode: 3,
  time: "2026-12-14T20:00",
};

describe("locationsReducer", () => {
  it("adds a location", () => {
    const state = locationsReducer([], { type: "add", location });
    expect(state).toEqual([location]);
  });

  it("does not add a duplicate", () => {
    const initial = [location];
    const state = locationsReducer(initial, { type: "add", location });
    expect(state).toBe(initial);
  });

  it("removes a location", () => {
    const state = locationsReducer([location], { type: "remove", id: location.id });
    expect(state).toEqual([]);
  });

  it("sets loading and clears error on fetchStart", () => {
    const state = locationsReducer([{ ...location, status: "error", error: "fail" }], {
      type: "fetchStart",
      id: location.id,
    });
    expect(state[0].status).toBe("loading");
    expect(state[0].error).toBeUndefined();
  });

  it("stores weather on fetchSuccess", () => {
    const state = locationsReducer([location], {
      type: "fetchSuccess",
      id: location.id,
      weather,
    });
    expect(state[0].status).toBe("success");
    expect(state[0].weather).toEqual(weather);
  });

  it("stores error and keeps old weather on fetchError", () => {
    const state = locationsReducer([{ ...location, weather }], {
      type: "fetchError",
      id: location.id,
      error: "Network error",
    });
    expect(state[0].status).toBe("error");
    expect(state[0].error).toBe("Network error");
    expect(state[0].weather).toEqual(weather);
  });

  it("leaves other items untouched", () => {
    const other = { ...location, id: "other" };
    const state = locationsReducer([location, other], { type: "fetchStart", id: location.id });
    expect(state[1]).toBe(other);
  });
});
