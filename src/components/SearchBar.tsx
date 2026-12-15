import { useState, type SubmitEvent, type ChangeEvent } from "react";
import type { Units } from "../types";
import styles from "./SearchBar.module.css";

type SearchBarProps = {
  onSearch: (city: string) => void;
  units: Units;
  onUnitsChange: (units: Units) => void;
};

const SearchBar = ({ onSearch, units, onUnitsChange }: SearchBarProps) => {
  const [inputText, setInputText] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    const enteredInput = inputText.trim();
    if (enteredInput === "") {
      setError("You should enter a city");
      return;
    }

    onSearch(enteredInput);
    setInputText("");
  };

  const handleUnitsChange = (e: ChangeEvent<HTMLSelectElement>) => {
    onUnitsChange(e.target.value as Units);
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <input
        className={styles.input}
        onChange={(e) => setInputText(e.target.value)}
        type="text"
        placeholder="Enter a place..."
        value={inputText}
        aria-label="City"
      />
      {error && <span className={styles.error}>{error}</span>}
      <button className={styles.button}>Search</button>
      <select
        className={styles.units}
        value={units}
        onChange={handleUnitsChange}
        aria-label="Units"
      >
        <option value="metric">°C - Celsius</option>
        <option value="imperial">°F - Faringheit</option>
      </select>
    </form>
  );
};

export default SearchBar;
