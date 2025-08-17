"use client"
import React, { useEffect, useState } from "react";
import { getOrders, getPaymentByOrderId, processPayment, refundPayment, cancelPayment, updateOrderStatus, getOrderDetails } from "@/lib/api";

interface Order {
  id: string;
  userId: string;
  totalAmount: string; // match backend
  status: string; // e.g. 'pending', 'delivered', etc.
  paymentStatus: string; // e.g. 'paid', 'unpaid'
  createdAt: string;
  // Add more fields as needed
}

interface Payment {
  id: string;
  status: string;
  method?: string;
  amount: number;
  transactionId?: string;
  createdAt: string;
  // --- Enriched fields from backend entity ---
  paymentMethod?: string;
  paymentProvider?: string;
  currency?: string;
  refundedAmount?: number;
  refundHistory?: unknown[];
  processedAt?: string;
  failedAt?: string;
  failureReason?: string;
  // Add more fields as needed
}

const ORDER_STATUSES = [
  "pending",
  "paid",
  "shipped",
  "cancelled"
];

export default function OrderManagementTab() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [payments, setPayments] = useState<Record<string, Payment | null>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string>("");
  const [actionSuccess, setActionSuccess] = useState<string>("");
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [orderItems, setOrderItems] = useState<any[]>([]);
  const [orderItemsLoading, setOrderItemsLoading] = useState(false);
  const [orderItemsError, setOrderItemsError] = useState("");

  useEffect(() => {
    const fetchOrders = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await getOrders();
        console.log("Admin getOrders response:", res.data);
        const items = res?.data?.items || res?.data?.data || (Array.isArray(res.data) ? res.data : []);
        setOrders(items);
        // Debug: log what will be rendered
        console.log("Orders to render:", items);
        // Fetch payment info for each order
        if (items.length > 0) {
        const paymentMap: Record<string, Payment | null> = {};
        await Promise.all(
          items.map(async (order: Order) => {
            try {
              const payRes = await getPaymentByOrderId(order.id);
              paymentMap[order.id] = payRes.data;
            } catch {
              paymentMap[order.id] = null;
            }
          })
        );
        setPayments(paymentMap);
        }
      } catch (err) {
        console.error("Failed to load orders:", err);
        setError("Failed to load orders");
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const handleAction = async (type: string, order: Order, payment?: Payment) => {
    setActionLoading(order.id + type);
    setActionError("");
    setActionSuccess("");
    try {
      if (type === "process" && payment) {
        await processPayment(payment.id, {});
        setActionSuccess("Payment processed");
      } else if (type === "refund" && payment) {
        await refundPayment(payment.id, { reason: "Admin refund" });
        setActionSuccess("Refund initiated");
      } else if (type === "cancel" && payment) {
        await cancelPayment(payment.id);
        setActionSuccess("Payment cancelled");
      } else if (type === "markPaid") {
        await processPayment(order.id, {}); // fallback, not typical
        setActionSuccess("Order marked as paid");
      }
    } catch (e) {
      const err = e as { response?: { data?: { message?: string } } };
      setActionError(err?.response?.data?.message || "Action failed");
    } finally {
      setActionLoading(null);
      // Optionally refresh orders/payments
    }
  };

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    setActionLoading(orderId + "status");
    setActionError("");
    setActionSuccess("");
    try {
      await updateOrderStatus(orderId, newStatus);
      setActionSuccess("Order status updated");
      // Refresh orders
      const res = await getOrders();
      const items = res?.data?.items || [];
      setOrders(items);
    } catch (e) {
      const err = e as { response?: { data?: { message?: string } } };
      setActionError(err?.response?.data?.message || "Status update failed");
    } finally {
      setActionLoading(null);
    }
  };

  // --- Enhanced Order Table with Shipped Status, Payment, and Actions ---
  return (
    <div className="p-4">
      <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
        <span>📦</span> Order Management
      </h2>
      {error && <div className="text-red-600 mb-2">{error}</div>}
      {actionError && <div className="text-red-600 mb-2">{actionError}</div>}
      {actionSuccess && <div className="text-green-600 mb-2">{actionSuccess}</div>}
      {loading ? (
        <div className="flex items-center gap-2 text-gray-600 animate-pulse">
          <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"></path></svg>
          Loading orders...
        </div>
      ) : (
        <div className="overflow-x-auto rounded shadow border bg-white">
          <table className="min-w-full border text-sm rounded overflow-hidden">
            <thead>
              <tr className="bg-orange-500 dark:bg-orange-600 text-white font-bold">
                <th className="border px-3 py-2">Order ID</th>
                <th className="border px-3 py-2">User</th>
                <th className="border px-3 py-2">Total</th>
                <th className="border px-3 py-2">Status</th>
                <th className="border px-3 py-2">Shipped</th>
                <th className="border px-3 py-2">Payment</th>
                <th className="border px-3 py-2">Created</th>
                <th className="border px-3 py-2">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-gray-900 text-white">
              {orders.map(order => {
                const payment = payments[order.id];
                const shipped = order.status === 'delivered' || order.status === 'shipped';
                const isExpanded = expandedOrderId === order.id;
                return (
                  <React.Fragment key={order.id}>
                    <tr className="hover:bg-gray-800 transition">
                    <td className="border px-3 py-2 font-mono text-xs">{order.id}</td>
                    <td className="border px-3 py-2">{order.userId}</td>
                      <td className="border px-3 py-2">₹{Number(order.totalAmount).toFixed(2)}</td>
                    <td className="border px-3 py-2">
                      <span className={`px-2 py-1 rounded text-xs font-semibold ${order.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : order.status === 'delivered' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-700'}`}>{order.status}</span>
                        <div className="mt-1">
                          <select
                            className="border border-gray-300 rounded px-2 py-1 text-xs"
                            value={order.status}
                            disabled={actionLoading === order.id + 'status'}
                            onChange={e => handleStatusChange(order.id, e.target.value)}
                          >
                            {ORDER_STATUSES.map(status => (
                              <option key={status} value={status}>{status.charAt(0).toUpperCase() + status.slice(1)}</option>
                            ))}
                          </select>
                        </div>
                    </td>
                    <td className="border px-3 py-2 text-center">
                      {shipped ? <span className="inline-flex items-center gap-1 text-green-600 font-bold">✔️ Shipped</span> : <span className="inline-flex items-center gap-1 text-gray-400">⏳ Not Shipped</span>}
                    </td>
                    <td className="border px-3 py-2">
                      {payment ? (
                        <span>
                          <span className={`font-semibold ${payment.status === 'paid' || payment.status === 'completed' ? 'text-green-700' : payment.status === 'pending' ? 'text-yellow-700' : 'text-gray-700'}`}>{payment.status}</span>
                          <br />
                          <span className="text-xs">{payment.method || payment.paymentMethod || '-'}</span>
                          {payment.transactionId && <div className="text-xs text-gray-400">Txn: {payment.transactionId}</div>}
                        </span>
                      ) : (
                        <span className="text-gray-400">-</span>
                      )}
                    </td>
                    <td className="border px-3 py-2 text-xs">{new Date(order.createdAt).toLocaleString()}</td>
                    <td className="border px-3 py-2 space-x-1">
                      <button
                          className={`bg-blue-500 hover:bg-blue-600 text-white px-2 py-1 rounded text-xs shadow ${isExpanded ? 'bg-blue-700' : ''}`}
                          onClick={async () => {
                            if (isExpanded) {
                              setExpandedOrderId(null);
                              setOrderItems([]);
                              setOrderItemsError("");
                              setOrderItemsLoading(false);
                            } else {
                              setExpandedOrderId(order.id);
                              setOrderItems([]);
                              setOrderItemsLoading(true);
                              setOrderItemsError("");
                              try {
                                const res = await getOrderDetails(order.id);
                                setOrderItems(res.data.items || []);
                              } catch {
                                setOrderItemsError("Failed to load order items");
                              } finally {
                                setOrderItemsLoading(false);
                              }
                            }
                          }}
                        >
                          {isExpanded ? "Hide Items" : "Show Items"}
                      </button>
                      {payment && payment.status !== "paid" && payment.status !== "completed" && (
                        <button
                          className="bg-green-500 hover:bg-green-600 text-white px-2 py-1 rounded text-xs shadow"
                          disabled={actionLoading === order.id + "process"}
                          onClick={() => handleAction("process", order, payment)}
                        >
                          {actionLoading === order.id + "process" ? "Processing..." : "Process Payment"}
                        </button>
                      )}
                      {payment && (payment.status === "paid" || payment.status === "completed") && (
                        <button
                          className="bg-yellow-500 hover:bg-yellow-600 text-white px-2 py-1 rounded text-xs shadow"
                          disabled={actionLoading === order.id + "refund"}
                          onClick={() => handleAction("refund", order, payment)}
                        >
                          {actionLoading === order.id + "refund" ? "Refunding..." : "Refund"}
                        </button>
                      )}
                      {payment && payment.status !== "cancelled" && (
                        <button
                          className="bg-gray-500 hover:bg-gray-600 text-white px-2 py-1 rounded text-xs shadow"
                          disabled={actionLoading === order.id + "cancel"}
                          onClick={() => handleAction("cancel", order, payment)}
                        >
                          {actionLoading === order.id + "cancel" ? "Cancelling..." : "Cancel Payment"}
                        </button>
                      )}
                    </td>
                  </tr>
                    {isExpanded && (
                      <tr>
                        <td colSpan={8} className="bg-gray-50 border-t p-4">
                          <div className="mb-2 text-sm">
                            <b>Order ID:</b> <span className="font-mono">{order.id}</span> | <b>User:</b> {order.userId} | <b>Total:</b> ₹{Number(order.totalAmount).toFixed(2)} | <b>Status:</b> <span className="px-2 py-1 rounded text-xs font-semibold bg-gray-100 text-gray-700">{order.status}</span> | <b>Payment Status:</b> {order.paymentStatus} | <b>Created:</b> {new Date(order.createdAt).toLocaleString()}
                          </div>
                          <div>
                            <h4 className="font-semibold mb-2">Order Items</h4>
                            {orderItemsLoading ? (
                              <div>Loading items...</div>
                            ) : orderItemsError ? (
                              <div className="text-red-600">{orderItemsError}</div>
                            ) : orderItems.length === 0 ? (
                              <div>No items in this order.</div>
                            ) : (
                              <table className="min-w-full border text-xs rounded overflow-hidden mb-2">
                                <thead>
                                  <tr className="bg-orange-500 dark:bg-orange-600 text-white font-bold">
                                    <th className="border px-2 py-1">Product</th>
                                    <th className="border px-2 py-1">Variant</th>
                                    <th className="border px-2 py-1">Quantity</th>
                                    <th className="border px-2 py-1">Unit Price</th>
                                    <th className="border px-2 py-1">Total</th>
                                  </tr>
                                </thead>
                                <tbody className="bg-gray-900 text-white">
                                  {orderItems.map(item => (
                                    <tr key={item.id}>
                                      <td className="border px-2 py-1">{item.product?.name || item.productId}</td>
                                      <td className="border px-2 py-1">{item.variant?.sku || item.variantId}</td>
                                      <td className="border px-2 py-1">{item.quantity}</td>
                                      <td className="border px-2 py-1">₹{item.unitPrice}</td>
                                      <td className="border px-2 py-1">₹{item.totalPrice}</td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            )}
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
