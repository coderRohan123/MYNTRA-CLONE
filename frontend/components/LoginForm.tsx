'use client';
import React, { useState } from 'react';
//import { useRouter } from 'next/navigation';
import { AxiosError } from 'axios';

import { useAuth } from '../context/AuthContext'; // Import useAuth
import { login as apiLogin } from '../lib/api';   // Import the API function
import RoleToggle from './RoleToggle';

// Remove the DecodedToken interface, it's now handled in the context

export default function LoginForm() {
  const [role, setRole] = useState<'user' | 'admin'>('user'); // For the UI toggle
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  
  const { login } = useAuth(); // Use the login function from our context
  //const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      // Still call the API directly from here
      const res = await apiLogin({ email, password }); 
      
      // THIS IS THE FIX: Save the token to localStorage
      localStorage.setItem('accessToken', res.data.accessToken);

      // But now, pass the token to the context's login function
      // The context will handle decoding, setting state, and redirecting
      login(res.data.accessToken);

    } catch (err) { 
      if (err instanceof AxiosError) {
        setError(err.response?.data?.message || 'Login failed');
      } else {
        setError('An unexpected error occurred.');
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <RoleToggle role={role} setRole={setRole} />
      <input
        type="email"
        placeholder="Email"
        className="w-full p-2 border rounded"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />
      <input
        type="password"
        placeholder="Password"
        className="w-full p-2 border rounded"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
      />
      {error && <div className="text-red-600">{error}</div>}
      <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded">
        Login
      </button>
    </form>
  );
}