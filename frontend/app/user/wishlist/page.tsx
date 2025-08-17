'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { getWishlist, removeFromWishlist, addToCart } from '../../../lib/api';
import { getProductImages } from '../../../lib/imageApi';
import { useCart } from '../../../context/CartContext';

interface WishlistItem {
  id: string;
  productId: string;
  variantId?: string;
  productName?: string;
  productPrice?: string;
  variantPrice?: string;
  productImage?: string;
  isActive?: boolean;
}

export default function WishlistPage() {
  const [wishlistItems, setWishlistItems] = useState<any[]>([]);
  const [wishlistImages, setWishlistImages] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);
  const [error, setError] = useState('');
  const { refreshCartCount } = useCart();

  useEffect(() => {
    fetchWishlist();
  }, []);

  useEffect(() => {
    wishlistItems.forEach(item => {
      const productId = item.product?.id || item.productId;
      if (productId && !wishlistImages[productId]) {
        getProductImages(productId).then(res => {
          setWishlistImages(prev => ({ ...prev, [productId]: res.data?.[0]?.url || '' }));
        });
      }
    });
  }, [wishlistItems]);

  const fetchWishlist = async () => {
    try {
      setLoading(true);
      const response = await getWishlist();
      
      // Handle different response structures for wishlist items
      let items = [];
      if (response.data) {
        if (Array.isArray(response.data)) {
          items = response.data;
        } else if (response.data.items && Array.isArray(response.data.items)) {
          items = response.data.items;
        } else if (response.data.data && Array.isArray(response.data.data)) {
          items = response.data.data;
        }
      }
      setWishlistItems(items);
      setError('');
    } catch (err) {
      console.error('Failed to fetch wishlist:', err);
      setError('Failed to load wishlist');
      setWishlistItems([]);
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFromWishlist = async (itemId: string) => {
    try {
      setUpdating(itemId);
      await removeFromWishlist(itemId);
      await fetchWishlist(); // Refresh wishlist
    } catch (err) {
      console.error('Failed to remove from wishlist:', err);
      alert('Failed to remove item');
    } finally {
      setUpdating(null);
    }
  };

  const handleMoveToCart = async (item: WishlistItem) => {
    try {
      setUpdating(item.id);
      await addToCart({
        productId: item.productId,
        variantId: item.variantId || '',
        quantity: 1,
        variantSku: (item as any).variantSku || (item as any).variant?.sku
      });
      await refreshCartCount();
      await removeFromWishlist(item.id);
      await fetchWishlist(); // Refresh wishlist
      alert('Item moved to cart successfully!');
    } catch (err) {
      console.error('Failed to move to cart:', err);
      alert('Failed to move item to cart');
    } finally {
      setUpdating(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded mb-6 w-48"></div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="bg-white dark:bg-gray-800 rounded-lg shadow-sm overflow-hidden">
                  <div className="h-64 bg-gray-200 dark:bg-gray-700"></div>
                  <div className="p-4">
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded mb-2"></div>
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-2/3"></div>
                  </div>
                </div>
              ))}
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
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            My Wishlist ({wishlistItems.length} items)
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Items you saved for later
          </p>
        </div>

        {error ? (
          <div className="text-center py-12">
            <div className="text-red-500 text-lg mb-4">{error}</div>
            <button
              onClick={fetchWishlist}
              className="bg-pink-600 text-white px-6 py-2 rounded-md hover:bg-pink-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        ) : wishlistItems.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">💝</div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              Your wishlist is empty
            </h2>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              Save items you love by clicking the heart icon on products.
            </p>
            <Link
              href="/"
              className="bg-pink-600 text-white px-6 py-2 rounded-md hover:bg-pink-700 transition-colors inline-block"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {wishlistItems.map((item: any) => (
              <div
                key={item.id}
                className="bg-white dark:bg-gray-800 rounded-lg shadow-sm overflow-hidden hover:shadow-lg transition-shadow group"
              >
                {/* Product Image */}
                <div className="relative w-full h-64 bg-gradient-to-br from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600 flex items-center justify-center">
                  {wishlistImages[item.product?.id || item.productId] ? (
                    <img
                      src={wishlistImages[item.product?.id || item.productId]}
                      alt={item.product?.name || 'Product Image'}
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-gray-500 dark:text-gray-400 text-4xl">📷</span>
                  )}
                  
                  {/* Remove from Wishlist Button */}
                  <button
                    onClick={() => handleRemoveFromWishlist(item.id)}
                    disabled={updating === item.id}
                    className="absolute top-2 right-2 w-8 h-8 bg-white dark:bg-gray-800 rounded-full flex items-center justify-center shadow-md hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors disabled:opacity-50"
                  >
                    {updating === item.id ? (
                      <div className="w-4 h-4 border-2 border-pink-600 border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                      <svg className="w-4 h-4 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                      </svg>
                    )}
                  </button>

                  {/* Stock Status */}
                  {item.isActive === false && (
                    <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                      <span className="text-white font-semibold">Out of Stock</span>
                    </div>
                  )}
                </div>

                {/* Product Info */}
                <div className="p-4">
                  <Link
                    href={`/product/${item.product?.id || item.productId}`}
                    className="font-semibold text-gray-900 dark:text-white hover:text-pink-600 transition-colors block mb-2 line-clamp-2"
                  >
                    {item.product?.name || 'Product Name'}
                  </Link>
                  
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-lg font-bold text-pink-600">
                      ₹{item.variant?.price || item.product?.basePrice || '0'}
                    </span>
                    {item.variant?.sku && (
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {item.variant.sku}
                      </span>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="space-y-2">
                    <button
                      onClick={() => handleMoveToCart(item)}
                      disabled={updating === item.id || item.isActive === false}
                      className="w-full bg-pink-600 text-white py-2 px-4 rounded-md font-medium hover:bg-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      {updating === item.id ? 'Moving...' : 'Move to Cart'}
                    </button>
                    
                    <Link
                      href={`/product/${item.product?.id || item.productId}`}
                      className="block w-full text-center border border-gray-300 dark:border-gray-600 py-2 px-4 rounded-md font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Quick Actions */}
        {wishlistItems.length > 0 && (
          <div className="mt-8 text-center">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Quick Actions
              </h3>
              <div className="flex flex-wrap justify-center gap-4">
                <button
                  onClick={() => {
                    const availableItems = wishlistItems.filter((item: WishlistItem) => item.isActive !== false);
                    availableItems.forEach((item: WishlistItem) => handleMoveToCart(item));
                  }}
                  className="bg-pink-600 text-white px-6 py-2 rounded-md font-medium hover:bg-pink-700 transition-colors"
                >
                  Move All to Cart
                </button>
                
                <Link
                  href="/"
                  className="border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 px-6 py-2 rounded-md font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  Continue Shopping
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
} 