'use client';

import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { AxiosError } from 'axios';

interface User {
  id: string;
  email: string;
  roles: string[];
  deletedAt: string;
}

export default function DeletedUsersTab() {
  const [deletedUsers, setDeletedUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchDeletedUsers();
  }, []);

  const fetchDeletedUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get('/auth/users/deleted');
      setDeletedUsers(response.data);
    } catch {
      setError('Failed to fetch deleted users.');
    } finally {
      setLoading(false);
    }
  };

  const handleRestoreUser = async (userId: string) => {
    if (window.confirm('Are you sure you want to restore this user?')) {
      try {
        await api.post(`/auth/users/${userId}/restore`);
        await fetchDeletedUsers(); // Refresh the list
      } catch (err) {
        if (err instanceof AxiosError) {
          setError(err.response?.data?.message || 'Failed to restore user.');
        } else {
          setError('An unexpected error occurred while restoring the user.');
        }
      }
    }
  };
  
  if (loading) return <div className="p-4 text-center">Loading deleted users...</div>;
  if (error) return <div className="p-4 text-center text-red-600">Error: {error}</div>;

  return (
    <div className="bg-white shadow rounded-lg overflow-hidden">
      <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
        <h2 className="text-lg font-medium text-gray-900">Soft-Deleted Users</h2>
        <button onClick={fetchDeletedUsers} disabled={loading} className="text-sm text-indigo-600 hover:text-indigo-800 disabled:opacity-50">
          Refresh
        </button>
      </div>
      
      {deletedUsers.length === 0 ? (
        <p className="p-6 text-center text-gray-500">No deleted users found.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User Email</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Roles at Deletion</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date Deleted</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {deletedUsers.map((user) => (
                <tr key={user.id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{user.email}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{user.roles.join(', ')}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(user.deletedAt).toLocaleString()}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button onClick={() => handleRestoreUser(user.id)} className="text-green-600 hover:text-green-900">
                      Restore User
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}