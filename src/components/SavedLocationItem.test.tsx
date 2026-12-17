import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import SavedLocationItem from "./SavedLocationItem";
import type { SavedLocation } from "../types";

const location: SavedLocation = {
  id: "44.8,20.46,metric",
  name: "Belgrade, Serbia",
  latitude: 44.8,
  longitude: 20.46,
  units: "metric",
  weather: { temperature: 5, windSpeed: 10, weatherCode: 3, time: "2026-12-16T12:00" },
  status: "success",
};

describe("SavedLocationItem", () => {
  it("shows the city and its weather", () => {
    render(<SavedLocationItem location={location} dispatch={vi.fn()} />);

    expect(screen.getByText("Belgrade, Serbia")).toBeInTheDocument();
    expect(screen.getByText("5°C · Wind: 10 km/h")).toBeInTheDocument();
  });

  it("sends remove when Remove is clicked", async () => {
    const dispatch = vi.fn();
    render(<SavedLocationItem location={location} dispatch={dispatch} />);

    await userEvent.click(screen.getByText("Remove"));

    expect(dispatch).toHaveBeenCalledWith({ type: "remove", id: location.id });
  });

  it("sends fetchStart when Refresh is clicked", async () => {
    const dispatch = vi.fn();
    render(<SavedLocationItem location={location} dispatch={dispatch} />);

    await userEvent.click(screen.getByText("Refresh"));

    expect(dispatch).toHaveBeenCalledWith({ type: "fetchStart", id: location.id });
  });
});
