'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { getUserOrders, getOrderDetails, cancelOrder } from '../../lib/api';

interface Order {
  id: string;
  status: string;
  totalAmount: string;
  createdAt: string;
  itemCount?: number;
  deliveryDate?: string;
  productNames?: string[];
  finalAmount?: string;
}

export default function UserOrdersTab() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<Order[]>([]);
  const [orderItemCounts, setOrderItemCounts] = useState<{[key: string]: number}>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');

  useEffect(() => {
    fetchOrders();
  }, []);

  useEffect(() => {
    filterAndSortOrders();
  }, [orders, statusFilter, sortBy]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await getUserOrders();
      const ordersData = response.data?.data || [];
      const enrichedOrders = await Promise.all(
        ordersData.map(async (order: Order) => {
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
      setOrders(enrichedOrders);
      if (ordersData.length > 0) {
        fetchOrderItemCounts(ordersData);
      }
      setError('');
    } catch (err) {
      console.error('Failed to fetch orders:', err);
      setError('Failed to load orders');
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchOrderItemCounts = async (ordersList: Order[]) => {
    const counts: {[key: string]: number} = {};
    const promises = ordersList.map(async (order) => {
      try {
        const response = await getOrderDetails(order.id);
        const itemCount = response.data?.items?.length || 0;
        counts[order.id] = itemCount;
      } catch (err) {
        counts[order.id] = 0;
      }
    });
    await Promise.all(promises);
    setOrderItemCounts(counts);
  };

  const filterAndSortOrders = () => {
    if (!Array.isArray(orders)) {
      setFilteredOrders([]);
      return;
    }
    let filtered = [...orders];
    if (statusFilter !== 'all') {
      filtered = filtered.filter(order => order.status.toLowerCase() === statusFilter);
    }
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case 'oldest':
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        case 'amount-high':
          return parseFloat(b.totalAmount) - parseFloat(a.totalAmount);
        case 'amount-low':
          return parseFloat(a.totalAmount) - parseFloat(b.totalAmount);
        default:
          return 0;
      }
    });
    setFilteredOrders(filtered);
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending': return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900';
      case 'confirmed': return 'text-blue-600 bg-blue-100 dark:bg-blue-900';
      case 'processing': return 'text-purple-600 bg-purple-100 dark:bg-purple-900';
      case 'shipped': return 'text-indigo-600 bg-indigo-100 dark:bg-indigo-900';
      case 'delivered': return 'text-green-600 bg-green-100 dark:bg-green-900';
      case 'cancelled': return 'text-red-600 bg-red-100 dark:bg-red-900';
      case 'refunded': return 'text-gray-600 bg-gray-100 dark:bg-gray-900';
      default: return 'text-gray-600 bg-gray-100 dark:bg-gray-900';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending': return '⏳';
      case 'confirmed': return '✅';
      case 'processing': return '⚙️';
      case 'shipped': return '🚛';
      case 'delivered': return '📦';
      case 'cancelled': return '❌';
      case 'refunded': return '💰';
      default: return '📋';
    }
  };

  if (loading) {
    return (
      <div className="min-h-64 flex items-center justify-center">Loading orders...</div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <div className="text-red-500 text-lg mb-4">{error}</div>
        <button
          onClick={fetchOrders}
          className="bg-pink-600 text-white px-6 py-2 rounded-md hover:bg-pink-700 transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (filteredOrders.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">📦</div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
          {statusFilter === 'all' ? 'No orders found' : `No ${statusFilter} orders`}
        </h2>
        <p className="text-gray-600 dark:text-gray-300 mb-6">
          {statusFilter === 'all' 
            ? "You haven't placed any orders yet." 
            : `You don't have any ${statusFilter} orders.`}
        </p>
        <Link
          href="/"
          className="bg-pink-600 text-white px-6 py-2 rounded-md hover:bg-pink-700 transition-colors inline-block"
        >
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div>
      {/* Filters */}
      <div className="flex flex-wrap gap-4 items-center justify-between mb-6">
        <div className="flex gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Filter by Status
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="all">All Orders</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="processing">Processing</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
              <option value="refunded">Refunded</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Sort by
            </label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="amount-high">Amount: High to Low</option>
              <option value="amount-low">Amount: Low to High</option>
            </select>
          </div>
        </div>

        <div className="text-sm text-gray-600 dark:text-gray-400">
          {filteredOrders.length} of {orders.length} orders
        </div>
      </div>

      <div className="space-y-4">
        {filteredOrders.map((order) => (
          <div key={order.id} className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <span className="text-2xl">{getStatusIcon(order.status)}</span>
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    Order #{order.id.slice(-8)}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Placed on {new Date(order.createdAt).toLocaleDateString('en-IN', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </p>
                  <span className="text-xs text-gray-500 dark:text-gray-400 block mt-1">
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
                  </span>
                </div>
              </div>
              
              <div className="text-right">
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                  {order.status.toUpperCase()}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total Amount</p>
                <p className="font-bold text-lg text-pink-600">₹{order.finalAmount ?? order.totalAmount}</p>
              </div>
              
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Items</p>
                <p className="font-medium text-gray-900 dark:text-white">
                  {orderItemCounts[order.id] ? 
                    `${orderItemCounts[order.id]} item${orderItemCounts[order.id] !== 1 ? 's' : ''}` : 
                    'Loading...'}
                </p>
              </div>
              
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {order.status.toLowerCase() === 'delivered' ? 'Delivered on' : 'Expected Delivery'}
                </p>
                <p className="font-medium text-gray-900 dark:text-white">
                  {order.deliveryDate ? new Date(order.deliveryDate).toLocaleDateString() : 'TBD'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
              <Link
                href={`/user/orders/${order.id}`}
                className="bg-pink-600 text-white px-4 py-2 rounded-md text-sm hover:bg-pink-700 transition-colors"
              >
                View Details
              </Link>
              
              {order.status.toLowerCase() === 'delivered' && (
                <Link
                  href={`/user/orders/${order.id}/review`}
                  className="border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 px-4 py-2 rounded-md text-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  Write Review
                </Link>
              )}
              
              {['pending', 'confirmed'].includes(order.status.toLowerCase()) && (
                <button
                  className="border border-red-300 text-red-600 px-4 py-2 rounded-md text-sm hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                  onClick={async () => {
                    if (!window.confirm('Are you sure you want to cancel this order?')) return;
                    try {
                      await cancelOrder(order.id);
                      fetchOrders(); // Refresh the orders list
                    } catch (err) {
                      alert('Failed to cancel order');
                    }
                  }}
                >
                  Cancel Order
                </button>
              )}
              
              {order.status.toLowerCase() === 'delivered' && (
                <button className="border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 px-4 py-2 rounded-md text-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                  Return/Exchange
                </button>
              )}
              
              <button className="text-gray-600 dark:text-gray-400 px-4 py-2 rounded-md text-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                Download Invoice
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Stats */}
      {orders.length > 0 && (
        <div className="mt-8 bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
            Order Statistics
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-pink-600">{orders.length}</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Orders</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">
                {orders.filter(o => o.status.toLowerCase() === 'delivered').length}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">Delivered</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600">
                {orders.filter(o => ['pending', 'confirmed', 'processing', 'shipped'].includes(o.status.toLowerCase())).length}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">In Progress</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-gray-600">
                ₹{orders.reduce((sum, order) => sum + parseFloat(order.finalAmount ?? order.totalAmount), 0).toFixed(0)}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Spent</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
} 