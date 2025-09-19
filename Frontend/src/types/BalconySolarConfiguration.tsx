import type { PVArea } from "./PhotovoltaikConfiguration";
import type { PVStorage } from "./PhotovoltaikConfiguration";

export type BalconySolarConfiguration = {
  area: PVArea;
  storage: PVStorage | undefined;
};