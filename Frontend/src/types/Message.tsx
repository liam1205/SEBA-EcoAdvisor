export type Message = {
    _id?: string;
    sender: string;
    receiver?: string; 
    content: string;
    timestamp: string;
    isFile: boolean;
    filename?: string;
    readAt?: Date | null;
}