import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App";

// Fake answers from Open-Meteo, so tests never use the real network
const cityResponse = {
  ok: true,
  json: async () => ({
    results: [{ name: "Belgrade", latitude: 44.8, longitude: 20.46, country: "Serbia" }],
  }),
};

const weatherResponse = {
  ok: true,
  json: async () => ({
    current: { time: "2026-12-16T12:00", temperature_2m: 5, wind_speed_10m: 10, weather_code: 3 },
  }),
};

const notFoundResponse = {
  ok: true,
  json: async () => ({ results: [] }),
};

describe("App", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("shows weather after search", async () => {
    const fetchMock = vi.fn();
    fetchMock.mockResolvedValueOnce(cityResponse);
    fetchMock.mockResolvedValueOnce(weatherResponse);
    vi.stubGlobal("fetch", fetchMock);

    render(<App />);
    await userEvent.type(screen.getByLabelText("City"), "Belgrade{enter}");

    expect(await screen.findByText("Belgrade, Serbia")).toBeInTheDocument();
    expect(screen.getByText("Temperature: 5°C")).toBeInTheDocument();
  });

  it("shows an error when the city is not found", async () => {
    const fetchMock = vi.fn();
    fetchMock.mockResolvedValue(notFoundResponse);
    vi.stubGlobal("fetch", fetchMock);

    render(<App />);
    await userEvent.type(screen.getByLabelText("City"), "qwzx{enter}");

    expect(await screen.findByText('City "qwzx" not found')).toBeInTheDocument();
  });

  it("does not hang on loading when the same city is searched twice", async () => {
    const fetchMock = vi.fn();
    fetchMock.mockResolvedValue(notFoundResponse);
    vi.stubGlobal("fetch", fetchMock);

    render(<App />);
    await userEvent.type(screen.getByLabelText("City"), "qwzx{enter}");
    await screen.findByText('City "qwzx" not found');

    await userEvent.type(screen.getByLabelText("City"), "qwzx{enter}");

    expect(await screen.findByText('City "qwzx" not found')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("shows a validation message and does not fetch for empty input", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    render(<App />);
    await userEvent.click(screen.getByText("Search"));

    expect(screen.getByText("You should enter a city")).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("saves a location and removes it", async () => {
    const fetchMock = vi.fn();
    fetchMock.mockResolvedValueOnce(cityResponse);
    fetchMock.mockResolvedValueOnce(weatherResponse);
    vi.stubGlobal("fetch", fetchMock);

    render(<App />);
    await userEvent.type(screen.getByLabelText("City"), "Belgrade{enter}");
    await userEvent.click(await screen.findByText("Save location"));

    expect(screen.getByText("Saved places")).toBeInTheDocument();

    await userEvent.click(screen.getByText("Remove"));

    expect(screen.queryByText("Saved places")).not.toBeInTheDocument();
  });

  it("shows weather in fahrenheit after changing units", async () => {
    const fetchMock = vi.fn();
    fetchMock.mockResolvedValueOnce(cityResponse);
    fetchMock.mockResolvedValueOnce(weatherResponse);
    fetchMock.mockResolvedValueOnce(cityResponse);
    fetchMock.mockResolvedValueOnce(weatherResponse);
    vi.stubGlobal("fetch", fetchMock);

    render(<App />);
    await userEvent.type(screen.getByLabelText("City"), "Belgrade{enter}");
    await screen.findByText("Belgrade, Serbia");

    await userEvent.selectOptions(screen.getByLabelText("Units"), "imperial");

    expect(await screen.findByText("Temperature: 5°F")).toBeInTheDocument();
  });
});
