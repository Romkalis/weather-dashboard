import type { SavedLocation, Weather } from "../types";

export type LocationsAction =
  | { type: "add"; location: SavedLocation }
  | { type: "remove"; id: string }
  | { type: "fetchStart"; id: string }
  | { type: "fetchSuccess"; id: string; weather: Weather }
  | { type: "fetchError"; id: string; error: string };

const updateById = (
  state: SavedLocation[],
  id: string,
  patch: Partial<SavedLocation>,
): SavedLocation[] => state.map((item) => (item.id === id ? { ...item, ...patch } : item));

export function locationsReducer(state: SavedLocation[], action: LocationsAction): SavedLocation[] {
  switch (action.type) {
    case "add":
      if (state.some((item) => item.id === action.location.id)) return state;
      return [...state, action.location];
    case "remove":
      return state.filter((item) => item.id !== action.id);
    case "fetchStart":
      return updateById(state, action.id, { status: "loading", error: undefined });
    case "fetchSuccess":
      return updateById(state, action.id, {
        status: "success",
        weather: action.weather,
        error: undefined,
      });
    case "fetchError":
      return updateById(state, action.id, { status: "error", error: action.error });
    default:
      return state;
  }
}
