import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { RegisterUserDto } from './dto/register-user.dto';
import { LoginUserDto } from './dto/login-user.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { CreateRoleDto } from './dto/create-role.dto';
import { AssignRoleDto } from './dto/assign-role.dto';
import { RefreshToken } from './entities/refresh-token.entity';
import { Role } from './entities/role.entity';
import { UserRole } from './entities/user-role.entity';
import { UpdateUserDto } from './dto/update-user.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
export declare class AuthService {
    private readonly userRepository;
    private readonly refreshTokenRepository;
    private readonly roleRepository;
    private readonly userRoleRepository;
    constructor(userRepository: Repository<User>, refreshTokenRepository: Repository<RefreshToken>, roleRepository: Repository<Role>, userRoleRepository: Repository<UserRole>);
    findByEmail(email: string): Promise<User | null>;
    register(dto: RegisterUserDto): Promise<Omit<User, 'passwordHash'>>;
    login(dto: LoginUserDto): Promise<{
        accessToken: string;
        refreshToken: string;
    }>;
    refreshToken(dto: RefreshTokenDto): Promise<{
        accessToken: string;
        refreshToken: string;
    }>;
    createRole(dto: CreateRoleDto): Promise<Role>;
    deleteRole(roleId: string): Promise<{
        success: boolean;
    }>;
    assignRole(dto: AssignRoleDto): Promise<UserRole | null>;
    unassignRole(dto: AssignRoleDto): Promise<{
        success: boolean;
    }>;
    private syncUserRoles;
    listRoles(): Promise<Role[]>;
    listUsersWithSpecialRoles(): Promise<Omit<User, 'passwordHash'>[]>;
    listSoftDeletedUsers(): Promise<Omit<User, 'passwordHash'>[]>;
    softDeleteUser(userId: string): Promise<User>;
    restoreUser(userId: string): Promise<User>;
    revokeToken(refreshToken: string): Promise<{
        success: boolean;
    }>;
    getUserById(userId: string): Promise<Omit<User, 'passwordHash'> | null>;
    getHello(): string;
    updateUser(dto: UpdateUserDto): Promise<Omit<User, 'passwordHash'>>;
    changePassword(dto: ChangePasswordDto): Promise<{
        success: boolean;
    }>;
    countActiveUsers(): Promise<{
        count: number;
    }>;
}
