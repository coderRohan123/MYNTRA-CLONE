'use client';
import React from 'react';

type Role = 'user' | 'admin';

export default function RoleToggle({
  role,
  setRole,
}: {
  role: Role;
  setRole: (role: Role) => void;
}) {
  return (
    <div className="flex gap-4 mb-4">
      <button
        className={`px-4 py-2 rounded ${role === 'user' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
        onClick={() => setRole('user')}
        type="button"
      >
        User
      </button>
      <button
        className={`px-4 py-2 rounded ${role === 'admin' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
        onClick={() => setRole('admin')}
        type="button"
      >
        Admin
      </button>
    </div>
  );
}