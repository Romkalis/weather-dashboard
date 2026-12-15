import type { Units, Weather } from "../types";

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
    <article>
      <h2>{name}</h2>
      <p>
        Temperature: {Math.round(weather.temperature)}
        {tempUnit}
      </p>
      <p>
        Wind: {Math.round(weather.windSpeed)} {windUnit}
      </p>
      <button type="button" onClick={onSave}>
        Save location
      </button>
    </article>
  );
};

export default WeatherCard;
