"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { getOrderDetails } from "@/lib/api";
import { getProductImages } from "@/lib/imageApi";
import Image from "next/image";

function formatDate(dateStr: string) {
  if (!dateStr) return "-";
  return new Date(dateStr).toLocaleString();
}

const PLACEHOLDER_IMG = "/file.svg";

export default function OrderDetailsPage() {
  const params = useParams();
  const orderId = params.id;
  const [orderData, setOrderData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [productImages, setProductImages] = useState<Record<string, string>>({});

  useEffect(() => {
    async function fetchOrder() {
      try {
        setLoading(true);
        setError("");
        const res = await getOrderDetails(String(orderId));
        setOrderData(res.data);
        // After order data is fetched, fetch product images
        if (res.data && res.data.items) {
          const productIds: string[] = Array.from(new Set(res.data.items.map((item: any) => String(item.productId))));
          const imagesMap: Record<string, string> = {};
          await Promise.all(productIds.map(async (pid: string) => {
            try {
              const imgRes = await getProductImages(pid);
              if (imgRes.data && imgRes.data.length > 0) {
                // Use the first image (should be primary)
                imagesMap[pid] = imgRes.data[0].url;
              } else {
                imagesMap[pid] = PLACEHOLDER_IMG;
              }
            } catch {
              imagesMap[pid] = PLACEHOLDER_IMG;
            }
          }));
          setProductImages(imagesMap);
        }
      } catch (err: any) {
        setError("Failed to load order details");
      } finally {
        setLoading(false);
      }
    }
    if (orderId) fetchOrder();
  }, [orderId]);

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  if (error) return <div className="min-h-screen flex items-center justify-center text-red-600">{error}</div>;
  if (!orderData) return <div className="min-h-screen flex items-center justify-center">No order data found.</div>;

  const { order, items } = orderData;
  const shipping = order?.shippingAddress || {};

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col items-center py-10 px-2">
      <div className="w-full max-w-2xl bg-white dark:bg-gray-800 rounded-lg shadow-md p-8">
        <h1 className="text-2xl font-bold mb-2 text-center">Order #{order.id}</h1>
        <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-6">
          <div>
            <div className="text-gray-600 dark:text-gray-300 text-sm">Placed on: <span className="font-medium">{formatDate(order.createdAt)}</span></div>
            <div className="text-gray-600 dark:text-gray-300 text-sm">Status: <span className="font-semibold capitalize">{order.status}</span></div>
            <div className="text-gray-600 dark:text-gray-300 text-sm">Payment: <span className="font-semibold capitalize">{order.paymentStatus}</span></div>
          </div>
          <div className="mt-4 md:mt-0">
            <div className="text-gray-600 dark:text-gray-300 text-sm font-semibold mb-1">Shipping Address</div>
            <div className="text-gray-900 dark:text-white text-sm">
              {shipping.fullName && <div>{shipping.fullName}</div>}
              <div>{shipping.street}</div>
              <div>{shipping.city}, {shipping.state}, {shipping.country} {shipping.zip}</div>
            </div>
          </div>
        </div>
        <div className="mb-6">
          <h2 className="text-lg font-semibold mb-2">Items</h2>
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {items && items.length > 0 ? items.map((item: any) => {
              const imgUrl = productImages[item.productId] || PLACEHOLDER_IMG;
              return (
                <div key={item.id} className="py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded overflow-hidden flex items-center justify-center">
                      <Image
                        src={imgUrl}
                        alt={item.product?.name || "Product Image"}
                        width={64}
                        height={64}
                        className="object-cover w-16 h-16"
                        unoptimized={imgUrl === PLACEHOLDER_IMG}
                      />
                    </div>
                    <div>
                      <div className="font-medium text-gray-900 dark:text-white">{item.product?.name || 'Product #' + item.productId}</div>
                      <div className="text-gray-600 dark:text-gray-400 text-xs">Variant: {item.variant?.sku || 'N/A'}</div>
                      <div className="text-gray-600 dark:text-gray-400 text-xs">Qty: {item.quantity}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-gray-900 dark:text-white font-semibold">₹{item.unitPrice}</div>
                    <div className="text-gray-500 dark:text-gray-400 text-xs">Total: ₹{item.totalPrice}</div>
                  </div>
                </div>
              );
            }) : <div className="text-gray-500 py-4">No items found.</div>}
          </div>
        </div>
        <div className="flex flex-col items-end gap-1">
          <div className="text-gray-700 dark:text-gray-200">Subtotal: <span className="font-semibold">₹{order.totalAmount}</span></div>
          {order.discountCode && (
            <div className="text-gray-700 dark:text-gray-200">Discount ({order.discountCode}): <span className="font-semibold text-green-600">-₹{(parseFloat(order.totalAmount) - parseFloat(order.finalAmount)).toFixed(2)}</span></div>
          )}
          <div className="text-lg font-bold text-pink-600 mt-2">Total: ₹{order.finalAmount}</div>
        </div>
      </div>
    </div>
  );
} 