import type { Address } from './Address';

export type Property = {
    _id: string;
    name: string;
    address: Address;
    addressString?: string;
    houseOwner: string;
    houseOwnerId?: string;
    __v?: number;
};
