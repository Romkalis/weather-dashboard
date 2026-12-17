import styles from "./App.module.css";
import { useEffect, useState, useCallback } from "react";
import { useLocalStorage } from "./hooks/useLocalStorage";
import { locationsReducer, type LocationsAction } from "./state/locationsReducer";
import SearchBar from "./components/SearchBar";
import { fetchWeather, searchCity, type City } from "./api/weather";
import type { SavedLocation, Status, Units, Weather } from "./types";
import WeatherCard from "./components/WeatherCard";
import { SavedLocations } from "./components/SavedLocations";

type QueryType = {
  city: string;
};

function App() {
  const [units, setUnits] = useState<Units>("metric");
  const [query, setQuery] = useState<QueryType | null>(null); // i used an object, because as primitive -, if we input city twice - we can get "loading" insted result (because of dependencies in useEffect)
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [city, setCity] = useState<City | null>(null);
  const [weather, setWeather] = useState<Weather | null>(null);
  const [locations, setLocations] = useLocalStorage<SavedLocation[]>("saved-locations", []);

  const dispatch = useCallback(
    (action: LocationsAction) => setLocations((prev) => locationsReducer(prev, action)),
    [setLocations],
  );

  const handleSearch = (newQuery: string) => {
    setQuery({ city: newQuery });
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

  const handleSave = () => {
    if (!city || !weather) return;
    dispatch({
      type: "add",
      location: {
        id: `${city.latitude},${city.longitude},${units}`,
        name: city.name,
        latitude: city.latitude,
        longitude: city.longitude,
        units,
        weather,
        status: "success",
      },
    });
  };

  useEffect(() => {
    if (!query) return;

    const controller = new AbortController();

    const cityQuery = query.city;

    async function load() {
      try {
        const foundCity = await searchCity(cityQuery, controller.signal);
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
    <main className={styles.app}>
      <h1 className={styles.title}>Weather app</h1>
      <SearchBar onSearch={handleSearch} units={units} onUnitsChange={handleUnitsChange} />

      {status === "loading" && <p className={styles.status}>Loading...</p>}
      {status === "error" && (
        <p className={`${styles.status} ${styles.error}`} role="alert">
          {error}
        </p>
      )}
      {status === "success" && city && weather && (
        <WeatherCard name={city.name} weather={weather} units={units} onSave={handleSave} />
      )}
      {locations.length > 0 && <SavedLocations locations={locations} dispatch={dispatch} />}
    </main>
  );
}

export default App;
