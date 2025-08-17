import { Controller, Get, Query, Body } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { AuthService } from './auth.service';
import { RegisterUserDto } from './dto/register-user.dto';
import { LoginUserDto } from './dto/login-user.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { CreateRoleDto } from './dto/create-role.dto';
import { AssignRoleDto } from './dto/assign-role.dto';
import { RevokeTokenDto } from './dto/revoke-token.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { ChangePasswordDto } from './dto/change-password.dto';

@Controller()
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Get()
  getHello(): string {
    return this.authService.getHello();
  }

  @MessagePattern({ cmd: 'get-user-by-email' })
  async getUserByEmail(data: { email: string }) {
    return this.authService.findByEmail(data.email);
  }

  @MessagePattern({ cmd: 'get-user-by-id' })
  async getUserById(data: { userId: string }) {
    return this.authService.getUserById(data.userId);
  }

  @MessagePattern({ cmd: 'register' })
  async register(@Payload() dto: RegisterUserDto) {
    return this.authService.register(dto);
  }

  @MessagePattern({ cmd: 'login' })
  async login(@Payload() dto: LoginUserDto) {
    return this.authService.login(dto);
  }

  @MessagePattern({ cmd: 'refresh-token' })
  async refreshToken(@Payload() dto: RefreshTokenDto) {
    return this.authService.refreshToken(dto);
  }

  @MessagePattern({ cmd: 'create-role' })
  async createRole(@Payload() dto: CreateRoleDto) {
    return this.authService.createRole(dto);
  }

  @MessagePattern({ cmd: 'delete-role' })
  async deleteRole(data: { roleId: string }) {
    return this.authService.deleteRole(data.roleId);
  }

  @MessagePattern({ cmd: 'assign-role' })
  async assignRole(@Payload() dto: AssignRoleDto) {
    return this.authService.assignRole(dto);
  }

  @MessagePattern({ cmd: 'unassign-role' })
  async unassignRole(@Payload() dto: AssignRoleDto) {
    return this.authService.unassignRole(dto);
  }

  @MessagePattern({ cmd: 'list-roles' })
  async listRoles() {
    return this.authService.listRoles();
  }

  @MessagePattern({ cmd: 'list-users-with-special-roles' })
  async listUsersWithSpecialRoles() {
    return this.authService.listUsersWithSpecialRoles();
  }

  @MessagePattern({ cmd: 'list-soft-deleted-users' })
  async listSoftDeletedUsers() {
    return this.authService.listSoftDeletedUsers();
  }

  @MessagePattern({ cmd: 'soft-delete-user' })
  async softDeleteUser(@Payload() data: { userId: string }) {
    return this.authService.softDeleteUser(data.userId);
  }

  @MessagePattern({ cmd: 'restore-user' })
  async restoreUser(@Payload() data: { userId: string }) {
    return this.authService.restoreUser(data.userId);
  }

  @MessagePattern({ cmd: 'revoke-token' })
  async revokeToken(@Payload() dto: RevokeTokenDto) {
    return this.authService.revokeToken(dto.refreshToken);
  }

  @MessagePattern({ cmd: 'update-user' })
  async updateUser(@Payload() dto: UpdateUserDto) {
    return this.authService.updateUser(dto);
  }

  @MessagePattern({ cmd: 'change-password' })
  async changePassword(@Payload() dto: ChangePasswordDto) {
    return this.authService.changePassword(dto);
  }

  @MessagePattern({ cmd: 'get-users-count' })
  async getUsersCountMsg() {
    return this.authService.countActiveUsers();
  }

  @Get('users/count')
  async getUserCount() {
    return this.authService.countActiveUsers();
  }
}
