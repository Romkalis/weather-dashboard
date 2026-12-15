import "./App.css";
import { useState } from "react";
import SearchBar from "./components/SearchBar";
import type { Units } from "./types";

function App() {
  const [units, setUnits] = useState<Units>("metric");

  const onSearchHandler = (city: string) => {
    console.log(city);
  };

  return (
    <>
      <main>
        <h1>Weather app</h1>
        <SearchBar onSearch={onSearchHandler} units={units} onUnitsChange={setUnits} />
      </main>
    </>
  );
}

export default App;
