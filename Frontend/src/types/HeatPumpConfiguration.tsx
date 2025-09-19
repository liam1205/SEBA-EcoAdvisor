
export type HotWaterTank = {
  capacityKWh: number;
};

export type HeatPumpConfiguration = {
  powerKW: number; // Power in kW
  heatPumpModel: string; 
  heatPumpUsage: string[]; // Array of strings for heat usage (e.g., "Heating", "Drinking Water")
  hotWaterTank: HotWaterTank | undefined; // Optional hot water tank configuration
};