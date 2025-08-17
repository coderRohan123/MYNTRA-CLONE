import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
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
import { RpcException } from '@nestjs/microservices';
import * as bcrypt from 'bcryptjs';
import * as jwt from 'jsonwebtoken';
import { UpdateUserDto } from './dto/update-user.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { Not, ArrayContains, IsNull } from 'typeorm';

const JWT_SECRET = process.env.JWT_SECRET || 'changeme';
const JWT_EXPIRES_IN = '24h';
const REFRESH_EXPIRES_IN = 60 * 60 * 24 * 7; // 7 days in seconds

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(RefreshToken)
    private readonly refreshTokenRepository: Repository<RefreshToken>,
    @InjectRepository(Role)
    private readonly roleRepository: Repository<Role>,
    @InjectRepository(UserRole)
    private readonly userRoleRepository: Repository<UserRole>,
  ) {}

  async findByEmail(email: string): Promise<User | null> {
    return this.userRepository.findOne({ 
      where: { email },
      withDeleted: false // Exclude soft-deleted users
    });
  }

  async register(dto: RegisterUserDto): Promise<Omit<User, 'passwordHash'>> {
    try {
      const existing = await this.userRepository.findOne({ 
        where: { email: dto.email },
        withDeleted: true // Check including soft-deleted users
      });
      
      if (existing) {
        if (existing.deletedAt) {
          throw new RpcException('Account was deleted. Please contact support to restore.');
        }
        throw new RpcException('Email already in use');
      }

      const passwordHash = await bcrypt.hash(dto.password, 12); // Increased salt rounds
      
      // Ensure 'user' role exists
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
      
      // Assign 'user' role in user_roles table
      await this.userRoleRepository.save({ userId: saved.id, roleId: userRole.id });
      
      const { passwordHash: _, ...result } = saved;
      return result;
    } catch (err) {
      if (err instanceof RpcException) throw err;
      throw new RpcException('Registration failed: ' + (err.message || 'Internal server error'));
    }
  }

  async login(dto: LoginUserDto): Promise<{ accessToken: string; refreshToken: string }> {
    try {
      const user = await this.userRepository.findOne({ 
        where: { email: dto.email },
        withDeleted: false // Exclude soft-deleted users
      });
      
      if (!user) {
        throw new RpcException('Invalid credentials');
      }

      const valid = await bcrypt.compare(dto.password, user.passwordHash);
      if (!valid) {
        throw new RpcException('Invalid credentials');
      }

      // Fetch roles for the user
      const userRoles = await this.userRoleRepository.find({ where: { userId: user.id } });
      let roles: string[] = [];
      
      if (userRoles.length > 0) {
        const roleIds = userRoles.map(ur => ur.roleId);
        // Fixed: Use find instead of deprecated findByIds
        const rolesEntities = await this.roleRepository.find({ 
          where: roleIds.map(id => ({ id }))
        });
        roles = rolesEntities.map(r => r.name);
      }
      
      if (roles.length === 0) {
        roles = ['user']; // fallback, but should not be needed
      }

      // Update the user's roles field for consistency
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
    } catch (err) {
      if (err instanceof RpcException) throw err;
      throw new RpcException('Login failed: ' + (err.message || 'Internal server error'));
    }
  }

  async refreshToken(dto: RefreshTokenDto): Promise<{ accessToken: string; refreshToken: string }> {
    try {
      const tokenDoc = await this.refreshTokenRepository.findOne({ where: { token: dto.refreshToken } });
      if (!tokenDoc || tokenDoc.expiresAt < new Date()) {
        throw new RpcException('Invalid or expired refresh token');
      }

      let payload: any;
      try {
        payload = jwt.verify(dto.refreshToken, JWT_SECRET);
      } catch {
        throw new RpcException('Invalid refresh token');
      }

      const user = await this.userRepository.findOne({ 
        where: { id: tokenDoc.userId },
        withDeleted: false
      });
      
      if (!user) {
        throw new RpcException('User not found');
      }

      // Fetch roles for the user
      const userRoles = await this.userRoleRepository.find({ where: { userId: user.id } });
      let roles: string[] = [];
      
      if (userRoles.length > 0) {
        const roleIds = userRoles.map(ur => ur.roleId);
        // Fixed: Use find instead of deprecated findByIds
        const rolesEntities = await this.roleRepository.find({ 
          where: roleIds.map(id => ({ id }))
        });
        roles = rolesEntities.map(r => r.name);
      }
      
      if (roles.length === 0) {
        roles = ['user']; // fallback, but should not be needed
      }

      // Update the user's roles field for consistency
      user.roles = roles;
      await this.userRepository.save(user);

      // Rotate refresh token for security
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
    } catch (err) {
      if (err instanceof RpcException) throw err;
      throw new RpcException('Token refresh failed: ' + (err.message || 'Internal server error'));
    }
  }

  async createRole(dto: CreateRoleDto): Promise<Role> {
    try {
      const existing = await this.roleRepository.findOne({ where: { name: dto.name } });
      if (existing) {
        throw new RpcException('Role already exists');
      }
      
      const role = this.roleRepository.create(dto);
      return this.roleRepository.save(role);
    } catch (err) {
      if (err instanceof RpcException) throw err;
      throw new RpcException('Role creation failed: ' + (err.message || 'Internal server error'));
    }
  }

  async deleteRole(roleId: string): Promise<{ success: boolean }> {
    try {
      // Prevent deleting core roles
      const role = await this.roleRepository.findOne({ where: { id: roleId } });
      if (!role) {
        throw new RpcException('Role not found');
      }
      if (['admin', 'user'].includes(role.name)) {
        throw new RpcException(`Cannot delete core role: ${role.name}`);
      }

      // Check if the role is assigned to any users
      const usageCount = await this.userRoleRepository.count({ where: { roleId } });
      if (usageCount > 0) {
        throw new RpcException(`Cannot delete role as it is currently assigned to ${usageCount} user(s).`);
      }

      await this.roleRepository.delete(roleId);
      return { success: true };
    } catch (err) {
      if (err instanceof RpcException) throw err;
      throw new RpcException('Failed to delete role: ' + (err.message || 'Internal server error'));
    }
  }

  async assignRole(dto: AssignRoleDto): Promise<UserRole | null> {
    try {
      // Validate user exists
      const user = await this.userRepository.findOne({ 
        where: { id: dto.userId },
        withDeleted: false
      });
      if (!user) {
        throw new RpcException('User not found');
      }

      // Validate role exists
      const role = await this.roleRepository.findOne({ where: { id: dto.roleId } });
      if (!role) {
        throw new RpcException('Role not found');
      }

      // Check if the user already has this role
      const existing = await this.userRoleRepository.findOne({
        where: { userId: dto.userId, roleId: dto.roleId },
      });
      
      if (existing) {
        await this.syncUserRoles(dto.userId);
        return existing;
      }

      // Assign the role in user_roles
      const userRole = this.userRoleRepository.create({
        userId: dto.userId,
        roleId: dto.roleId,
      });
      
      await this.userRoleRepository.save(userRole);

      // Sync the user's roles array
      await this.syncUserRoles(dto.userId);

      return userRole;
    } catch (err) {
      if (err instanceof RpcException) throw err;
      throw new RpcException('Role assignment failed: ' + (err.message || 'Internal server error'));
    }
  }

  async unassignRole(dto: AssignRoleDto): Promise<{ success: boolean }> {
    try {
      const { userId, roleId } = dto;

      // Find the user to ensure they exist
      const user = await this.userRepository.findOne({ where: { id: userId } });
      if (!user) {
        throw new RpcException('User not found.');
      }
      
      // Find the role to ensure it exists
      const role = await this.roleRepository.findOne({ where: { id: roleId } });
      if (!role) {
        throw new RpcException('Role not found.');
      }

      // Prevent removing the 'admin' role from the user if it's their only role
      if (role.name === 'admin' && user.roles.length === 1 && user.roles.includes('admin')) {
         throw new RpcException('Cannot remove the only role from an admin user.');
      }
      
      // Delete the entry from the user_roles join table
      const result = await this.userRoleRepository.delete({ userId, roleId });

      if (result.affected === 0) {
        throw new RpcException('User does not have this role assigned.');
      }

      // Sync the user's roles array
      await this.syncUserRoles(userId);

      return { success: true };

    } catch (err) {
      if (err instanceof RpcException) throw err;
      throw new RpcException('Role unassignment failed: ' + (err.message || 'Internal server error'));
    }
  }

  private async syncUserRoles(userId: string) {
    try {
      const userRoles = await this.userRoleRepository.find({ where: { userId } });
      const roleIds = userRoles.map(ur => ur.roleId);
      
      if (roleIds.length === 0) {
        await this.userRepository.update(userId, { roles: ['user'] });
        return;
      }
      
      // Fixed: Use find instead of deprecated findByIds
      const rolesEntities = await this.roleRepository.find({ 
        where: roleIds.map(id => ({ id }))
      });
      const roles = rolesEntities.map(r => r.name);
      
      await this.userRepository.update(userId, { roles });
    } catch (err) {
      throw new RpcException('Failed to sync user roles: ' + (err.message || 'Internal server error'));
    }
  }

  async listRoles(): Promise<Role[]> {
    try {
      return this.roleRepository.find();
    } catch (err) {
      throw new RpcException('Failed to list roles: ' + (err.message || 'Internal server error'));
    }
  }

  async listUsersWithSpecialRoles(): Promise<Omit<User, 'passwordHash'>[]> {
    try {
      // Get all users and filter for those with special roles
      const allUsers = await this.userRepository.find({
        withDeleted: false
      });

      // Filter users who have roles other than just 'user'
      const specialUsers = allUsers.filter(user => {
        // User has no roles (shouldn't happen but safety check)
        if (!user.roles || user.roles.length === 0) {
          return false;
        }
        
        // User has only 'user' role
        if (user.roles.length === 1 && user.roles[0] === 'user') {
          return false;
        }
        
        // User has multiple roles or roles other than 'user'
        return true;
      });

      // Remove passwordHash from response
      return specialUsers.map(user => {
        const { passwordHash, ...userWithoutPassword } = user;
        return userWithoutPassword;
      });
    } catch (err) {
      throw new RpcException('Failed to list users with special roles: ' + (err.message || 'Internal server error'));
    }
  }

  async listSoftDeletedUsers(): Promise<Omit<User, 'passwordHash'>[]> {
    try {
      const deletedUsers = await this.userRepository.find({
        withDeleted: true,
        where: {
          deletedAt: Not(IsNull()),
        },
      });

      return deletedUsers.map(user => {
        const { passwordHash, ...userWithoutPassword } = user;
        return userWithoutPassword;
      });
    } catch (err) {
      throw new RpcException('Failed to list soft-deleted users: ' + (err.message || 'Internal server error'));
    }
  }

  async softDeleteUser(userId: string): Promise<User> {
    try {
      const user = await this.userRepository.findOne({ 
        where: { id: userId },
        withDeleted: false
      });
      
      if (!user) {
        throw new RpcException('User not found');
      }
      
      user.deletedAt = new Date();
      return this.userRepository.save(user);
    } catch (err) {
      if (err instanceof RpcException) throw err;
      throw new RpcException('Failed to delete user: ' + (err.message || 'Internal server error'));
    }
  }

  async restoreUser(userId: string): Promise<User> {
    try {
      const user = await this.userRepository.findOne({ 
        where: { id: userId },
        withDeleted: true
      });
      
      if (!user) {
        throw new RpcException('User not found');
      }
      
      if (!user.deletedAt) {
        throw new RpcException('User is not deleted');
      }
      
      user.deletedAt = undefined;
      return this.userRepository.save(user);
    } catch (err) {
      if (err instanceof RpcException) throw err;
      throw new RpcException('Failed to restore user: ' + (err.message || 'Internal server error'));
    }
  }

  async revokeToken(refreshToken: string): Promise<{ success: boolean }> {
    try {
      const result = await this.refreshTokenRepository.delete({ token: refreshToken });
      return { success: (result.affected ?? 0) > 0 };
    } catch (err) {
      throw new RpcException('Failed to revoke token: ' + (err.message || 'Internal server error'));
    }
  }

  async getUserById(userId: string): Promise<Omit<User, 'passwordHash'> | null> {
    try {
      const user = await this.userRepository.findOne({ 
        where: { id: userId },
        withDeleted: false
      });
      
      if (!user) return null;
      
      const { passwordHash: _, ...result } = user;
      return result;
    } catch (err) {
      throw new RpcException('Failed to get user: ' + (err.message || 'Internal server error'));
    }
  }

  getHello(): string {
    return 'Hello World!';
  }

  async updateUser(dto: UpdateUserDto): Promise<Omit<User, 'passwordHash'>> {
    try {
      const user = await this.userRepository.findOne({ 
        where: { id: dto.userId },
        withDeleted: false
      });
      
      if (!user) {
        throw new RpcException('User not found');
      }
      
      if (dto.email) {
        // Check if email is already taken by another user
        const existingUser = await this.userRepository.findOne({ 
          where: { email: dto.email },
          withDeleted: false
        });
        if (existingUser && existingUser.id !== dto.userId) {
          throw new RpcException('Email already in use');
        }
        user.email = dto.email;
      }
      
      // Note: firstName and lastName would need to be added to User entity
      // For now, we'll just update email
      
      const saved = await this.userRepository.save(user);
      const { passwordHash: _, ...result } = saved;
      return result;
    } catch (err) {
      if (err instanceof RpcException) throw err;
      throw new RpcException('Failed to update user: ' + (err.message || 'Internal server error'));
    }
  }

  async changePassword(dto: ChangePasswordDto): Promise<{ success: boolean }> {
    try {
      const user = await this.userRepository.findOne({ 
        where: { id: dto.userId },
        withDeleted: false
      });
      
      if (!user) {
        throw new RpcException('User not found');
      }
      
      const valid = await bcrypt.compare(dto.oldPassword, user.passwordHash);
      if (!valid) {
        throw new RpcException('Invalid old password');
      }
      
      const passwordHash = await bcrypt.hash(dto.newPassword, 12);
      user.passwordHash = passwordHash;
      
      await this.userRepository.save(user);
      return { success: true };
    } catch (err) {
      if (err instanceof RpcException) throw err;
      throw new RpcException('Failed to change password: ' + (err.message || 'Internal server error'));
    }
  }

  async countActiveUsers(): Promise<{ count: number }> {
    const count = await this.userRepository.count({ where: { deletedAt: IsNull() } });
    return { count };
  }
}
