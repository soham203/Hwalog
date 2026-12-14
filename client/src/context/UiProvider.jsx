// UI state shared between the header, the bottom bar and the pages:
// - query:    text in the header search box, filters the library
// - momentQuery: the same box while on the Moments page
// - addQuery: null when the "add a title" dialog is closed, otherwise its starting text
// - adult:    how 18+ titles appear: "show" | "blur" | "hide" (remembered on this device)

import { useState } from "react";
import { UiContext } from "./uiContext";

const ADULT_KEY = "adultTitles";

const readAdult = () => {
  try {
    const saved = localStorage.getItem(ADULT_KEY);
    if (["show", "blur", "hide"].includes(saved)) return saved;
    // Setting used by the previous design
    return localStorage.getItem("hideNSFW") === "true" ? "hide" : "show";
  } catch {
    return "show";
  }
};

export const UiProvider = ({ children }) => {
  const [query, setQuery] = useState("");
  const [momentQuery, setMomentQuery] = useState("");
  const [addQuery, setAddQuery] = useState(null);
  const [adult, setAdultState] = useState(readAdult);

  const setAdult = (value) => {
    setAdultState(value);
    try {
      localStorage.setItem(ADULT_KEY, value);
    } catch {
      // Storage unavailable: the choice still applies until the page is closed
    }
  };

  return (
    <UiContext.Provider
      value={{
        query, setQuery, momentQuery, setMomentQuery, addQuery, setAddQuery, adult, setAdult,
      }}
    >
      {children}
    </UiContext.Provider>
  );
};
