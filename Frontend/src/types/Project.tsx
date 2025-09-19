import type { PhotovoltaikConfiguration } from "./PhotovoltaikConfiguration";
import type { BalconySolarConfiguration } from "./BalconySolarConfiguration";
import type { HeatPumpConfiguration } from "./HeatPumpConfiguration";


export type ProjectType = "Photovoltaik" | "Balcony Solar" | "Heatpump" | "Individual (Notes and Documents)";

export const projectTypes: ProjectType[] = [
  "Photovoltaik",
  "Balcony Solar",
  "Heatpump",
  "Individual (Notes and Documents)"
];


export interface Project {
    _id: string;
    name: string;
    projectType: ProjectType;
    individualNote?: string;
    address: {
        street: string;
        city: string;
        postCode: string;
        country: string;
        extraInfo: string;
    };
    houseOwner: string;
    property: string;
    propertyName?: string;
    __v: number;
    type: ProjectType;
    photovoltaikConfiguration?: PhotovoltaikConfiguration;
    balconySolarConfiguration?: BalconySolarConfiguration;
    heatPumpConfiguration?: HeatPumpConfiguration;
};
