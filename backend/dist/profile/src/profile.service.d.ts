import { Repository } from 'typeorm';
import { Profile } from './entities/profile.entity';
import { Address } from './entities/address.entity';
import { CreateProfileDto } from './dto/create-profile.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { CreateAddressDto } from './dto/create-address.dto';
import { UpdateAddressDto } from './dto/update-address.dto';
export declare class ProfileService {
    private profileRepository;
    private addressRepository;
    constructor(profileRepository: Repository<Profile>, addressRepository: Repository<Address>);
    createProfile(createProfileDto: CreateProfileDto): Promise<Profile>;
    getProfileByUserId(userId: string): Promise<Profile>;
    updateProfile(userId: string, updateProfileDto: UpdateProfileDto): Promise<Profile>;
    deleteProfile(userId: string): Promise<void>;
    getProfileWithAddresses(userId: string): Promise<{
        profile: Profile;
        addresses: Address[];
    }>;
    createAddress(createAddressDto: CreateAddressDto): Promise<Address>;
    getAddressById(addressId: string): Promise<Address>;
    getAddressesByProfileId(profileId: string): Promise<Address[]>;
    updateAddress(addressId: string, updateAddressDto: UpdateAddressDto): Promise<Address>;
    deleteAddress(addressId: string): Promise<void>;
    setDefaultAddress(addressId: string): Promise<Address>;
    getDefaultAddress(profileId: string): Promise<Address | null>;
    private resetDefaultAddress;
    getProfilesByUserIds(userIds: string[]): Promise<Profile[]>;
    searchProfiles(query: string): Promise<Profile[]>;
    getProfileStats(): Promise<{
        totalProfiles: number;
        profilesWithAddresses: number;
        profilesWithCompleteInfo: number;
    }>;
    validateProfileExists(userId: string): Promise<boolean>;
    validateAddressBelongsToUser(addressId: string, userId: string): Promise<boolean>;
}
