export declare class User {
    id: string;
    email: string;
    passwordHash: string;
    roles: string[];
    createdAt: Date;
    updatedAt: Date;
    deletedAt?: Date;
}
