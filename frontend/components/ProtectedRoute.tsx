'use client';

import { useAuth } from '../context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, ReactNode } from 'react';

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles?: string[]; // Optional: specify roles that are allowed
}

export default function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // Wait until the loading is finished
    if (isLoading) {
      return;
    }

    // If no user, redirect to login
    if (!user) {
      router.push('/login');
      return;
    }

    // If roles are specified, check if the user has at least one of the allowed roles
    if (allowedRoles && !allowedRoles.some(role => user.roles.includes(role))) {
      // Optional: redirect to an "unauthorized" page or back to login
      router.push('/login'); 
    }
  }, [user, isLoading, router, allowedRoles]);

  // While loading, you can show a spinner or a blank screen
  if (isLoading || !user) {
    return <div>Loading...</div>; // Or a proper spinner component
  }

  // If the user has the correct role, render the children (the actual page)
  return <>{children}</>;
}