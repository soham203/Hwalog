import { createContext, useContext } from "react";

export const UiContext = createContext(null);

export const useUi = () => {
  const context = useContext(UiContext);
  if (!context) throw new Error("useUi must be used within a UiProvider");
  return context;
};
