import SavedLocationItem from "./SavedLocationItem";
import styles from "./SavedLocations.module.css";
import type { SavedLocation } from "../types";
import type { Dispatch } from "react";
import type { LocationsAction } from "../state/locationsReducer";

type SavedLocationsProps = {
  locations: Array<SavedLocation>;
  dispatch: Dispatch<LocationsAction>;
};

export const SavedLocations = ({ locations, dispatch }: SavedLocationsProps) => {
  return (
    <section className={styles.section}>
      <h2 className={styles.title}>Saved places</h2>
      <ul className={styles.list}>
        {locations.map((location) => (
          <SavedLocationItem location={location} key={location.id} dispatch={dispatch} />
        ))}
      </ul>
    </section>
  );
};
