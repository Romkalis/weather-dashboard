import type { Units, Weather } from "../types";
import styles from "./WeatherCard.module.css";

type WeatherCardProps = {
  name: string;
  weather: Weather;
  units: Units;
  onSave: () => void;
};

const WeatherCard = ({ name, weather, units, onSave }: WeatherCardProps) => {
  const tempUnit = units === "metric" ? "°C" : "°F";
  const windUnit = units === "metric" ? "km/h" : "mp/h";

  return (
    <article className={styles.card}>
      <h2 className={styles.name}>{name}</h2>
      <p className={styles.detail}>
        Temperature: {Math.round(weather.temperature)}
        {tempUnit}
      </p>
      <p className={styles.detail}>
        Wind: {Math.round(weather.windSpeed)} {windUnit}
      </p>
      <button className={styles.saveButton} type="button" onClick={onSave}>
        Save location
      </button>
    </article>
  );
};

export default WeatherCard;
