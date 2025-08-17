'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { getProfile, getUserOrders, getCart, getWishlist, getOrderDetails } from '../../../lib/api';

interface UserProfile {
  id: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
}

interface Order {
  id: string;
  status: string;
  totalAmount: string;
  createdAt: string;
  itemCount?: number;
  productNames?: string[];
}

interface DashboardStats {
  cartCount: number;
  wishlistCount: number;
  orderCount: number;
}

export default function UserDashboard() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [stats, setStats] = useState<DashboardStats>({
    cartCount: 0,
    wishlistCount: 0,
    orderCount: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch all data in parallel
      const [profileRes, ordersRes, cartRes, wishlistRes] = await Promise.all([
        getProfile().catch(() => ({ data: null })),
        getUserOrders({ limit: 5 }).catch(() => ({ data: [] })),
        getCart().catch(() => ({ data: { items: [] } })),
        getWishlist().catch(() => ({ data: { items: [] } }))
      ]);

      setProfile(profileRes.data);
      
      // Handle different response structures for orders
      let orders = [];
      if (ordersRes.data) {
        if (Array.isArray(ordersRes.data)) {
          orders = ordersRes.data;
        } else if (ordersRes.data.orders && Array.isArray(ordersRes.data.orders)) {
          orders = ordersRes.data.orders;
        } else if (ordersRes.data.data && Array.isArray(ordersRes.data.data)) {
          orders = ordersRes.data.data;
        }
      }
      // Fetch product names for each order
      const enrichedOrders = await Promise.all(
        orders.map(async (order: Order) => {
          try {
            const details = await getOrderDetails(order.id);
            const items = details.data?.items || [];
            const productNames = items
              .map((item: any) => item.product?.name)
              .filter((name: string | undefined) => !!name);
            return { ...order, productNames };
          } catch {
            return { ...order, productNames: [] };
          }
        })
      );
      setRecentOrders(enrichedOrders);
      
      setStats({
        cartCount: cartRes.data?.items?.length || 0,
        wishlistCount: wishlistRes.data?.items?.length || 0,
        orderCount: orders.length || 0
      });
      
      setError('');
    } catch (err) {
      console.error('Failed to fetch dashboard data:', err);
      setError('Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending': return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900';
      case 'confirmed': return 'text-blue-600 bg-blue-100 dark:bg-blue-900';
      case 'shipped': return 'text-purple-600 bg-purple-100 dark:bg-purple-900';
      case 'delivered': return 'text-green-600 bg-green-100 dark:bg-green-900';
      case 'cancelled': return 'text-red-600 bg-red-100 dark:bg-red-900';
      default: return 'text-gray-600 bg-gray-100 dark:bg-gray-900';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded mb-6 w-64"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="bg-white dark:bg-gray-800 rounded-lg p-6">
                  <div className="h-12 bg-gray-200 dark:bg-gray-700 rounded mb-4"></div>
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded"></div>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-white dark:bg-gray-800 rounded-lg p-6">
                <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded mb-4"></div>
                <div className="space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="h-16 bg-gray-200 dark:bg-gray-700 rounded"></div>
                  ))}
                </div>
              </div>
              <div className="bg-white dark:bg-gray-800 rounded-lg p-6">
                <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded mb-4"></div>
                <div className="space-y-4">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="h-12 bg-gray-200 dark:bg-gray-700 rounded"></div>
                  ))}
                </div>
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
        {/* Welcome Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Welcome back{profile?.firstName ? `, ${profile.firstName}` : ''}!
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Here's what's happening with your account
          </p>
        </div>

        {error && (
          <div className="bg-red-100 dark:bg-red-900 border border-red-400 text-red-700 dark:text-red-300 px-4 py-3 rounded mb-6">
            {error}
            <button
              onClick={fetchDashboardData}
              className="ml-4 text-red-800 dark:text-red-200 hover:text-red-900 dark:hover:text-red-100 font-medium"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Link href="/user/cart" className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow group">
            <div className="flex items-center">
              <div className="bg-pink-100 dark:bg-pink-900 p-3 rounded-lg">
                <svg className="w-6 h-6 text-pink-600" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M3 1a1 1 0 000 2h1.22l.305 1.222a.997.997 0 00.01.042l1.358 5.43-.893.892C3.74 11.846 4.632 14 6.414 14H15a1 1 0 000-2H6.414l1-1H14a1 1 0 00.894-.553l3-6A1 1 0 0017 3H6.28l-.31-1.243A1 1 0 005 1H3zM16 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM6.5 18a1.5 1.5 0 100-3 1.5 1.5 0 000 3z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-2xl font-bold text-gray-900 dark:text-white group-hover:text-pink-600 transition-colors">
                  {stats.cartCount}
                </p>
                <p className="text-gray-600 dark:text-gray-300">Items in Cart</p>
              </div>
            </div>
          </Link>

          <Link href="/user/wishlist" className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow group">
            <div className="flex items-center">
              <div className="bg-red-100 dark:bg-red-900 p-3 rounded-lg">
                <svg className="w-6 h-6 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-2xl font-bold text-gray-900 dark:text-white group-hover:text-red-600 transition-colors">
                  {stats.wishlistCount}
                </p>
                <p className="text-gray-600 dark:text-gray-300">Wishlist Items</p>
              </div>
            </div>
          </Link>

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
            <div className="flex items-center">
              <div className="bg-green-100 dark:bg-green-900 p-3 rounded-lg">
                <svg className="w-6 h-6 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 2L3 7v11a1 1 0 001 1h3a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1h3a1 1 0 001-1V7l-7-5z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-4">
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {stats.orderCount}
                </p>
                <p className="text-gray-600 dark:text-gray-300">Total Orders</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Orders */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Recent Orders
              </h2>
              <Link href="/user/orders" className="text-pink-600 hover:text-pink-700 font-medium">
                View All
              </Link>
            </div>

            {recentOrders.length === 0 ? (
              <div className="text-center py-8">
                <div className="text-4xl mb-4">📦</div>
                <p className="text-gray-600 dark:text-gray-300">No orders yet</p>
                <Link
                  href="/"
                  className="text-pink-600 hover:text-pink-700 font-medium mt-2 inline-block"
                >
                  Start Shopping
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {recentOrders.map((order: Order) => (
                  <div key={order.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-gray-900 dark:text-white">
                        Order #{order.id.slice(-8)}
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                        {order.status}
                      </span>
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-300 mb-1">
                      {order.productNames && order.productNames.length > 0 ? (
                        order.productNames.length === 1 ? (
                          <span>{order.productNames[0]}</span>
                        ) : order.productNames.length === 2 ? (
                          <span>{order.productNames[0]}, {order.productNames[1]}</span>
                        ) : (
                          <span>{order.productNames[0]}, {order.productNames[1]} &hellip;</span>
                        )
                      ) : (
                        <span>No products</span>
                      )}
                    </div>
                    <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-300">
                      <span>₹{order.totalAmount}</span>
                      <span>{new Date(order.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
              Quick Actions
            </h2>
            
            <div className="space-y-4">
              <Link
                href="/user/profile"
                className="flex items-center p-4 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors group"
              >
                <div className="bg-blue-100 dark:bg-blue-900 p-2 rounded-lg">
                  <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="font-medium text-gray-900 dark:text-white group-hover:text-blue-600 transition-colors">
                    Manage Profile
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    Update your personal information
                  </p>
                </div>
              </Link>

              <Link
                href="/user/orders"
                className="flex items-center p-4 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors group"
              >
                <div className="bg-green-100 dark:bg-green-900 p-2 rounded-lg">
                  <svg className="w-5 h-5 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="font-medium text-gray-900 dark:text-white group-hover:text-green-600 transition-colors">
                    Order History
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    Track and manage your orders
                  </p>
                </div>
              </Link>

              <Link
                href="/user/reviews"
                className="flex items-center p-4 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors group"
              >
                <div className="bg-yellow-100 dark:bg-yellow-900 p-2 rounded-lg">
                  <svg className="w-5 h-5 text-yellow-600" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="font-medium text-gray-900 dark:text-white group-hover:text-yellow-600 transition-colors">
                    My Reviews
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    View and manage your reviews
                  </p>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}