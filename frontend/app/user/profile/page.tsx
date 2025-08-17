'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { getProfile, updateProfile, getAddresses, createAddress, updateAddress, deleteAddress, setDefaultAddress, createProfile, changePassword } from '../../../lib/api';
import type { JSX } from 'react';
import { useRouter } from 'next/navigation';
import UserOrdersTab from '../../../components/user/UserOrdersTab';

interface Profile {
  id: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: string;
}

interface Address {
  id: string;
  street: string;
  city: string;
  state: string;
  country: string;
  zip: string;
  isDefault?: boolean;
}

const countryStateCity: Record<string, Record<string, string[]>> = {
  India: {
    Karnataka: ['Bengaluru', 'Mysuru', 'Mangalore'],
    Maharashtra: ['Mumbai', 'Pune', 'Nagpur'],
    TamilNadu: ['Chennai', 'Coimbatore', 'Madurai'],
  },
  USA: {
    California: ['Los Angeles', 'San Francisco', 'San Diego'],
    Texas: ['Houston', 'Dallas', 'Austin'],
    NewYork: ['New York City', 'Buffalo', 'Rochester'],
  },
};

export default function ProfilePage() {
  const [activeTab, setActiveTab] = useState('profile');
  const [profile, setProfile] = useState<Profile | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);
  const [showCreateProfileForm, setShowCreateProfileForm] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);
  
  const [profileForm, setProfileForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    gender: ''
  });

  const [addressForm, setAddressForm] = useState({
    street: '',
    country: '',
    state: '',
    city: '',
    zip: '',
    isDefault: false,
  });

  const [createProfileForm, setCreateProfileForm] = useState({
    fullName: '',
    email: '',
    phone: ''
  });

  const [changePasswordForm, setChangePasswordForm] = useState({
    oldPassword: '',
    newPassword: '',
    confirmNewPassword: '',
  });

  const [changePasswordLoading, setChangePasswordLoading] = useState(false);

  const router = useRouter();

  useEffect(() => {
    fetchProfileData();
  }, []);

  useEffect(() => {
    if (profile) {
      setProfileForm({
        firstName: profile.firstName || '',
        lastName: profile.lastName || '',
        email: profile.email || '',
        phone: profile.phone || '',
        dateOfBirth: profile.dateOfBirth || '',
        gender: profile.gender || ''
      });
    }
  }, [profile]);

  const fetchProfileData = async () => {
    try {
      setLoading(true);
      let profileRes;
      try {
        profileRes = await getProfile();
        setProfile(profileRes.data);
        setProfileForm({
          firstName: profileRes.data.firstName || '',
          lastName: profileRes.data.lastName || '',
          email: profileRes.data.email || '',
          phone: profileRes.data.phone || '',
          dateOfBirth: profileRes.data.dateOfBirth || '',
          gender: profileRes.data.gender || ''
        });
        setError('');
      } catch (err: any) {
        if (err.response?.status === 404) {
          setProfile(null);
          setProfileForm({
            firstName: '',
            lastName: '',
            email: '',
            phone: '',
            dateOfBirth: '',
            gender: ''
          });
          setError('');
          setAddresses([]);
          return;
        } else if (err.response?.status === 401 || err.response?.status === 403) {
          router.push('/login');
          return;
        } else {
          setError('Failed to load profile information');
          setProfile(null);
          setAddresses([]);
          return;
        }
      }
      const addressRes = await getAddresses();
      setAddresses(addressRes.data || []);
    } finally {
      setLoading(false);
    }
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      // Only include fields that have changed and are non-empty
      const payload: any = {};
      if (profileForm.firstName && profileForm.firstName !== profile?.firstName) payload.firstName = profileForm.firstName;
      if (profileForm.lastName && profileForm.lastName !== profile?.lastName) payload.lastName = profileForm.lastName;
      if (profileForm.phone && profileForm.phone !== profile?.phone) payload.phone = profileForm.phone;
      if (profileForm.dateOfBirth && profileForm.dateOfBirth !== profile?.dateOfBirth) payload.dateOfBirth = profileForm.dateOfBirth;
      if (profileForm.gender && profileForm.gender !== profile?.gender) payload.gender = profileForm.gender;
      if (Object.keys(payload).length === 0) {
        alert('No changes to update.');
        setSaving(false);
        return;
      }
      const response = await updateProfile(payload);
      setProfile(response.data);
      alert('Profile updated successfully!');
    } catch (err) {
      console.error('Failed to update profile:', err);
      alert('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleAddressSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      const payload = {
        profileId: profile?.id,
        street: addressForm.street,
        city: addressForm.city,
        state: addressForm.state,
        country: addressForm.country,
        zip: addressForm.zip,
        isDefault: !!addressForm.isDefault,
      };
    
      if (editingAddress) {
        const response = await updateAddress(editingAddress.id, payload);
        setAddresses(addresses.map(addr =>
          addr.id === editingAddress.id ? response.data : addr
        ));
        setEditingAddress(null);
      } else {
        const response = await createAddress(payload);
        setAddresses([...addresses, response.data]);
      }
      setShowAddressForm(false);
      setAddressForm({
        street: '',
        country: '',
        state: '',
        city: '',
        zip: '',
        isDefault: false,
      });
      alert(editingAddress ? 'Address updated successfully!' : 'Address added successfully!');
    } catch (err) {
      console.error('Failed to save address:', err);
      alert('Failed to save address');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAddress = async (addressId: string) => {
    if (!confirm('Are you sure you want to delete this address?')) return;
    
    try {
      await deleteAddress(addressId);
      setAddresses(addresses.filter(addr => addr.id !== addressId));
      alert('Address deleted successfully!');
    } catch (err) {
      console.error('Failed to delete address:', err);
      alert('Failed to delete address');
    }
  };

  const handleSetDefaultAddress = async (addressId: string) => {
    try {
      await setDefaultAddress(addressId);
      setAddresses(addresses.map(addr => ({
        ...addr,
        isDefault: addr.id === addressId
      })));
      alert('Default address updated!');
    } catch (err) {
      console.error('Failed to set default address:', err);
      alert('Failed to set default address');
    }
  };

  const startEditAddress = (address: Address) => {
    setEditingAddress(address);
    setAddressForm({
      street: address.street,
      country: '',
      state: address.state,
      city: address.city,
      zip: address.zip,
      isDefault: address.isDefault || false,
    });
    setShowAddressForm(true);
  };

  const cancelAddressForm = () => {
    setShowAddressForm(false);
    setEditingAddress(null);
    setAddressForm({
      street: '',
      country: '',
      state: '',
      city: '',
      zip: '',
      isDefault: false,
    });
  };

  const handleCreateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      await createProfile(createProfileForm);
      setShowCreateProfileForm(false);
      fetchProfileData();
      alert('Profile created successfully!');
    } catch (err: any) {
      alert('Failed to create profile');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (changePasswordForm.newPassword !== changePasswordForm.confirmNewPassword) {
      alert('New passwords do not match');
      return;
    }
    setChangePasswordLoading(true);
    try {
      await changePassword({
        oldPassword: changePasswordForm.oldPassword,
        newPassword: changePasswordForm.newPassword,
      });
      alert('Password changed successfully!');
      setShowChangePassword(false);
      setChangePasswordForm({ oldPassword: '', newPassword: '', confirmNewPassword: '' });
    } catch (err: any) {
      alert(err?.response?.data?.message || err.message || 'Failed to change password');
    } finally {
      setChangePasswordLoading(false);
    }
  };

  const tabs = [
    { id: 'profile', name: 'Personal Information', icon: '👤' },
    { id: 'addresses', name: 'Addresses', icon: '📍' },
    { id: 'security', name: 'Security', icon: '🔒' },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded mb-6 w-48"></div>
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6">
              <div className="space-y-4">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="h-12 bg-gray-200 dark:bg-gray-700 rounded"></div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            My Account
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Manage your personal information and preferences
          </p>
        </div>

        {error && (
          <div className="bg-red-100 dark:bg-red-900 border border-red-400 text-red-700 dark:text-red-300 px-4 py-3 rounded mb-6">
            {error}
            <button
              onClick={fetchProfileData}
              className="ml-4 text-red-800 dark:text-red-200 hover:text-red-900 dark:hover:text-red-100 font-medium"
            >
              Try Again
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar Navigation */}
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-4">
              <nav className="space-y-2">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center px-3 py-2 text-left rounded-md transition-colors ${
                      activeTab === tab.id
                        ? 'bg-pink-100 dark:bg-pink-900 text-pink-700 dark:text-pink-300'
                        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                    }`}
                  >
                    <span className="mr-3 text-lg">{tab.icon}</span>
                    {tab.name}
                  </button>
                ))}
              </nav>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {/* Personal Information Tab */}
            {activeTab === 'profile' && (
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
                  Personal Information
                </h2>
                
                <form onSubmit={handleProfileSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        First Name
                      </label>
                      <input
                        type="text"
                        value={profileForm.firstName}
                        onChange={e => setProfileForm({ ...profileForm, firstName: e.target.value })}
                        className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                        placeholder="Enter your first name"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Last Name
                      </label>
                      <input
                        type="text"
                        value={profileForm.lastName}
                        onChange={e => setProfileForm({ ...profileForm, lastName: e.target.value })}
                        className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                        placeholder="Enter your last name"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={profileForm.email}
                      onChange={e => setProfileForm({ ...profileForm, email: e.target.value })}
                      className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                      placeholder="Enter your email address"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={profileForm.phone}
                      onChange={e => setProfileForm({ ...profileForm, phone: e.target.value })}
                      className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                      placeholder="Enter your phone number"
                    />
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Date of Birth
                      </label>
                      <input
                        type="date"
                        value={profileForm.dateOfBirth}
                        onChange={e => setProfileForm({ ...profileForm, dateOfBirth: e.target.value })}
                        className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Gender
                      </label>
                      <select
                        value={profileForm.gender}
                        onChange={e => setProfileForm({ ...profileForm, gender: e.target.value })}
                        className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                      >
                        <option value="">Select Gender</option>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="other">Other</option>
                        <option value="prefer-not-to-say">Prefer not to say</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={saving}
                      className="bg-pink-600 text-white px-6 py-2 rounded-md hover:bg-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Addresses Tab */}
            {activeTab === 'addresses' && (
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                    Delivery Addresses
                  </h2>
                  <button
                    onClick={() => setShowAddressForm(true)}
                    className="bg-pink-600 text-white px-4 py-2 rounded-md hover:bg-pink-700 transition-colors"
                  >
                    Add New Address
                  </button>
                </div>

                {showAddressForm && (
                  <div className="mb-6 p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
                      {editingAddress ? 'Edit Address' : 'Add New Address'}
                    </h3>
                    
                    <form onSubmit={handleAddressSubmit} className="space-y-4">
                      <input
                        type="text"
                        placeholder="Street Address"
                        value={addressForm.street}
                        onChange={e => setAddressForm({ ...addressForm, street: e.target.value })}
                        className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        required
                      />
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <select
                          value={addressForm.country}
                          onChange={e => setAddressForm({ ...addressForm, country: e.target.value, state: '', city: '' })}
                          className="border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                          required
                        >
                          <option value="">Select Country</option>
                          {Object.keys(countryStateCity).map(country => (
                            <option key={country} value={country}>{country}</option>
                          ))}
                        </select>
                        <select
                          value={addressForm.state}
                          onChange={e => setAddressForm({ ...addressForm, state: e.target.value, city: '' })}
                          className="border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                          required
                          disabled={!addressForm.country}
                        >
                          <option value="">Select State</option>
                          {addressForm.country && Object.keys(countryStateCity[addressForm.country]).map((state: string) => (
                            <option key={state} value={state}>{state}</option>
                          ))}
                        </select>
                        <select
                          value={addressForm.city}
                          onChange={e => setAddressForm({ ...addressForm, city: e.target.value })}
                          className="border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                          required
                          disabled={!addressForm.state}
                        >
                          <option value="">Select City</option>
                          {addressForm.country && addressForm.state && countryStateCity[addressForm.country][addressForm.state].map((city: string) => (
                            <option key={city} value={city}>{city}</option>
                          ))}
                        </select>
                      </div>
                      <input
                        type="text"
                        placeholder="Postal Code"
                        value={addressForm.zip}
                        onChange={e => setAddressForm({ ...addressForm, zip: e.target.value })}
                        className="w-full border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        required
                      />
                      <div className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          id="isDefault"
                          checked={Boolean(addressForm.isDefault)}
                          onChange={e => setAddressForm({ ...addressForm, isDefault: e.target.checked })}
                          disabled={addresses.some(addr => addr.isDefault) && !(editingAddress && editingAddress.isDefault === true)}
                        />
                        <label htmlFor="isDefault" className="text-gray-700 dark:text-gray-300">
                          Set as default address
                        </label>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="submit"
                          disabled={saving}
                          className="bg-pink-600 text-white px-4 py-2 rounded-md hover:bg-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                          {saving ? 'Saving...' : editingAddress ? 'Update Address' : 'Save Address'}
                        </button>
                        <button
                          type="button"
                          onClick={cancelAddressForm}
                          className="border border-gray-300 dark:border-gray-600 px-4 py-2 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  </div>
                )}

                {addresses.length === 0 ? (
                  <div className="text-center py-8">
                    <div className="text-4xl mb-4">📍</div>
                    <p className="text-gray-600 dark:text-gray-300">No addresses saved yet</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {addresses.map((addr: Address) => (
                      <div
                        key={addr.id}
                        className="border border-gray-200 dark:border-gray-700 rounded-lg p-4"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              {addr.isDefault && (
                                <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                                  Default
                                </span>
                              )}
                            </div>
                            <p className="text-gray-600 dark:text-gray-300">
                              {addr.street}
                            </p>
                            <p className="text-gray-600 dark:text-gray-300">
                              {addr.city}, {addr.state}, {addr.country} {addr.zip}
                            </p>
                            <p className="text-gray-600 dark:text-gray-300">
                              Phone: {profile?.phone || ''}
                            </p>
                          </div>
                          <div className="flex flex-col gap-2">
                            <button
                              onClick={() => startEditAddress(addr)}
                              className="text-pink-600 hover:text-pink-700 text-sm font-medium"
                            >
                              Edit
                            </button>
                            {!addr.isDefault && (
                              <button
                                onClick={() => handleSetDefaultAddress(addr.id)}
                                className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                              >
                                Set Default
                              </button>
                            )}
                            <button
                              onClick={() => handleDeleteAddress(addr.id)}
                              className="text-red-600 hover:text-red-700 text-sm font-medium"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Security Tab */}
            {activeTab === 'security' && (
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
                  Security Settings
                </h2>
                
                <div className="space-y-6">
                  <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                    <h3 className="font-medium text-gray-900 dark:text-white mb-2">
                      Change Password
                    </h3>
                    <p className="text-gray-600 dark:text-gray-300 mb-4">
                      Update your password to keep your account secure
                    </p>
                    <button
                      className="bg-pink-600 text-white px-4 py-2 rounded-md hover:bg-pink-700 transition-colors"
                      onClick={() => setShowChangePassword(true)}
                    >
                      Change Password
                    </button>
                    {showChangePassword && (
                      <form onSubmit={handleChangePassword} className="mt-4 space-y-3">
                        <input
                          type="password"
                          placeholder="Old Password"
                          value={changePasswordForm.oldPassword}
                          onChange={e => setChangePasswordForm({ ...changePasswordForm, oldPassword: e.target.value })}
                          className="w-full border rounded px-3 py-2"
                          required
                        />
                        <input
                          type="password"
                          placeholder="New Password"
                          value={changePasswordForm.newPassword}
                          onChange={e => setChangePasswordForm({ ...changePasswordForm, newPassword: e.target.value })}
                          className="w-full border rounded px-3 py-2"
                          required
                        />
                        <input
                          type="password"
                          placeholder="Confirm New Password"
                          value={changePasswordForm.confirmNewPassword}
                          onChange={e => setChangePasswordForm({ ...changePasswordForm, confirmNewPassword: e.target.value })}
                          className="w-full border rounded px-3 py-2"
                          required
                        />
                        <div className="flex gap-2">
                          <button
                            type="submit"
                            className="bg-pink-600 text-white px-4 py-2 rounded-md hover:bg-pink-700 transition-colors"
                            disabled={changePasswordLoading}
                          >
                            {changePasswordLoading ? 'Changing...' : 'Submit'}
                          </button>
                          <button
                            type="button"
                            className="border px-4 py-2 rounded-md"
                            onClick={() => setShowChangePassword(false)}
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    )}
                  </div>
                  
                  <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                    <h3 className="font-medium text-gray-900 dark:text-white mb-2">
                      Two-Factor Authentication
                    </h3>
                    <p className="text-gray-600 dark:text-gray-300 mb-4">
                      Add an extra layer of security to your account
                    </p>
                    <button className="border border-gray-300 dark:border-gray-600 px-4 py-2 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                      Enable 2FA
                    </button>
                  </div>
                  
                  <div className="border border-red-200 dark:border-red-800 rounded-lg p-4">
                    <h3 className="font-medium text-red-900 dark:text-red-300 mb-2">
                      Delete Account
                    </h3>
                    <p className="text-red-700 dark:text-red-400 mb-4">
                      Permanently delete your account and all associated data
                    </p>
                    <button className="border border-red-300 text-red-600 px-4 py-2 rounded-md hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
                      Delete Account
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
} 