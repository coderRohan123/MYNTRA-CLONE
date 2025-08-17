import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import { Profile } from './entities/profile.entity';
import { Address } from './entities/address.entity';
import { CreateProfileDto } from './dto/create-profile.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { CreateAddressDto } from './dto/create-address.dto';
import { UpdateAddressDto } from './dto/update-address.dto';

@Injectable()
export class ProfileService {
  constructor(
    @InjectRepository(Profile)
    private profileRepository: Repository<Profile>,
    @InjectRepository(Address)
    private addressRepository: Repository<Address>,
  ) {}

  // Profile Management
  async createProfile(createProfileDto: CreateProfileDto): Promise<Profile> {
    // Check if profile already exists for this user
    const existingProfile = await this.profileRepository.findOne({
      where: { userId: createProfileDto.userId, deletedAt: IsNull() }
    });

    if (existingProfile) {
      throw new ConflictException('Profile already exists for this user');
    }

    const profile = this.profileRepository.create(createProfileDto);
    return this.profileRepository.save(profile);
  }

  async getProfileByUserId(userId: string): Promise<Profile> {
    const profile = await this.profileRepository.findOne({
      where: { userId, deletedAt: IsNull() }
    });
    if (!profile) {
      throw new NotFoundException('Profile not found');
    }
    return profile;
  }

  async updateProfile(userId: string, updateProfileDto: UpdateProfileDto): Promise<Profile> {
    const profile = await this.getProfileByUserId(userId);

    Object.assign(profile, updateProfileDto);
    return this.profileRepository.save(profile);
  }

  async deleteProfile(userId: string): Promise<void> {
    const profile = await this.getProfileByUserId(userId);
    profile.deletedAt = new Date();
    await this.profileRepository.save(profile);
  }

  async getProfileWithAddresses(userId: string): Promise<{
    profile: Profile;
    addresses: Address[];
  }> {
    const profile = await this.getProfileByUserId(userId);
    const addresses = await this.addressRepository.find({
      where: { profileId: profile.id, deletedAt: IsNull() },
      order: { isDefault: 'DESC', createdAt: 'ASC' }
    });

    return { profile, addresses };
  }

  // Address Management
  async createAddress(createAddressDto: CreateAddressDto): Promise<Address> {
    // Verify profile exists
    const profile = await this.profileRepository.findOne({
      where: { id: createAddressDto.profileId, deletedAt: IsNull() }
    });

    if (!profile) {
      throw new NotFoundException('Profile not found');
    }

    // If this is the first address or marked as default, set it as default
    if (createAddressDto.isDefault || createAddressDto.isDefault === undefined) {
      await this.resetDefaultAddress(createAddressDto.profileId);
    }

    const address = this.addressRepository.create(createAddressDto);
    return this.addressRepository.save(address);
  }

  async getAddressById(addressId: string): Promise<Address> {
    const address = await this.addressRepository.findOne({
      where: { id: addressId, deletedAt: IsNull() }
    });

    if (!address) {
      throw new NotFoundException('Address not found');
    }

    return address;
  }

  async getAddressesByProfileId(profileId: string): Promise<Address[]> {
    return this.addressRepository.find({
      where: { profileId, deletedAt: IsNull() },
      order: { isDefault: 'DESC', createdAt: 'ASC' }
    });
  }

  async updateAddress(addressId: string, updateAddressDto: UpdateAddressDto): Promise<Address> {
    const address = await this.getAddressById(addressId);

    // If setting as default, reset other addresses
    if (updateAddressDto.isDefault) {
      await this.resetDefaultAddress(address.profileId);
    }

    Object.assign(address, updateAddressDto);
    return this.addressRepository.save(address);
  }

  async deleteAddress(addressId: string): Promise<void> {
    const address = await this.getAddressById(addressId);
    address.deletedAt = new Date();
    await this.addressRepository.save(address);
  }

  async setDefaultAddress(addressId: string): Promise<Address> {
    const address = await this.getAddressById(addressId);
    
    // Reset all other addresses for this profile
    await this.resetDefaultAddress(address.profileId);
    
    // Set this address as default
    address.isDefault = true;
    return this.addressRepository.save(address);
  }

  async getDefaultAddress(profileId: string): Promise<Address | null> {
    return this.addressRepository.findOne({
      where: { profileId, isDefault: true, deletedAt: IsNull() }
    });
  }

  // Helper Methods
  private async resetDefaultAddress(profileId: string): Promise<void> {
    await this.addressRepository.update(
      { profileId, deletedAt: IsNull() },
      { isDefault: false }
    );
  }

  // Bulk Operations
  async getProfilesByUserIds(userIds: string[]): Promise<Profile[]> {
    return this.profileRepository
      .createQueryBuilder('profile')
      .where('profile.userId IN (:...userIds)', { userIds })
      .andWhere('profile.deletedAt IS NULL')
      .getMany();
  }

  async searchProfiles(query: string): Promise<Profile[]> {
    return this.profileRepository
      .createQueryBuilder('profile')
      .where('profile.deletedAt IS NULL')
      .andWhere(
        '((profile.firstName LIKE :query OR profile.lastName LIKE :query) OR profile.email LIKE :query OR profile.phone LIKE :query)',
        { query: `%${query}%` }
      )
      .getMany();
  }

  // Statistics
  async getProfileStats(): Promise<{
    totalProfiles: number;
    profilesWithAddresses: number;
    profilesWithCompleteInfo: number;
  }> {
    const totalProfiles = await this.profileRepository.count({
      where: { deletedAt: IsNull() }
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

  // Validation Methods
  async validateProfileExists(userId: string): Promise<boolean> {
    const profile = await this.profileRepository.findOne({
      where: { userId, deletedAt: IsNull() }
    });
    return !!profile;
  }

  async validateAddressBelongsToUser(addressId: string, userId: string): Promise<boolean> {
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
}
