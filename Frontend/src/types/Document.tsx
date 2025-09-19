import type { Address } from './Address';

export type Document = {
    _id?: string;
    name: string;
    fileType: string;
    uploadedAt: Date;
    url: string;
    project?: string | { id: string; name: string };
    property?: string | { id: string; name: string };
    address?: Address;
    houseOwner?: string | { id: string; name: string };
};
