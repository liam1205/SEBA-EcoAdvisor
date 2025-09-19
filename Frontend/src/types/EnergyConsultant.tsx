import type { Address } from './Address';
import type { Profile } from './Profile';
import type { HouseOwner } from './HouseOwner';
import type { Role } from './Role';

export type EnergyConsultant = {
    _id: string;
    email: string;
    password: string;
    profile?: Profile;
    firstname?: string;
    lastname?: string;
    address?: Address;
    role: Role;
    properties: string[];
    houseOwner: HouseOwner[];
}
