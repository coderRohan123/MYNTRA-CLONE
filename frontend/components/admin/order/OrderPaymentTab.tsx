"use client"
import React, { useEffect, useState } from "react";
import { getOrders, getPaymentByOrderId, processPayment, refundPayment, cancelPayment } from "@/lib/api";

interface Order {
  id: string;
  userId: string;
  total: number;
  status: string;
  paymentStatus: string;
  createdAt: string;
  // Add more fields as needed
}

interface Payment {
  id: string;
  status: string;
  paymentMethod: string;
  paymentProvider: string;
  amount: number;
  currency: string;
  transactionId?: string;
  paymentIntentId?: string;
  refundedAmount: number;
  refundHistory?: unknown[];
  processedAt?: string;
  failedAt?: string;
  failureReason?: string;
  createdAt: string;
  updatedAt: string;
  // Add more fields as needed
}

export default function OrderPaymentTab() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [payments, setPayments] = useState<Record<string, Payment | null>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string>("");
  const [actionSuccess, setActionSuccess] = useState<string>("");
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [showDetail, setShowDetail] = useState(false);

  useEffect(() => {
    const fetchOrders = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await getOrders();
        // Defensive: handle both array and object with .items
        const items = Array.isArray(res.data)
          ? res.data
          : res.data?.items || [];
        setOrders(items);
        // Fetch payment info for each order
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
      } catch {
        setError("Failed to load orders/payments");
        setOrders([]); // fallback to empty array on error
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const handleAction = async (type: string, payment: Payment) => {
    setActionLoading(payment.id + type);
    setActionError("");
    setActionSuccess("");
    try {
      if (type === "process") {
        await processPayment(payment.id, {});
        setActionSuccess("Payment processed");
      } else if (type === "refund") {
        await refundPayment(payment.id, { reason: "Admin refund" });
        setActionSuccess("Refund initiated");
      } else if (type === "cancel") {
        await cancelPayment(payment.id);
        setActionSuccess("Payment cancelled");
      }
    } catch (e) {
      const err = e as { response?: { data?: { message?: string } } };
      setActionError(err?.response?.data?.message || "Action failed");
    } finally {
      setActionLoading(null);
      // Optionally refresh orders/payments
    }
  };

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Order Payment Management</h2>
      {error && <div className="text-red-600 mb-2">{error}</div>}
      {actionError && <div className="text-red-600 mb-2">{actionError}</div>}
      {actionSuccess && <div className="text-green-600 mb-2">{actionSuccess}</div>}
      {loading ? (
        <div>Loading...</div>
      ) : (
        <table className="min-w-full border text-sm">
          <thead>
            <tr className="bg-gray-100">
              <th className="border px-2 py-1">Order ID</th>
              <th className="border px-2 py-1">User</th>
              <th className="border px-2 py-1">Total</th>
              <th className="border px-2 py-1">Payment Status</th>
              <th className="border px-2 py-1">Payment Method</th>
              <th className="border px-2 py-1">Provider</th>
              <th className="border px-2 py-1">Amount</th>
              <th className="border px-2 py-1">Refunded</th>
              <th className="border px-2 py-1">Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.map(order => {
              const payment = payments[order.id];
              return (
                <tr key={order.id}>
                  <td className="border px-2 py-1">{order.id}</td>
                  <td className="border px-2 py-1">{order.userId}</td>
                  <td className="border px-2 py-1">{order.total}</td>
                  <td className="border px-2 py-1">{payment ? payment.status : '-'}</td>
                  <td className="border px-2 py-1">{payment ? payment.paymentMethod : '-'}</td>
                  <td className="border px-2 py-1">{payment ? payment.paymentProvider : '-'}</td>
                  <td className="border px-2 py-1">{payment ? `${payment.amount} ${payment.currency}` : '-'}</td>
                  <td className="border px-2 py-1">{payment ? payment.refundedAmount : '-'}</td>
                  <td className="border px-2 py-1 space-x-1">
                    {payment && (
                      <>
                        <button
                          className="bg-blue-500 text-white px-2 py-1 rounded text-xs"
                          onClick={() => { setSelectedPayment(payment); setShowDetail(true); }}
                        >
                          Details
                        </button>
                        {payment.status !== "completed" && payment.status !== "refunded" && (
                          <button
                            className="bg-green-500 text-white px-2 py-1 rounded text-xs"
                            disabled={actionLoading === payment.id + "process"}
                            onClick={() => handleAction("process", payment)}
                          >
                            {actionLoading === payment.id + "process" ? "Processing..." : "Process"}
                          </button>
                        )}
                        {payment.status === "completed" && (
                          <button
                            className="bg-yellow-500 text-white px-2 py-1 rounded text-xs"
                            disabled={actionLoading === payment.id + "refund"}
                            onClick={() => handleAction("refund", payment)}
                          >
                            {actionLoading === payment.id + "refund" ? "Refunding..." : "Refund"}
                          </button>
                        )}
                        {payment.status !== "cancelled" && (
                          <button
                            className="bg-gray-500 text-white px-2 py-1 rounded text-xs"
                            disabled={actionLoading === payment.id + "cancel"}
                            onClick={() => handleAction("cancel", payment)}
                          >
                            {actionLoading === payment.id + "cancel" ? "Cancelling..." : "Cancel"}
                          </button>
                        )}
                      </>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
      {/* Payment detail modal */}
      {showDetail && selectedPayment && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded shadow-lg min-w-[350px] relative">
            <button
              className="absolute top-2 right-2 text-gray-500 hover:text-black"
              onClick={() => setShowDetail(false)}
            >
              ×
            </button>
            <h3 className="text-lg font-semibold mb-2">Payment Details</h3>
            <div className="mb-2">
              <b>Payment ID:</b> {selectedPayment.id}<br />
              <b>Status:</b> {selectedPayment.status}<br />
              <b>Method:</b> {selectedPayment.paymentMethod}<br />
              <b>Provider:</b> {selectedPayment.paymentProvider}<br />
              <b>Amount:</b> {selectedPayment.amount} {selectedPayment.currency}<br />
              <b>Refunded:</b> {selectedPayment.refundedAmount}<br />
              <b>Transaction ID:</b> {selectedPayment.transactionId || "-"}<br />
              <b>Intent ID:</b> {selectedPayment.paymentIntentId || "-"}<br />
              <b>Processed At:</b> {selectedPayment.processedAt ? new Date(selectedPayment.processedAt).toLocaleString() : "-"}<br />
              <b>Failed At:</b> {selectedPayment.failedAt ? new Date(selectedPayment.failedAt).toLocaleString() : "-"}<br />
              <b>Failure Reason:</b> {selectedPayment.failureReason || "-"}<br />
              <b>Created:</b> {new Date(selectedPayment.createdAt).toLocaleString()}<br />
              <b>Updated:</b> {new Date(selectedPayment.updatedAt).toLocaleString()}<br />
              {/* Optionally show refund history, metadata, etc. */}
            </div>
            {selectedPayment.refundHistory && selectedPayment.refundHistory.length > 0 && (
              <div className="mb-2">
                <b>Refund History:</b>
                <ul className="list-disc ml-5">
                  {selectedPayment.refundHistory.map((r, idx) => (
                    <li key={idx}>{JSON.stringify(r)}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
