"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const user_entity_1 = require("./entities/user.entity");
const refresh_token_entity_1 = require("./entities/refresh-token.entity");
const role_entity_1 = require("./entities/role.entity");
const user_role_entity_1 = require("./entities/user-role.entity");
const microservices_1 = require("@nestjs/microservices");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const typeorm_3 = require("typeorm");
const JWT_SECRET = process.env.JWT_SECRET || 'changeme';
const JWT_EXPIRES_IN = '24h';
const REFRESH_EXPIRES_IN = 60 * 60 * 24 * 7;
let AuthService = class AuthService {
    userRepository;
    refreshTokenRepository;
    roleRepository;
    userRoleRepository;
    constructor(userRepository, refreshTokenRepository, roleRepository, userRoleRepository) {
        this.userRepository = userRepository;
        this.refreshTokenRepository = refreshTokenRepository;
        this.roleRepository = roleRepository;
        this.userRoleRepository = userRoleRepository;
    }
    async findByEmail(email) {
        return this.userRepository.findOne({
            where: { email },
            withDeleted: false
        });
    }
    async register(dto) {
        try {
            const existing = await this.userRepository.findOne({
                where: { email: dto.email },
                withDeleted: true
            });
            if (existing) {
                if (existing.deletedAt) {
                    throw new microservices_1.RpcException('Account was deleted. Please contact support to restore.');
                }
                throw new microservices_1.RpcException('Email already in use');
            }
            const passwordHash = await bcrypt.hash(dto.password, 12);
            let userRole = await this.roleRepository.findOne({ where: { name: 'user' } });
            if (!userRole) {
                userRole = this.roleRepository.create({ name: 'user', description: 'Default user role' });
                await this.roleRepository.save(userRole);
            }
            const user = this.userRepository.create({
                email: dto.email,
                passwordHash,
                roles: ['user'],
            });
            const saved = await this.userRepository.save(user);
            await this.userRoleRepository.save({ userId: saved.id, roleId: userRole.id });
            const { passwordHash: _, ...result } = saved;
            return result;
        }
        catch (err) {
            if (err instanceof microservices_1.RpcException)
                throw err;
            throw new microservices_1.RpcException('Registration failed: ' + (err.message || 'Internal server error'));
        }
    }
    async login(dto) {
        try {
            const user = await this.userRepository.findOne({
                where: { email: dto.email },
                withDeleted: false
            });
            if (!user) {
                throw new microservices_1.RpcException('Invalid credentials');
            }
            const valid = await bcrypt.compare(dto.password, user.passwordHash);
            if (!valid) {
                throw new microservices_1.RpcException('Invalid credentials');
            }
            const userRoles = await this.userRoleRepository.find({ where: { userId: user.id } });
            let roles = [];
            if (userRoles.length > 0) {
                const roleIds = userRoles.map(ur => ur.roleId);
                const rolesEntities = await this.roleRepository.find({
                    where: roleIds.map(id => ({ id }))
                });
                roles = rolesEntities.map(r => r.name);
            }
            if (roles.length === 0) {
                roles = ['user'];
            }
            user.roles = roles;
            await this.userRepository.save(user);
            const payload = { sub: user.id, email: user.email, roles };
            const accessToken = jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
            const refreshTokenValue = jwt.sign({ sub: user.id }, JWT_SECRET, { expiresIn: REFRESH_EXPIRES_IN });
            const refreshToken = this.refreshTokenRepository.create({
                userId: user.id,
                token: refreshTokenValue,
                expiresAt: new Date(Date.now() + REFRESH_EXPIRES_IN * 1000),
            });
            await this.refreshTokenRepository.save(refreshToken);
            return { accessToken, refreshToken: refreshTokenValue };
        }
        catch (err) {
            if (err instanceof microservices_1.RpcException)
                throw err;
            throw new microservices_1.RpcException('Login failed: ' + (err.message || 'Internal server error'));
        }
    }
    async refreshToken(dto) {
        try {
            const tokenDoc = await this.refreshTokenRepository.findOne({ where: { token: dto.refreshToken } });
            if (!tokenDoc || tokenDoc.expiresAt < new Date()) {
                throw new microservices_1.RpcException('Invalid or expired refresh token');
            }
            let payload;
            try {
                payload = jwt.verify(dto.refreshToken, JWT_SECRET);
            }
            catch {
                throw new microservices_1.RpcException('Invalid refresh token');
            }
            const user = await this.userRepository.findOne({
                where: { id: tokenDoc.userId },
                withDeleted: false
            });
            if (!user) {
                throw new microservices_1.RpcException('User not found');
            }
            const userRoles = await this.userRoleRepository.find({ where: { userId: user.id } });
            let roles = [];
            if (userRoles.length > 0) {
                const roleIds = userRoles.map(ur => ur.roleId);
                const rolesEntities = await this.roleRepository.find({
                    where: roleIds.map(id => ({ id }))
                });
                roles = rolesEntities.map(r => r.name);
            }
            if (roles.length === 0) {
                roles = ['user'];
            }
            user.roles = roles;
            await this.userRepository.save(user);
            await this.refreshTokenRepository.delete({ id: tokenDoc.id });
            const newRefreshTokenValue = jwt.sign({ sub: user.id }, JWT_SECRET, { expiresIn: REFRESH_EXPIRES_IN });
            const newRefreshToken = this.refreshTokenRepository.create({
                userId: user.id,
                token: newRefreshTokenValue,
                expiresAt: new Date(Date.now() + REFRESH_EXPIRES_IN * 1000),
            });
            await this.refreshTokenRepository.save(newRefreshToken);
            const accessToken = jwt.sign({ sub: user.id, email: user.email, roles }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
            return { accessToken, refreshToken: newRefreshTokenValue };
        }
        catch (err) {
            if (err instanceof microservices_1.RpcException)
                throw err;
            throw new microservices_1.RpcException('Token refresh failed: ' + (err.message || 'Internal server error'));
        }
    }
    async createRole(dto) {
        try {
            const existing = await this.roleRepository.findOne({ where: { name: dto.name } });
            if (existing) {
                throw new microservices_1.RpcException('Role already exists');
            }
            const role = this.roleRepository.create(dto);
            return this.roleRepository.save(role);
        }
        catch (err) {
            if (err instanceof microservices_1.RpcException)
                throw err;
            throw new microservices_1.RpcException('Role creation failed: ' + (err.message || 'Internal server error'));
        }
    }
    async deleteRole(roleId) {
        try {
            const role = await this.roleRepository.findOne({ where: { id: roleId } });
            if (!role) {
                throw new microservices_1.RpcException('Role not found');
            }
            if (['admin', 'user'].includes(role.name)) {
                throw new microservices_1.RpcException(`Cannot delete core role: ${role.name}`);
            }
            const usageCount = await this.userRoleRepository.count({ where: { roleId } });
            if (usageCount > 0) {
                throw new microservices_1.RpcException(`Cannot delete role as it is currently assigned to ${usageCount} user(s).`);
            }
            await this.roleRepository.delete(roleId);
            return { success: true };
        }
        catch (err) {
            if (err instanceof microservices_1.RpcException)
                throw err;
            throw new microservices_1.RpcException('Failed to delete role: ' + (err.message || 'Internal server error'));
        }
    }
    async assignRole(dto) {
        try {
            const user = await this.userRepository.findOne({
                where: { id: dto.userId },
                withDeleted: false
            });
            if (!user) {
                throw new microservices_1.RpcException('User not found');
            }
            const role = await this.roleRepository.findOne({ where: { id: dto.roleId } });
            if (!role) {
                throw new microservices_1.RpcException('Role not found');
            }
            const existing = await this.userRoleRepository.findOne({
                where: { userId: dto.userId, roleId: dto.roleId },
            });
            if (existing) {
                await this.syncUserRoles(dto.userId);
                return existing;
            }
            const userRole = this.userRoleRepository.create({
                userId: dto.userId,
                roleId: dto.roleId,
            });
            await this.userRoleRepository.save(userRole);
            await this.syncUserRoles(dto.userId);
            return userRole;
        }
        catch (err) {
            if (err instanceof microservices_1.RpcException)
                throw err;
            throw new microservices_1.RpcException('Role assignment failed: ' + (err.message || 'Internal server error'));
        }
    }
    async unassignRole(dto) {
        try {
            const { userId, roleId } = dto;
            const user = await this.userRepository.findOne({ where: { id: userId } });
            if (!user) {
                throw new microservices_1.RpcException('User not found.');
            }
            const role = await this.roleRepository.findOne({ where: { id: roleId } });
            if (!role) {
                throw new microservices_1.RpcException('Role not found.');
            }
            if (role.name === 'admin' && user.roles.length === 1 && user.roles.includes('admin')) {
                throw new microservices_1.RpcException('Cannot remove the only role from an admin user.');
            }
            const result = await this.userRoleRepository.delete({ userId, roleId });
            if (result.affected === 0) {
                throw new microservices_1.RpcException('User does not have this role assigned.');
            }
            await this.syncUserRoles(userId);
            return { success: true };
        }
        catch (err) {
            if (err instanceof microservices_1.RpcException)
                throw err;
            throw new microservices_1.RpcException('Role unassignment failed: ' + (err.message || 'Internal server error'));
        }
    }
    async syncUserRoles(userId) {
        try {
            const userRoles = await this.userRoleRepository.find({ where: { userId } });
            const roleIds = userRoles.map(ur => ur.roleId);
            if (roleIds.length === 0) {
                await this.userRepository.update(userId, { roles: ['user'] });
                return;
            }
            const rolesEntities = await this.roleRepository.find({
                where: roleIds.map(id => ({ id }))
            });
            const roles = rolesEntities.map(r => r.name);
            await this.userRepository.update(userId, { roles });
        }
        catch (err) {
            throw new microservices_1.RpcException('Failed to sync user roles: ' + (err.message || 'Internal server error'));
        }
    }
    async listRoles() {
        try {
            return this.roleRepository.find();
        }
        catch (err) {
            throw new microservices_1.RpcException('Failed to list roles: ' + (err.message || 'Internal server error'));
        }
    }
    async listUsersWithSpecialRoles() {
        try {
            const allUsers = await this.userRepository.find({
                withDeleted: false
            });
            const specialUsers = allUsers.filter(user => {
                if (!user.roles || user.roles.length === 0) {
                    return false;
                }
                if (user.roles.length === 1 && user.roles[0] === 'user') {
                    return false;
                }
                return true;
            });
            return specialUsers.map(user => {
                const { passwordHash, ...userWithoutPassword } = user;
                return userWithoutPassword;
            });
        }
        catch (err) {
            throw new microservices_1.RpcException('Failed to list users with special roles: ' + (err.message || 'Internal server error'));
        }
    }
    async listSoftDeletedUsers() {
        try {
            const deletedUsers = await this.userRepository.find({
                withDeleted: true,
                where: {
                    deletedAt: (0, typeorm_3.Not)((0, typeorm_3.IsNull)()),
                },
            });
            return deletedUsers.map(user => {
                const { passwordHash, ...userWithoutPassword } = user;
                return userWithoutPassword;
            });
        }
        catch (err) {
            throw new microservices_1.RpcException('Failed to list soft-deleted users: ' + (err.message || 'Internal server error'));
        }
    }
    async softDeleteUser(userId) {
        try {
            const user = await this.userRepository.findOne({
                where: { id: userId },
                withDeleted: false
            });
            if (!user) {
                throw new microservices_1.RpcException('User not found');
            }
            user.deletedAt = new Date();
            return this.userRepository.save(user);
        }
        catch (err) {
            if (err instanceof microservices_1.RpcException)
                throw err;
            throw new microservices_1.RpcException('Failed to delete user: ' + (err.message || 'Internal server error'));
        }
    }
    async restoreUser(userId) {
        try {
            const user = await this.userRepository.findOne({
                where: { id: userId },
                withDeleted: true
            });
            if (!user) {
                throw new microservices_1.RpcException('User not found');
            }
            if (!user.deletedAt) {
                throw new microservices_1.RpcException('User is not deleted');
            }
            user.deletedAt = undefined;
            return this.userRepository.save(user);
        }
        catch (err) {
            if (err instanceof microservices_1.RpcException)
                throw err;
            throw new microservices_1.RpcException('Failed to restore user: ' + (err.message || 'Internal server error'));
        }
    }
    async revokeToken(refreshToken) {
        try {
            const result = await this.refreshTokenRepository.delete({ token: refreshToken });
            return { success: (result.affected ?? 0) > 0 };
        }
        catch (err) {
            throw new microservices_1.RpcException('Failed to revoke token: ' + (err.message || 'Internal server error'));
        }
    }
    async getUserById(userId) {
        try {
            const user = await this.userRepository.findOne({
                where: { id: userId },
                withDeleted: false
            });
            if (!user)
                return null;
            const { passwordHash: _, ...result } = user;
            return result;
        }
        catch (err) {
            throw new microservices_1.RpcException('Failed to get user: ' + (err.message || 'Internal server error'));
        }
    }
    getHello() {
        return 'Hello World!';
    }
    async updateUser(dto) {
        try {
            const user = await this.userRepository.findOne({
                where: { id: dto.userId },
                withDeleted: false
            });
            if (!user) {
                throw new microservices_1.RpcException('User not found');
            }
            if (dto.email) {
                const existingUser = await this.userRepository.findOne({
                    where: { email: dto.email },
                    withDeleted: false
                });
                if (existingUser && existingUser.id !== dto.userId) {
                    throw new microservices_1.RpcException('Email already in use');
                }
                user.email = dto.email;
            }
            const saved = await this.userRepository.save(user);
            const { passwordHash: _, ...result } = saved;
            return result;
        }
        catch (err) {
            if (err instanceof microservices_1.RpcException)
                throw err;
            throw new microservices_1.RpcException('Failed to update user: ' + (err.message || 'Internal server error'));
        }
    }
    async changePassword(dto) {
        try {
            const user = await this.userRepository.findOne({
                where: { id: dto.userId },
                withDeleted: false
            });
            if (!user) {
                throw new microservices_1.RpcException('User not found');
            }
            const valid = await bcrypt.compare(dto.oldPassword, user.passwordHash);
            if (!valid) {
                throw new microservices_1.RpcException('Invalid old password');
            }
            const passwordHash = await bcrypt.hash(dto.newPassword, 12);
            user.passwordHash = passwordHash;
            await this.userRepository.save(user);
            return { success: true };
        }
        catch (err) {
            if (err instanceof microservices_1.RpcException)
                throw err;
            throw new microservices_1.RpcException('Failed to change password: ' + (err.message || 'Internal server error'));
        }
    }
    async countActiveUsers() {
        const count = await this.userRepository.count({ where: { deletedAt: (0, typeorm_3.IsNull)() } });
        return { count };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(1, (0, typeorm_1.InjectRepository)(refresh_token_entity_1.RefreshToken)),
    __param(2, (0, typeorm_1.InjectRepository)(role_entity_1.Role)),
    __param(3, (0, typeorm_1.InjectRepository)(user_role_entity_1.UserRole)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], AuthService);
//# sourceMappingURL=auth.service.js.map