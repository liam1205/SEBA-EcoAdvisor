import type { Address } from './Address';
import type { Role } from './Role';

export type HouseOwner = {
    _id: string;
    email: string;
    password: string;
    firstname: string;
    lastname: string;
    phone: string;
    address: Address;
    status: string;
    role: Role;
    properties: string[];
};
