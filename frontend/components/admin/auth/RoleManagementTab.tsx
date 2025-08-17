'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { AxiosError } from 'axios';

interface Role {
  id: string;
  name: string;
  description: string;
  createdAt: string;
}

export default function RoleManagementTab() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [newRoleName, setNewRoleName] = useState('');
  const [newRoleDescription, setNewRoleDescription] = useState('');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    fetchRoles();
  }, []);

  const fetchRoles = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get('/auth/roles');
      setRoles(response.data);
    } catch {
      setError('Failed to fetch roles.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateRole = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!newRoleName.trim()) {
      setFormError('Role name is required.');
      return;
    }

    try {
      await api.post('/auth/role', {
        name: newRoleName,
        description: newRoleDescription,
      });
      setNewRoleName('');
      setNewRoleDescription('');
      await fetchRoles();
    } catch (err) {
      if (err instanceof AxiosError) {
        setFormError(err.response?.data?.message || 'Failed to create role.');
      } else {
        setFormError('An unexpected error occurred.');
      }
    }
  };

  const handleDeleteRole = async (roleId: string) => {
    if (window.confirm('Are you sure you want to permanently delete this role? This cannot be undone.')) {
      try {
        await api.delete(`/auth/roles/${roleId}`);
        await fetchRoles(); // Refresh the list
      } catch (err) {
        if (err instanceof AxiosError) {
          // Display the error from the backend in the main error state
          setError(err.response?.data?.message || 'Failed to delete role.');
        } else {
          setError('An unexpected error occurred while deleting the role.');
        }
      }
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Create Role Form */}
      <div className="lg:col-span-1">
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Create New Role</h2>
          <form onSubmit={handleCreateRole} className="space-y-4">
            <div>
              <label htmlFor="roleName" className="block text-sm font-medium text-gray-700">Role Name</label>
              <input
                type="text"
                id="roleName"
                value={newRoleName}
                onChange={(e) => setNewRoleName(e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-gray-900 dark:text-white bg-white dark:bg-gray-800"
                required
              />
            </div>
            <div>
              <label htmlFor="roleDescription" className="block text-sm font-medium text-gray-700">Description</label>
              <textarea
                id="roleDescription"
                value={newRoleDescription}
                onChange={(e) => setNewRoleDescription(e.target.value)}
                rows={3}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-gray-900 dark:text-white bg-white dark:bg-gray-800"
              />
            </div>
            {formError && <p className="text-sm text-red-600">{formError}</p>}
            <button type="submit" className="w-full inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700">
              Create Role
            </button>
          </form>
        </div>
      </div>

      {/* Roles List */}
      <div className="lg:col-span-2">
        <div className="bg-white shadow rounded-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
             <h2 className="text-lg font-medium text-gray-900">Existing Roles</h2>
             <button onClick={fetchRoles} disabled={loading} className="text-sm text-indigo-600 hover:text-indigo-800 disabled:opacity-50">
               Refresh
             </button>
          </div>

          {loading ? (
            <p className="p-6 text-center">Loading roles...</p>
          ) : error ? (
            <p className="p-6 text-center text-red-600">{error}</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {roles.map((role) => (
                    <tr key={role.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{role.name}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{role.description}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(role.createdAt).toLocaleDateString()}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button
                          onClick={() => handleDeleteRole(role.id)}
                          className="text-red-600 hover:text-red-900 disabled:text-gray-400"
                          disabled={role.name === 'admin' || role.name === 'user'}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}