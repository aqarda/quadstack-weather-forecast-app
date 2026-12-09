import { createContext, useContext, type ReactNode } from "react";

import { useDevicePreference } from "@/state/device-preference";

export type TemperatureUnit = "celsius" | "fahrenheit";

type UnitState = {
  unit: TemperatureUnit;
  setUnit: (value: TemperatureUnit) => void;
};

const UnitContext = createContext<UnitState | null>(null);

export function TemperatureUnitProvider({ children }: { children: ReactNode }) {
  const [value, setUnit] = useDevicePreference(
    "skycast.temperature-unit",
    "celsius",
  );

  const unit = value === "fahrenheit" ? "fahrenheit" : "celsius";

  return (
    <UnitContext.Provider value={{ unit, setUnit }}>
      {children}
    </UnitContext.Provider>
  );
}

export function useTemperatureUnit() {
  const value = useContext(UnitContext);
  if (!value) throw new Error("useTemperatureUnit requires TemperatureUnitProvider");
  return value;
}