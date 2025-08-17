import { Controller, ValidationPipe, UsePipes } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { ProfileService } from './profile.service';
import { CreateProfileDto } from './dto/create-profile.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { CreateAddressDto } from './dto/create-address.dto';
import { UpdateAddressDto } from './dto/update-address.dto';

@Controller()
@UsePipes(new ValidationPipe({ transform: true }))
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  // Profile Management Message Handlers
  @MessagePattern({ cmd: 'create-profile' })
  async createProfile(@Payload() createProfileDto: CreateProfileDto) {
    return this.profileService.createProfile(createProfileDto);
  }

  @MessagePattern({ cmd: 'get-profile' })
  async getProfile(@Payload() data: { userId: string }) {
    return this.profileService.getProfileByUserId(data.userId);
  }

  @MessagePattern({ cmd: 'update-profile' })
  async updateProfile(@Payload() data: { userId: string; dto: UpdateProfileDto }) {
    return this.profileService.updateProfile(data.userId, data.dto);
  }

  @MessagePattern({ cmd: 'delete-profile' })
  async deleteProfile(@Payload() data: { userId: string }) {
    await this.profileService.deleteProfile(data.userId);
    return { message: 'Profile deleted successfully' };
  }

  @MessagePattern({ cmd: 'get-profile-with-addresses' })
  async getProfileWithAddresses(@Payload() data: { userId: string }) {
    return this.profileService.getProfileWithAddresses(data.userId);
  }

  // Address Management Message Handlers
  @MessagePattern({ cmd: 'create-address' })
  async createAddress(@Payload() createAddressDto: CreateAddressDto) {
    return this.profileService.createAddress(createAddressDto);
  }

  @MessagePattern({ cmd: 'get-address' })
  async getAddress(@Payload() data: { addressId: string }) {
    return this.profileService.getAddressById(data.addressId);
  }

  @MessagePattern({ cmd: 'get-addresses-by-profile' })
  async getAddressesByProfile(@Payload() data: { profileId: string }) {
    return this.profileService.getAddressesByProfileId(data.profileId);
  }

  @MessagePattern({ cmd: 'update-address' })
  async updateAddress(@Payload() data: { addressId: string; dto: UpdateAddressDto }) {
    return this.profileService.updateAddress(data.addressId, data.dto);
  }

  @MessagePattern({ cmd: 'delete-address' })
  async deleteAddress(@Payload() data: { addressId: string }) {
    await this.profileService.deleteAddress(data.addressId);
    return { message: 'Address deleted successfully' };
  }

  @MessagePattern({ cmd: 'set-default-address' })
  async setDefaultAddress(@Payload() data: { addressId: string }) {
    return this.profileService.setDefaultAddress(data.addressId);
  }

  @MessagePattern({ cmd: 'get-default-address' })
  async getDefaultAddress(@Payload() data: { profileId: string }) {
    return this.profileService.getDefaultAddress(data.profileId);
  }

  // Bulk Operations Message Handlers
  @MessagePattern({ cmd: 'get-profiles-by-user-ids' })
  async getProfilesByUserIds(@Payload() data: { userIds: string[] }) {
    return this.profileService.getProfilesByUserIds(data.userIds);
  }

  @MessagePattern({ cmd: 'search-profiles' })
  async searchProfiles(@Payload() data: { query: string }) {
    return this.profileService.searchProfiles(data.query);
  }

  // Statistics Message Handlers
  @MessagePattern({ cmd: 'get-profile-stats' })
  async getProfileStats() {
    return this.profileService.getProfileStats();
  }

  // Validation Message Handlers
  @MessagePattern({ cmd: 'validate-profile-exists' })
  async validateProfileExists(@Payload() data: { userId: string }) {
    return this.profileService.validateProfileExists(data.userId);
  }

  @MessagePattern({ cmd: 'validate-address-belongs-to-user' })
  async validateAddressBelongsToUser(@Payload() data: { addressId: string; userId: string }) {
    return this.profileService.validateAddressBelongsToUser(data.addressId, data.userId);
  }
}
