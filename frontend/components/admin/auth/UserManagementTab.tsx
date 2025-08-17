'use client';

import { useState, useEffect, Fragment } from 'react';
import { api } from '@/lib/api';
import { Dialog, Transition } from '@headlessui/react';
import { AxiosError } from 'axios';

// Interfaces can be shared or moved to a types file later
interface User {
  id: string;
  email: string;
  roles: string[];
  createdAt: string;
  updatedAt: string;
}

interface Role {
  id: string;
  name: string;
  description: string;
}

export default function UserManagementTab() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [allRoles, setAllRoles] = useState<Role[]>([]);
  const [selectedRoleId, setSelectedRoleId] = useState('');
  const [modalError, setModalError] = useState('');

  const [searchEmail, setSearchEmail] = useState('');
  const [searchError, setSearchError] = useState('');

  useEffect(() => {
    fetchUsers();
    fetchAllRoles();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get('/auth/users/special');
      setUsers(response.data);
    } catch (err: unknown) {
      if (
        typeof err === 'object' &&
        err !== null &&
        'response' in err &&
        err.response &&
        typeof err.response === 'object' &&
        'data' in err.response &&
        err.response.data &&
        typeof err.response.data === 'object' &&
        'message' in err.response.data
      ) {
        setError((err.response as { data: { message?: string } }).data.message || 'Failed to fetch users');
      } else {
        setError('Failed to fetch users');
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchAllRoles = async () => {
    try {
      const response = await api.get('/auth/roles');
      setAllRoles(response.data);
    } catch (err) {
      console.error('Failed to fetch roles', err);
    }
  };

  const openRoleModal = (user: User) => {
    setSelectedUser(user);
    setSelectedRoleId('');
    setModalError('');
    setIsModalOpen(true);
  };

  const handleAssignRole = async () => {
    if (!selectedUser || !selectedRoleId) {
      setModalError('Please select a role to assign.');
      return;
    }
    try {
      await api.post('/auth/assign-role', {
        userId: selectedUser.id,
        roleId: selectedRoleId,
      });
      await fetchUsers();
      setIsModalOpen(false);
    } catch (err) {
      if (err instanceof AxiosError) {
        setModalError(err.response?.data?.message || 'Failed to assign role');
      } else {
        setModalError('An unexpected error occurred.');
      }
    }
  };
  
  const handleUnassignRole = async (roleId: string) => {
    if (!selectedUser) return;
    try {
      await api.delete('/auth/assign-role', {
        data: { userId: selectedUser.id, roleId },
      });
      await fetchUsers(); // Refresh user list
      // Also close and re-open modal to refresh its state
      const userToUpdate = users.find(u => u.id === selectedUser.id);
      if(userToUpdate) {
        // Manually update the user's roles in the state to reflect immediate change
        const updatedUser = { ...userToUpdate, roles: userToUpdate.roles.filter(rName => {
            const roleObject = allRoles.find(r => r.id === roleId);
            return rName !== roleObject?.name;
        })};
        setSelectedUser(updatedUser);
        setUsers(users.map(u => u.id === updatedUser.id ? updatedUser : u));
      } else {
         setIsModalOpen(false);
      }
    } catch (err) {
       if (err instanceof AxiosError) {
        setModalError(err.response?.data?.message || 'Failed to unassign role');
      } else {
        setModalError('An unexpected error occurred.');
      }
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (window.confirm('Are you sure you want to delete this user? This is a soft delete.')) {
      try {
        await api.delete(`/auth/users/${userId}`);
        await fetchUsers(); // Refresh the list
      } catch (err) {
        if (err instanceof AxiosError) {
          setError(err.response?.data?.message || 'Failed to delete user');
        } else {
          setError('An unexpected error occurred while deleting the user.');
        }
      }
    }
  };

  const handleSearchUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setSearchError('');
    if (!searchEmail) {
      setSearchError('Please enter an email address to search.');
      return;
    }
    try {
      const response = await api.get('/auth/user-by-email', { params: { email: searchEmail } });
      const foundUser = response.data;
      if (foundUser) {
        openRoleModal(foundUser); // Reuse the existing modal
        setSearchEmail(''); // Clear search bar on success
      } else {
        setSearchError('No user found with that email.');
      }
    } catch (err) {
      if (err instanceof AxiosError) {
        setSearchError(err.response?.data?.message || 'Failed to find user.');
      } else {
        setSearchError('An unexpected error occurred.');
      }
    }
  };

  if (loading) return <div className="p-4 text-center">Loading users...</div>;
  if (error) return <div className="p-4 text-center text-red-600">Error: {error}</div>;

  return (
    <div>
      {/* Search by Email Form */}
      <div className="mb-6 bg-white shadow rounded-lg p-4">
        <form onSubmit={handleSearchUser} className="flex flex-col sm:flex-row gap-4">
          <div className="flex-grow">
            <label htmlFor="search-email" className="sr-only">Search by email</label>
            <input
              id="search-email"
              type="email"
              value={searchEmail}
              onChange={(e) => setSearchEmail(e.target.value)}
              placeholder="Find user by email to assign a role..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-gray-900 dark:text-white bg-white dark:bg-gray-800"
              disabled={isModalOpen}
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
            disabled={isModalOpen}
          >
            Find User
          </button>
        </form>
        {searchError && <p className="text-sm text-red-600 mt-2">{searchError}</p>}
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-medium text-gray-900">Active Special-Role Users</h2>
            <button
              onClick={fetchUsers}
              disabled={loading}
              className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
            >
              <svg className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Refresh
            </button>
          </div>
        </div>

        {users.length === 0 ? (
          <div className="px-6 py-12 text-center">
             <h3 className="mt-2 text-sm font-medium text-gray-900">No Active Users Found</h3>
             <p className="mt-1 text-sm text-gray-500">No users with special roles are currently active.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Roles</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{u.email}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex flex-wrap gap-1">
                        {u.roles.map((role) => (
                          <span
                            key={role}
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              role === 'admin' ? 'bg-red-100 text-red-800' :
                              role === 'moderator' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-gray-100 text-gray-800'
                            }`}
                          >
                            {role}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(u.createdAt).toLocaleDateString()}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button onClick={() => openRoleModal(u)} className="text-indigo-600 hover:text-indigo-900 mr-3">Manage Roles</button>
                      <button onClick={() => handleDeleteUser(u.id)} className="text-red-600 hover:text-red-900">Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Role Assignment Modal */}
      <Transition appear show={isModalOpen} as={Fragment}>
        <Dialog as="div" className="relative z-10" onClose={() => setIsModalOpen(false)}>
          <Transition.Child as={Fragment} enter="ease-out duration-300" enterFrom="opacity-0" enterTo="opacity-100" leave="ease-in duration-200" leaveFrom="opacity-100" leaveTo="opacity-0">
            <div className="fixed inset-0 bg-black bg-opacity-25" />
          </Transition.Child>

          <div className="fixed inset-0 overflow-y-auto">
            <div className="flex min-h-full items-center justify-center p-4 text-center">
              <Transition.Child as={Fragment} enter="ease-out duration-300" enterFrom="opacity-0 scale-95" enterTo="opacity-100 scale-100" leave="ease-in duration-200" leaveFrom="opacity-100 scale-100" leaveTo="opacity-0 scale-95">
                <Dialog.Panel className="w-full max-w-md transform overflow-hidden rounded-2xl bg-white p-6 text-left align-middle shadow-xl transition-all">
                  <Dialog.Title as="h3" className="text-lg font-medium leading-6 text-gray-900">
                    Manage Roles for {selectedUser?.email}
                  </Dialog.Title>
                  <div className="mt-4 space-y-6">

                    {/* Current Roles */}
                    <div>
                      <h4 className="text-sm font-medium text-gray-800">Current Roles</h4>
                      {selectedUser?.roles && selectedUser.roles.length > 0 ? (
                        <div className="mt-2 space-y-2">
                          {selectedUser.roles.map(roleName => {
                            const role = allRoles.find(r => r.name === roleName);
                            if (!role) return null;
                            return (
                              <div key={role.id} className="flex items-center justify-between bg-gray-100 p-2 rounded-md">
                                <span className="text-sm text-gray-800">{role.name}</span>
                                <button
                                  onClick={() => handleUnassignRole(role.id)}
                                  className="text-xs text-red-600 hover:text-red-900 font-semibold disabled:text-gray-400"
                                  disabled={role.name === 'user' || (role.name === 'admin' && selectedUser.roles.length === 1)}
                                >
                                  Remove
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <p className="text-sm text-gray-500 mt-2">No roles assigned.</p>
                      )}
                    </div>

                    {/* Assign New Role */}
                    <div>
                      <h4 className="text-sm font-medium text-gray-800">Assign New Role</h4>
                      <select
                        value={selectedRoleId}
                        onChange={(e) => setSelectedRoleId(e.target.value)}
                        className="mt-2 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                      >
                        <option value="" disabled>Select a role...</option>
                        {allRoles
                          .filter(role => !selectedUser?.roles.includes(role.name))
                          .map(role => (
                            <option key={role.id} value={role.id}>
                              {role.name}
                            </option>
                        ))}
                      </select>
                      <button 
                        type="button" 
                        onClick={handleAssignRole}
                        className="mt-2 w-full inline-flex justify-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none"
                      >
                        Assign Selected Role
                      </button>
                    </div>

                    {modalError && (
                       <p className="text-sm text-red-600 mt-2">{modalError}</p>
                    )}
                  </div>

                  <div className="mt-6 flex justify-end space-x-2">
                    <button type="button" className="inline-flex justify-center rounded-md border border-transparent bg-gray-100 px-4 py-2 text-sm font-medium text-gray-900 hover:bg-gray-200 focus:outline-none" onClick={() => setIsModalOpen(false)}>
                      Close
                    </button>
                  </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition>
    </div>
  );
}