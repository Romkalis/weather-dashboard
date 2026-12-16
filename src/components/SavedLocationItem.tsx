import { useEffect, type Dispatch } from "react";
import { fetchWeather } from "../api/weather";
import styles from "./SavedLocationItem.module.css";
import type { SavedLocation } from "../types";
import type { LocationsAction } from "../state/locationsReducer";

type SavedLocationProps = {
  location: SavedLocation;
  dispatch: Dispatch<LocationsAction>;
};

const SavedLocationItem = ({ location, dispatch }: SavedLocationProps) => {
  const tempUnit = location.units === "metric" ? "°C" : "°F";
  const windUnit = location.units === "metric" ? "km/h" : "mph";
  const isLoading = location.status === "loading";

  // Refresh sets status to "loading"; this effect does the request for this item only.
  useEffect(() => {
    if (location.status !== "loading") return;

    const controller = new AbortController();

    async function load() {
      try {
        const weather = await fetchWeather(
          location.latitude,
          location.longitude,
          location.units,
          controller.signal,
        );
        dispatch({ type: "fetchSuccess", id: location.id, weather });
      } catch (err) {
        if (controller.signal.aborted) return;
        dispatch({
          type: "fetchError",
          id: location.id,
          error: err instanceof Error ? err.message : "Something went wrong",
        });
      }
    }

    load();

    return () => controller.abort();
  }, [
    location.status,
    location.id,
    location.latitude,
    location.longitude,
    location.units,
    dispatch,
  ]);

  return (
    <li className={styles.item}>
      <div className={styles.info}>
        <p className={styles.name}>
          {location.name} <span className={styles.units}>({location.units})</span>
        </p>
        {location.weather && (
          <p className={styles.detail}>
            {Math.round(location.weather.temperature)}
            {tempUnit} · Wind: {Math.round(location.weather.windSpeed)} {windUnit}
          </p>
        )}
        {isLoading && <p className={styles.detail}>Loading...</p>}
        {location.status === "error" && (
          <p className={styles.error} role="alert">
            {location.error}
          </p>
        )}
      </div>

      <div className={styles.actions}>
        <button
          className={styles.button}
          type="button"
          disabled={isLoading}
          onClick={() => dispatch({ type: "fetchStart", id: location.id })}
        >
          Refresh
        </button>
        <button
          className={styles.button}
          type="button"
          onClick={() => dispatch({ type: "remove", id: location.id })}
        >
          Remove
        </button>
      </div>
    </li>
  );
};

export default SavedLocationItem;
