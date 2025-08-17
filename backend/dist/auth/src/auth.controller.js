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
exports.AuthController = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const auth_service_1 = require("./auth.service");
const register_user_dto_1 = require("./dto/register-user.dto");
const login_user_dto_1 = require("./dto/login-user.dto");
const refresh_token_dto_1 = require("./dto/refresh-token.dto");
const create_role_dto_1 = require("./dto/create-role.dto");
const assign_role_dto_1 = require("./dto/assign-role.dto");
const revoke_token_dto_1 = require("./dto/revoke-token.dto");
const update_user_dto_1 = require("./dto/update-user.dto");
const change_password_dto_1 = require("./dto/change-password.dto");
let AuthController = class AuthController {
    authService;
    constructor(authService) {
        this.authService = authService;
    }
    getHello() {
        return this.authService.getHello();
    }
    async getUserByEmail(data) {
        return this.authService.findByEmail(data.email);
    }
    async getUserById(data) {
        return this.authService.getUserById(data.userId);
    }
    async register(dto) {
        return this.authService.register(dto);
    }
    async login(dto) {
        return this.authService.login(dto);
    }
    async refreshToken(dto) {
        return this.authService.refreshToken(dto);
    }
    async createRole(dto) {
        return this.authService.createRole(dto);
    }
    async deleteRole(data) {
        return this.authService.deleteRole(data.roleId);
    }
    async assignRole(dto) {
        return this.authService.assignRole(dto);
    }
    async unassignRole(dto) {
        return this.authService.unassignRole(dto);
    }
    async listRoles() {
        return this.authService.listRoles();
    }
    async listUsersWithSpecialRoles() {
        return this.authService.listUsersWithSpecialRoles();
    }
    async listSoftDeletedUsers() {
        return this.authService.listSoftDeletedUsers();
    }
    async softDeleteUser(data) {
        return this.authService.softDeleteUser(data.userId);
    }
    async restoreUser(data) {
        return this.authService.restoreUser(data.userId);
    }
    async revokeToken(dto) {
        return this.authService.revokeToken(dto.refreshToken);
    }
    async updateUser(dto) {
        return this.authService.updateUser(dto);
    }
    async changePassword(dto) {
        return this.authService.changePassword(dto);
    }
    async getUsersCountMsg() {
        return this.authService.countActiveUsers();
    }
    async getUserCount() {
        return this.authService.countActiveUsers();
    }
};
exports.AuthController = AuthController;
__decorate([
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", String)
], AuthController.prototype, "getHello", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'get-user-by-email' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "getUserByEmail", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'get-user-by-id' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "getUserById", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'register' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [register_user_dto_1.RegisterUserDto]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "register", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'login' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [login_user_dto_1.LoginUserDto]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "login", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'refresh-token' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [refresh_token_dto_1.RefreshTokenDto]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "refreshToken", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'create-role' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_role_dto_1.CreateRoleDto]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "createRole", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'delete-role' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "deleteRole", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'assign-role' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [assign_role_dto_1.AssignRoleDto]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "assignRole", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'unassign-role' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [assign_role_dto_1.AssignRoleDto]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "unassignRole", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'list-roles' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "listRoles", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'list-users-with-special-roles' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "listUsersWithSpecialRoles", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'list-soft-deleted-users' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "listSoftDeletedUsers", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'soft-delete-user' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "softDeleteUser", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'restore-user' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "restoreUser", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'revoke-token' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [revoke_token_dto_1.RevokeTokenDto]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "revokeToken", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'update-user' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [update_user_dto_1.UpdateUserDto]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "updateUser", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'change-password' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [change_password_dto_1.ChangePasswordDto]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "changePassword", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'get-users-count' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "getUsersCountMsg", null);
__decorate([
    (0, common_1.Get)('users/count'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "getUserCount", null);
exports.AuthController = AuthController = __decorate([
    (0, common_1.Controller)(),
    __metadata("design:paramtypes", [auth_service_1.AuthService])
], AuthController);
//# sourceMappingURL=auth.controller.js.map