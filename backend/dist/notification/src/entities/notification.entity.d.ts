export declare class Notification {
    id: string;
    userId: string;
    eventType?: string;
    payload?: any;
    status: 'pending' | 'sent' | 'failed';
    createdAt: Date;
    sentAt?: Date;
}
