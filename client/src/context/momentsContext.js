import { createContext, useContext } from "react";

export const MomentsContext = createContext(null);

export const useMoments = () => {
  const context = useContext(MomentsContext);
  if (!context) throw new Error("useMoments must be used within a MomentsProvider");
  return context;
};
