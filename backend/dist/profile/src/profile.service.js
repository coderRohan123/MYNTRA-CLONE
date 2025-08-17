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
exports.ProfileService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const profile_entity_1 = require("./entities/profile.entity");
const address_entity_1 = require("./entities/address.entity");
let ProfileService = class ProfileService {
    profileRepository;
    addressRepository;
    constructor(profileRepository, addressRepository) {
        this.profileRepository = profileRepository;
        this.addressRepository = addressRepository;
    }
    async createProfile(createProfileDto) {
        const existingProfile = await this.profileRepository.findOne({
            where: { userId: createProfileDto.userId, deletedAt: (0, typeorm_2.IsNull)() }
        });
        if (existingProfile) {
            throw new common_1.ConflictException('Profile already exists for this user');
        }
        const profile = this.profileRepository.create(createProfileDto);
        return this.profileRepository.save(profile);
    }
    async getProfileByUserId(userId) {
        const profile = await this.profileRepository.findOne({
            where: { userId, deletedAt: (0, typeorm_2.IsNull)() }
        });
        if (!profile) {
            throw new common_1.NotFoundException('Profile not found');
        }
        return profile;
    }
    async updateProfile(userId, updateProfileDto) {
        const profile = await this.getProfileByUserId(userId);
        Object.assign(profile, updateProfileDto);
        return this.profileRepository.save(profile);
    }
    async deleteProfile(userId) {
        const profile = await this.getProfileByUserId(userId);
        profile.deletedAt = new Date();
        await this.profileRepository.save(profile);
    }
    async getProfileWithAddresses(userId) {
        const profile = await this.getProfileByUserId(userId);
        const addresses = await this.addressRepository.find({
            where: { profileId: profile.id, deletedAt: (0, typeorm_2.IsNull)() },
            order: { isDefault: 'DESC', createdAt: 'ASC' }
        });
        return { profile, addresses };
    }
    async createAddress(createAddressDto) {
        const profile = await this.profileRepository.findOne({
            where: { id: createAddressDto.profileId, deletedAt: (0, typeorm_2.IsNull)() }
        });
        if (!profile) {
            throw new common_1.NotFoundException('Profile not found');
        }
        if (createAddressDto.isDefault || createAddressDto.isDefault === undefined) {
            await this.resetDefaultAddress(createAddressDto.profileId);
        }
        const address = this.addressRepository.create(createAddressDto);
        return this.addressRepository.save(address);
    }
    async getAddressById(addressId) {
        const address = await this.addressRepository.findOne({
            where: { id: addressId, deletedAt: (0, typeorm_2.IsNull)() }
        });
        if (!address) {
            throw new common_1.NotFoundException('Address not found');
        }
        return address;
    }
    async getAddressesByProfileId(profileId) {
        return this.addressRepository.find({
            where: { profileId, deletedAt: (0, typeorm_2.IsNull)() },
            order: { isDefault: 'DESC', createdAt: 'ASC' }
        });
    }
    async updateAddress(addressId, updateAddressDto) {
        const address = await this.getAddressById(addressId);
        if (updateAddressDto.isDefault) {
            await this.resetDefaultAddress(address.profileId);
        }
        Object.assign(address, updateAddressDto);
        return this.addressRepository.save(address);
    }
    async deleteAddress(addressId) {
        const address = await this.getAddressById(addressId);
        address.deletedAt = new Date();
        await this.addressRepository.save(address);
    }
    async setDefaultAddress(addressId) {
        const address = await this.getAddressById(addressId);
        await this.resetDefaultAddress(address.profileId);
        address.isDefault = true;
        return this.addressRepository.save(address);
    }
    async getDefaultAddress(profileId) {
        return this.addressRepository.findOne({
            where: { profileId, isDefault: true, deletedAt: (0, typeorm_2.IsNull)() }
        });
    }
    async resetDefaultAddress(profileId) {
        await this.addressRepository.update({ profileId, deletedAt: (0, typeorm_2.IsNull)() }, { isDefault: false });
    }
    async getProfilesByUserIds(userIds) {
        return this.profileRepository
            .createQueryBuilder('profile')
            .where('profile.userId IN (:...userIds)', { userIds })
            .andWhere('profile.deletedAt IS NULL')
            .getMany();
    }
    async searchProfiles(query) {
        return this.profileRepository
            .createQueryBuilder('profile')
            .where('profile.deletedAt IS NULL')
            .andWhere('((profile.firstName LIKE :query OR profile.lastName LIKE :query) OR profile.email LIKE :query OR profile.phone LIKE :query)', { query: `%${query}%` })
            .getMany();
    }
    async getProfileStats() {
        const totalProfiles = await this.profileRepository.count({
            where: { deletedAt: (0, typeorm_2.IsNull)() }
        });
        const profilesWithAddresses = await this.profileRepository
            .createQueryBuilder('profile')
            .innerJoin('address', 'address', 'address.profileId = profile.id')
            .where('profile.deletedAt IS NULL')
            .andWhere('address.deletedAt IS NULL')
            .getCount();
        const profilesWithCompleteInfo = await this.profileRepository
            .createQueryBuilder('profile')
            .where('profile.deletedAt IS NULL')
            .andWhere('profile.firstName IS NOT NULL')
            .andWhere('profile.lastName IS NOT NULL')
            .andWhere('profile.email IS NOT NULL')
            .andWhere('profile.phone IS NOT NULL')
            .getCount();
        return {
            totalProfiles,
            profilesWithAddresses,
            profilesWithCompleteInfo
        };
    }
    async validateProfileExists(userId) {
        const profile = await this.profileRepository.findOne({
            where: { userId, deletedAt: (0, typeorm_2.IsNull)() }
        });
        return !!profile;
    }
    async validateAddressBelongsToUser(addressId, userId) {
        const address = await this.addressRepository
            .createQueryBuilder('address')
            .innerJoin('profile', 'profile', 'profile.id = address.profileId')
            .where('address.id = :addressId', { addressId })
            .andWhere('profile.userId = :userId', { userId })
            .andWhere('address.deletedAt IS NULL')
            .andWhere('profile.deletedAt IS NULL')
            .getOne();
        return !!address;
    }
};
exports.ProfileService = ProfileService;
exports.ProfileService = ProfileService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(profile_entity_1.Profile)),
    __param(1, (0, typeorm_1.InjectRepository)(address_entity_1.Address)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], ProfileService);
//# sourceMappingURL=profile.service.js.map