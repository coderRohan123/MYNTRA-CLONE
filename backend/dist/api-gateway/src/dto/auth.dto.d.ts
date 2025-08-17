export declare class RegisterUserDto {
    email: string;
    password: string;
}
export declare class LoginUserDto {
    email: string;
    password: string;
}
export declare class RefreshTokenDto {
    refreshToken: string;
}
export declare class CreateRoleDto {
    name: string;
    description?: string;
}
export declare class AssignRoleDto {
    userId: string;
    roleId: string;
}
export declare class UpdateUserDto {
    userId: string;
    email?: string;
    firstName?: string;
    lastName?: string;
}
export declare class ChangePasswordDto {
    userId: string;
    oldPassword: string;
    newPassword: string;
}
export declare class RevokeTokenDto {
    refreshToken: string;
}
export declare class AuthResponseDto {
    accessToken: string;
    refreshToken: string;
    user: {
        id: string;
        email: string;
        roles: string[];
    };
}
export declare class UserDto {
    id: string;
    email: string;
    roles: string[];
    createdAt: Date;
}
export declare class RoleDto {
    id: string;
    name: string;
    description: string;
    createdAt: Date;
}
