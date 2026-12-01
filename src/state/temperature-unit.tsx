import { createContext, useContext, useState, type ReactNode } from "react";

/** We named these the same as Open Meteos temperature_unit values, so we can send them straight to the API. */
export type TemperatureUnit = "celsius" | "fahrenheit";

type TemperatureUnitContextValue = {
  unit: TemperatureUnit;
  setUnit: (unit: TemperatureUnit) => void;
};

const TemperatureUnitContext = createContext<TemperatureUnitContextValue | null>(null);

/**
 * Keeps track of the C or F setting for the whole app. Home loads the forecast again when it changes.
 * TODO (Member 4): add the switch on the Settings screen and save the choice on the phone.
 */
export function TemperatureUnitProvider({ children }: { children: ReactNode }) {
  const [unit, setUnit] = useState<TemperatureUnit>("celsius");
  return (
    <TemperatureUnitContext.Provider value={{ unit, setUnit }}>
      {children}
    </TemperatureUnitContext.Provider>
  );
}

export function useTemperatureUnit() {
  const value = useContext(TemperatureUnitContext);
  if (!value) throw new Error("useTemperatureUnit must be used inside TemperatureUnitProvider");
  return value;
}
