import "./App.css";
import { useEffect, useState } from "react";
import SearchBar from "./components/SearchBar";
import { fetchWeather, searchCity, type City } from "./api/weather";
import type { Status, Units, Weather } from "./types";
import WeatherCard from "./components/WeatherCard";

function App() {
  const [units, setUnits] = useState<Units>("metric");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [city, setCity] = useState<City | null>(null);
  const [weather, setWeather] = useState<Weather | null>(null);

  const handleSearch = (newQuery: string) => {
    setQuery(newQuery);
    setStatus("loading");
    setError("");
  };

  const handleUnitsChange = (newUnits: Units) => {
    setUnits(newUnits);
    if (query) {
      setStatus("loading");
      setError("");
    }
  };

  useEffect(() => {
    if (!query) return;

    const controller = new AbortController();

    async function load() {
      try {
        const foundCity = await searchCity(query, controller.signal);
        const foundWeather = await fetchWeather(
          foundCity.latitude,
          foundCity.longitude,
          units,
          controller.signal,
        );
        setCity(foundCity);
        setWeather(foundWeather);
        setStatus("success");
      } catch (err) {
        if (controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : "Something went wrong");
        setStatus("error");
      }
    }

    load();

    return () => controller.abort();
  }, [query, units]);

  return (
    <main>
      <h1>Weather app</h1>
      <SearchBar onSearch={handleSearch} units={units} onUnitsChange={handleUnitsChange} />

      {status === "loading" && <p>Loading...</p>}
      {status === "error" && <p role="alert">{error}</p>}
      {status === "success" && city && weather && (
        <WeatherCard
          name={city.name}
          weather={weather}
          units={units}
          onSave={() => console.log("save", city.name)}
        />
      )}
    </main>
  );
}

export default App;
