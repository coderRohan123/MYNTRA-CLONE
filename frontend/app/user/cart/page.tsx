'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { getEnrichedCart, updateCartItem, removeFromCart, clearCart, validateCart } from '../../../lib/api';
import CartItem from '../../../components/user/CartItem';
import { useCart } from '../../../context/CartContext';

interface CartItem {
  id: string;
  productId: string;
  variantId?: string;
  variantSku?: string;
  quantity: number;
  productName?: string;
  productPrice?: string;
  variantPrice?: string;
  productImage?: string;
}

interface CartSummary {
  subtotal: number;
  tax: number;
  shipping: number;
  total: number;
  itemCount: number;
}

export default function CartPage() {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartSummary, setCartSummary] = useState<CartSummary>({
    subtotal: 0,
    tax: 0,
    shipping: 0,
    total: 0,
    itemCount: 0
  });
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);
  const [error, setError] = useState('');
  const { refreshCartCount } = useCart();

  useEffect(() => {
    fetchCart();
  }, []);

  const fetchCart = async () => {
    try {
      setLoading(true);
      const response = await getEnrichedCart();
      const items = (response.data.items || []).map((item: any) => ({
        ...item,
        productName: item.product?.name || 'Product Name',
      }));
      setCartItems(items);
      
      // Calculate summary
      const subtotal = items.reduce((sum: number, item: CartItem) => {
        const price = parseFloat(item.variantPrice || item.productPrice || '0');
        return sum + (price * item.quantity);
      }, 0);
      
      const tax = subtotal * 0.18; // 18% GST
      const shipping = subtotal > 999 ? 0 : 99; // Free shipping above ₹999
      const total = subtotal + tax + shipping;
      
      setCartSummary({
        subtotal,
        tax,
        shipping,
        total,
        itemCount: items.length
      });
      
      setError('');
    } catch (err) {
      console.error('Failed to fetch cart:', err);
      setError('Failed to load cart');
      setCartItems([]);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateQuantity = async (itemId: string, newQuantity: number) => {
    if (newQuantity < 1) return;
    
    try {
      setUpdating(itemId);
      await updateCartItem(itemId, { quantity: newQuantity });
      await fetchCart(); // Refresh cart
      await refreshCartCount();
    } catch (err) {
      console.error('Failed to update quantity:', err);
      alert('Failed to update quantity');
    } finally {
      setUpdating(null);
    }
  };

  const handleRemoveItem = async (itemId: string) => {
    try {
      setUpdating(itemId);
      await removeFromCart(itemId);
      await fetchCart(); // Refresh cart
      await refreshCartCount();
    } catch (err) {
      console.error('Failed to remove item:', err);
      alert('Failed to remove item');
    } finally {
      setUpdating(null);
    }
  };

  const handleClearCart = async () => {
    if (!confirm('Are you sure you want to clear your cart?')) return;
    
    try {
      setLoading(true);
      await clearCart();
      await fetchCart(); // Refresh cart
      await refreshCartCount();
    } catch (err) {
      console.error('Failed to clear cart:', err);
      alert('Failed to clear cart');
    }
  };

  const handleCheckout = async () => {
    try {
      await validateCart();
      window.location.href = '/user/checkout';
    } catch (err) {
      console.error('Cart validation failed:', err);
      alert('Please review your cart items');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded mb-6 w-48"></div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-4">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="bg-white dark:bg-gray-800 rounded-lg p-4">
                    <div className="flex gap-4">
                      <div className="w-20 h-20 bg-gray-200 dark:bg-gray-700 rounded"></div>
                      <div className="flex-1 space-y-2">
                        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
                        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="bg-white dark:bg-gray-800 rounded-lg p-6 h-fit">
                <div className="space-y-4">
                  <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded"></div>
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded"></div>
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded"></div>
                  <div className="h-12 bg-gray-200 dark:bg-gray-700 rounded"></div>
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
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Shopping Cart ({cartSummary.itemCount} items)
          </h1>
          {cartItems.length > 0 && (
            <button
              onClick={handleClearCart}
              className="text-red-600 hover:text-red-700 text-sm font-medium"
            >
              Clear Cart
            </button>
          )}
        </div>

        {error ? (
          <div className="text-center py-12">
            <div className="text-red-500 text-lg mb-4">{error}</div>
            <button
              onClick={fetchCart}
              className="bg-pink-600 text-white px-6 py-2 rounded-md hover:bg-pink-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        ) : cartItems.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🛒</div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              Your cart is empty
            </h2>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              Looks like you haven't added anything to your cart yet.
            </p>
            <Link
              href="/"
              className="bg-pink-600 text-white px-6 py-2 rounded-md hover:bg-pink-700 transition-colors inline-block"
            >
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              {cartItems.map((item) => (
                <CartItem
                  key={item.id}
                  id={item.id}
                  productId={item.productId}
                  productImage={item.productImage}
                  productName={item.productName}
                  variantSku={item.variantSku}
                  variantId={item.variantId}
                  price={item.variantPrice || item.productPrice}
                  quantity={item.quantity}
                  updating={updating === item.id}
                  onQuantityChange={(newQty) => handleUpdateQuantity(item.id, newQty)}
                  onRemove={() => handleRemoveItem(item.id)}
                />
              ))}
            </div>

            {/* Order Summary */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6 h-fit">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                Order Summary
              </h2>
              
              <div className="space-y-3 mb-6">
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Subtotal</span>
                  <span className="text-gray-900 dark:text-white">₹{cartSummary.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Tax (GST 18%)</span>
                  <span className="text-gray-900 dark:text-white">₹{cartSummary.tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Shipping</span>
                  <span className="text-gray-900 dark:text-white">
                    {cartSummary.shipping === 0 ? 'FREE' : `₹${cartSummary.shipping.toFixed(2)}`}
                  </span>
                </div>
                {cartSummary.shipping === 0 && cartSummary.subtotal < 999 && (
                  <div className="text-sm text-green-600">
                    Add ₹{(999 - cartSummary.subtotal).toFixed(2)} more for free shipping!
                  </div>
                )}
                <hr className="border-gray-200 dark:border-gray-700" />
                <div className="flex justify-between text-lg font-bold">
                  <span className="text-gray-900 dark:text-white">Total</span>
                  <span className="text-pink-600">₹{cartSummary.total.toFixed(2)}</span>
                </div>
              </div>

              <button
                onClick={handleCheckout}
                className="w-full bg-pink-600 text-white py-3 px-6 rounded-md font-semibold hover:bg-pink-700 transition-colors"
              >
                Proceed to Checkout
              </button>

              <Link
                href="/"
                className="block text-center text-pink-600 hover:text-pink-700 mt-4 font-medium"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
} 