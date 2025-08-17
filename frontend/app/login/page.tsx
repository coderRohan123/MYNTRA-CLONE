'use client';
import React, { useState } from 'react';
import LoginForm from '../../components/LoginForm';
import RegisterForm from '../../components/RegisterForm';

export default function LoginPage() {
  const [tab, setTab] = useState<'login' | 'register'>('login');

  return (
    <div className="max-w-md mx-auto mt-20 p-8 border rounded shadow">
      <div className="flex mb-6">
        <button
          className={`flex-1 py-2 ${tab === 'login' ? 'border-b-2 border-blue-600 font-bold' : 'text-gray-500'}`}
          onClick={() => setTab('login')}
        >
          Login
        </button>
        <button
          className={`flex-1 py-2 ${tab === 'register' ? 'border-b-2 border-green-600 font-bold' : 'text-gray-500'}`}
          onClick={() => setTab('register')}
        >
          Register
        </button>
      </div>
      {tab === 'login' ? (
        <LoginForm />
      ) : (
        <RegisterForm onSuccess={() => setTab('login')} />
      )}
    </div>
  );
}