export const Role = {
    EnergyConsultant: 'EnergyConsultant',
    HouseOwner: 'HouseOwner'
} as const;

export type Role = typeof Role[keyof typeof Role];