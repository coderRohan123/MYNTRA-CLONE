import { AuthService } from './auth.service';
import { RegisterUserDto } from './dto/register-user.dto';
import { LoginUserDto } from './dto/login-user.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { CreateRoleDto } from './dto/create-role.dto';
import { AssignRoleDto } from './dto/assign-role.dto';
import { RevokeTokenDto } from './dto/revoke-token.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    getHello(): string;
    getUserByEmail(data: {
        email: string;
    }): Promise<import("./entities/user.entity").User | null>;
    getUserById(data: {
        userId: string;
    }): Promise<Omit<import("./entities/user.entity").User, "passwordHash"> | null>;
    register(dto: RegisterUserDto): Promise<Omit<import("./entities/user.entity").User, "passwordHash">>;
    login(dto: LoginUserDto): Promise<{
        accessToken: string;
        refreshToken: string;
    }>;
    refreshToken(dto: RefreshTokenDto): Promise<{
        accessToken: string;
        refreshToken: string;
    }>;
    createRole(dto: CreateRoleDto): Promise<import("./entities/role.entity").Role>;
    deleteRole(data: {
        roleId: string;
    }): Promise<{
        success: boolean;
    }>;
    assignRole(dto: AssignRoleDto): Promise<import("./entities/user-role.entity").UserRole | null>;
    unassignRole(dto: AssignRoleDto): Promise<{
        success: boolean;
    }>;
    listRoles(): Promise<import("./entities/role.entity").Role[]>;
    listUsersWithSpecialRoles(): Promise<Omit<import("./entities/user.entity").User, "passwordHash">[]>;
    listSoftDeletedUsers(): Promise<Omit<import("./entities/user.entity").User, "passwordHash">[]>;
    softDeleteUser(data: {
        userId: string;
    }): Promise<import("./entities/user.entity").User>;
    restoreUser(data: {
        userId: string;
    }): Promise<import("./entities/user.entity").User>;
    revokeToken(dto: RevokeTokenDto): Promise<{
        success: boolean;
    }>;
    updateUser(dto: UpdateUserDto): Promise<Omit<import("./entities/user.entity").User, "passwordHash">>;
    changePassword(dto: ChangePasswordDto): Promise<{
        success: boolean;
    }>;
    getUsersCountMsg(): Promise<{
        count: number;
    }>;
    getUserCount(): Promise<{
        count: number;
    }>;
}
