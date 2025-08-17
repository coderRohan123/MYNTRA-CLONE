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
exports.ProfileController = void 0;
const common_1 = require("@nestjs/common");
const microservices_1 = require("@nestjs/microservices");
const profile_service_1 = require("./profile.service");
const create_profile_dto_1 = require("./dto/create-profile.dto");
const create_address_dto_1 = require("./dto/create-address.dto");
let ProfileController = class ProfileController {
    profileService;
    constructor(profileService) {
        this.profileService = profileService;
    }
    async createProfile(createProfileDto) {
        return this.profileService.createProfile(createProfileDto);
    }
    async getProfile(data) {
        return this.profileService.getProfileByUserId(data.userId);
    }
    async updateProfile(data) {
        return this.profileService.updateProfile(data.userId, data.dto);
    }
    async deleteProfile(data) {
        await this.profileService.deleteProfile(data.userId);
        return { message: 'Profile deleted successfully' };
    }
    async getProfileWithAddresses(data) {
        return this.profileService.getProfileWithAddresses(data.userId);
    }
    async createAddress(createAddressDto) {
        return this.profileService.createAddress(createAddressDto);
    }
    async getAddress(data) {
        return this.profileService.getAddressById(data.addressId);
    }
    async getAddressesByProfile(data) {
        return this.profileService.getAddressesByProfileId(data.profileId);
    }
    async updateAddress(data) {
        return this.profileService.updateAddress(data.addressId, data.dto);
    }
    async deleteAddress(data) {
        await this.profileService.deleteAddress(data.addressId);
        return { message: 'Address deleted successfully' };
    }
    async setDefaultAddress(data) {
        return this.profileService.setDefaultAddress(data.addressId);
    }
    async getDefaultAddress(data) {
        return this.profileService.getDefaultAddress(data.profileId);
    }
    async getProfilesByUserIds(data) {
        return this.profileService.getProfilesByUserIds(data.userIds);
    }
    async searchProfiles(data) {
        return this.profileService.searchProfiles(data.query);
    }
    async getProfileStats() {
        return this.profileService.getProfileStats();
    }
    async validateProfileExists(data) {
        return this.profileService.validateProfileExists(data.userId);
    }
    async validateAddressBelongsToUser(data) {
        return this.profileService.validateAddressBelongsToUser(data.addressId, data.userId);
    }
};
exports.ProfileController = ProfileController;
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'create-profile' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_profile_dto_1.CreateProfileDto]),
    __metadata("design:returntype", Promise)
], ProfileController.prototype, "createProfile", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'get-profile' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ProfileController.prototype, "getProfile", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'update-profile' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ProfileController.prototype, "updateProfile", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'delete-profile' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ProfileController.prototype, "deleteProfile", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'get-profile-with-addresses' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ProfileController.prototype, "getProfileWithAddresses", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'create-address' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_address_dto_1.CreateAddressDto]),
    __metadata("design:returntype", Promise)
], ProfileController.prototype, "createAddress", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'get-address' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ProfileController.prototype, "getAddress", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'get-addresses-by-profile' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ProfileController.prototype, "getAddressesByProfile", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'update-address' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ProfileController.prototype, "updateAddress", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'delete-address' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ProfileController.prototype, "deleteAddress", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'set-default-address' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ProfileController.prototype, "setDefaultAddress", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'get-default-address' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ProfileController.prototype, "getDefaultAddress", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'get-profiles-by-user-ids' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ProfileController.prototype, "getProfilesByUserIds", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'search-profiles' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ProfileController.prototype, "searchProfiles", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'get-profile-stats' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ProfileController.prototype, "getProfileStats", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'validate-profile-exists' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ProfileController.prototype, "validateProfileExists", null);
__decorate([
    (0, microservices_1.MessagePattern)({ cmd: 'validate-address-belongs-to-user' }),
    __param(0, (0, microservices_1.Payload)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ProfileController.prototype, "validateAddressBelongsToUser", null);
exports.ProfileController = ProfileController = __decorate([
    (0, common_1.Controller)(),
    (0, common_1.UsePipes)(new common_1.ValidationPipe({ transform: true })),
    __metadata("design:paramtypes", [profile_service_1.ProfileService])
], ProfileController);
//# sourceMappingURL=profile.controller.js.map