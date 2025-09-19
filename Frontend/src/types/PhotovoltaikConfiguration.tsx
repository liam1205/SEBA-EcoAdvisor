

export type PVArea = {
  peakPowerKW: number;
  orientation: number;   // in degrees (e.g. 180 = south)
  inclination: number;   // in degrees (e.g. 30° tilt)
};

export type PVStorage = {
  capacityKWh: number;
};

export type PhotovoltaikConfiguration = {
  areas: PVArea[];
  storage: PVStorage | undefined;
};