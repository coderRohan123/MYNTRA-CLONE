import { ProfileService } from './profile.service';
import { CreateProfileDto } from './dto/create-profile.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { CreateAddressDto } from './dto/create-address.dto';
import { UpdateAddressDto } from './dto/update-address.dto';
export declare class ProfileController {
    private readonly profileService;
    constructor(profileService: ProfileService);
    createProfile(createProfileDto: CreateProfileDto): Promise<import("./entities/profile.entity").Profile>;
    getProfile(data: {
        userId: string;
    }): Promise<import("./entities/profile.entity").Profile>;
    updateProfile(data: {
        userId: string;
        dto: UpdateProfileDto;
    }): Promise<import("./entities/profile.entity").Profile>;
    deleteProfile(data: {
        userId: string;
    }): Promise<{
        message: string;
    }>;
    getProfileWithAddresses(data: {
        userId: string;
    }): Promise<{
        profile: import("./entities/profile.entity").Profile;
        addresses: import("./entities/address.entity").Address[];
    }>;
    createAddress(createAddressDto: CreateAddressDto): Promise<import("./entities/address.entity").Address>;
    getAddress(data: {
        addressId: string;
    }): Promise<import("./entities/address.entity").Address>;
    getAddressesByProfile(data: {
        profileId: string;
    }): Promise<import("./entities/address.entity").Address[]>;
    updateAddress(data: {
        addressId: string;
        dto: UpdateAddressDto;
    }): Promise<import("./entities/address.entity").Address>;
    deleteAddress(data: {
        addressId: string;
    }): Promise<{
        message: string;
    }>;
    setDefaultAddress(data: {
        addressId: string;
    }): Promise<import("./entities/address.entity").Address>;
    getDefaultAddress(data: {
        profileId: string;
    }): Promise<import("./entities/address.entity").Address | null>;
    getProfilesByUserIds(data: {
        userIds: string[];
    }): Promise<import("./entities/profile.entity").Profile[]>;
    searchProfiles(data: {
        query: string;
    }): Promise<import("./entities/profile.entity").Profile[]>;
    getProfileStats(): Promise<{
        totalProfiles: number;
        profilesWithAddresses: number;
        profilesWithCompleteInfo: number;
    }>;
    validateProfileExists(data: {
        userId: string;
    }): Promise<boolean>;
    validateAddressBelongsToUser(data: {
        addressId: string;
        userId: string;
    }): Promise<boolean>;
}
