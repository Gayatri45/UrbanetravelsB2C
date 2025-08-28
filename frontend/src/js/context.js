// Context.js
import { createContext, useContext, useState } from "react";

const AppContext = createContext();

export const AppProvider = ({ children }) => {
//   const [addOnsSkipped, setAddOnsSkipped] = useState(false);

  const navigateToSeatSelection = (segmentId = null) => {
    handleSeatModalContinue()
    // Store current state so we can return to add-ons tab
    setSavedAddOns(addOns)
    setShowSummaryView(false)

    // Navigate to seat selection step
    setCurrentStep(3)

    // If a specific segment ID was provided, set that as the active segment
    if (segmentId !== null) {
      setActiveSegmentIndex(Number.parseInt(segmentId))
    }
  }
  return (
    <AppContext.Provider value={{ navigateToSeatSelection }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => useContext(AppContext);
