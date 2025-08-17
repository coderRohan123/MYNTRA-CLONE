'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import type { JSX } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { getProductDetails, getProductWithVariants, addToCart, addToWishlist, getProductReviews, getUserReviews, createReview, updateReview, deleteReview, getOrderDetails, getUserOrders, getPurchasedProducts } from '../../../../lib/api';
import { getProductImages } from '../../../../lib/imageApi';
import ReviewList from '@/components/user/review/ReviewList';
import ReviewForm from '@/components/user/review/ReviewForm';
import { useAuth } from '@/context/AuthContext';
import type { Review as ProductReview } from '@/components/user/review/ReviewList';
import { useCart } from '@/context/CartContext';

interface Product {
  id: string;
  name: string;
  description?: string;
  basePrice: string;
  categoryId: string;
  subcategoryId?: string;
  isActive: boolean;
  slug?: string;
  viewCount: number;
}

interface Variant {
  id: string;
  productId: string;
  sku?: string;
  price?: string;
  stockQuantity?: number;
}

interface ProductImage {
  id: string;
  url: string;
  altText?: string;
}

export default function ProductPage() {
  const params = useParams();
  const productId = params.id as string;
  
  const [product, setProduct] = useState<Product | null>(null);
  const [variants, setVariants] = useState<Variant[]>([]);
  const [selectedVariant, setSelectedVariant] = useState<Variant | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [addingToCart, setAddingToCart] = useState(false);
  const [addingToWishlist, setAddingToWishlist] = useState(false);
  const [productImages, setProductImages] = useState<ProductImage[]>([]);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [wishlistError, setWishlistError] = useState('');
  const auth = useAuth();
  const user = auth?.user || null;
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);
  const [userReview, setUserReview] = useState<ProductReview | null>(null);
  const [reviewLoading, setReviewLoading] = useState(true);
  const [reviewError, setReviewError] = useState('');
  const [canReview, setCanReview] = useState(false);
  const [reviewOrderStatus, setReviewOrderStatus] = useState('');
  const [reviewPage, setReviewPage] = useState(1);
  const [hasMoreReviews, setHasMoreReviews] = useState(true);
  const observer = useRef<IntersectionObserver | null>(null);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);
  const { refreshCartCount } = useCart();
  const [addToCartError, setAddToCartError] = useState('');

  // Infinite scroll: fetch next page when loadMoreRef is visible
  const lastReviewElementRef = useCallback((node: HTMLDivElement | null) => {
    if (reviewLoading) return;
    if (observer.current) observer.current.disconnect();
    observer.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMoreReviews) {
        setReviewPage(prev => prev + 1);
      }
    });
    if (node) observer.current.observe(node);
  }, [reviewLoading, hasMoreReviews]);

  useEffect(() => {
    if (productId) {
      fetchProductData();
      fetchImages();
    }
    if (productId && user) {
      fetchReviews();
      fetchUserReview();
      checkReviewEligibility();
    } else if (productId) {
      fetchReviews();
    }
  }, [productId, user]);

  useEffect(() => {
    setReviews([]);
    setReviewPage(1);
    setHasMoreReviews(true);
  }, [productId]);

  useEffect(() => {
    fetchReviews(reviewPage);
    // eslint-disable-next-line
  }, [reviewPage, productId]);

  const fetchProductData = async () => {
    try {
      setLoading(true);
      const [productRes, variantsRes] = await Promise.all([
        getProductDetails(productId),
        getProductWithVariants(productId)
      ]);
      setProduct(productRes.data);
      // Handle both array and object-with-variants response
      let fetchedVariants = Array.isArray(variantsRes.data)
        ? variantsRes.data
        : (variantsRes.data?.variants || []);
      setVariants(fetchedVariants);
      console.log('Fetched variants:', fetchedVariants);
      if (fetchedVariants.length > 0) {
        setSelectedVariant(fetchedVariants[0]);
      }
      setError('');
    } catch (err) {
      console.error('Failed to fetch product:', err);
      setError('Failed to load product details');
    } finally {
      setLoading(false);
    }
  };

  const fetchImages = async () => {
    try {
      const res = await getProductImages(productId);
      setProductImages(res.data || []);
      setSelectedImageIdx(0);
    } catch (err) {
      setProductImages([]);
    }
  };

  const fetchReviews = async (page = 1) => {
    try {
      setReviewLoading(true);
      const res = await getProductReviews(productId, page, 3);
      setReviews(prev => page === 1 ? (res.data.reviews || []) : [...prev, ...(res.data.reviews || [])]);
      setAverageRating(res.data.averageRating || 0);
      setTotalReviews(res.data.total || 0);
      setHasMoreReviews((res.data.reviews || []).length === 3);
      setReviewError('');
    } catch (err) {
      setReviewError('Failed to load reviews');
    } finally {
      setReviewLoading(false);
    }
  };

  const fetchUserReview = async () => {
    try {
      const res = await getUserReviews();
      const found = ((res.data || []) as ProductReview[]).find((r) => r.productId === productId);
      setUserReview(found || null);
    } catch {
      setUserReview(null);
    }
  };

  const checkReviewEligibility = async () => {
    try {
      const res = await getPurchasedProducts();
      const purchased = (res.data.products || []).map((p: any) => p.productId.toString());
      setCanReview(purchased.includes(productId.toString()));
    } catch {
      setCanReview(false);
    }
  };

  const handleAddToCart = async () => {
    setAddToCartError('');
    if (!user) {
      alert('You must be logged in to add items to your cart.');
      return;
    }
    if (variants.length > 0 && !selectedVariant) {
      alert('Please select an option before adding to cart.');
      return;
    }
    try {
      setAddingToCart(true);
      const payload = {
        productId: productId,
        variantId: selectedVariant ? selectedVariant.id : undefined,
        quantity: quantity,
        variantSku: selectedVariant ? selectedVariant.sku : undefined
      };
      console.log('Add to Cart payload:', payload);
      const res = await addToCart(payload);
      console.log('Add to Cart response:', res);
      await refreshCartCount();
      alert('Added to cart successfully!');
    } catch (err: any) {
      console.error('Failed to add to cart:', err);
      setAddToCartError(err?.response?.data?.message || err.message || 'Failed to add to cart');
      alert('Failed to add to cart: ' + (err?.response?.data?.message || err.message));
    } finally {
      setAddingToCart(false);
    }
  };

  const handleAddToWishlist = async () => {
    try {
      setAddingToWishlist(true);
      setWishlistError('');
      await addToWishlist({
        productId: productId,
        variantId: selectedVariant?.id
      });
      alert('Added to wishlist successfully!');
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Failed to add to wishlist';
      setWishlistError(msg);
    } finally {
      setAddingToWishlist(false);
    }
  };

  const handleReviewSubmit = async ({ rating, comment }: { rating: number; comment: string }) => {
    await createReview({ productId, rating, comment });
    await fetchReviews();
    await fetchUserReview();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 animate-pulse">
        <div className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="h-96 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
            <div className="space-y-4">
              <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded"></div>
              <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
              <div className="h-12 bg-gray-200 dark:bg-gray-700 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">😞</div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Product not found
          </h1>
          <p className="text-gray-600 dark:text-gray-300 mb-6">
            {error || 'The product you are looking for does not exist.'}
          </p>
          <Link
            href="/"
            className="bg-pink-600 text-white px-6 py-2 rounded-md hover:bg-pink-700 transition-colors inline-block"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  const currentPrice = selectedVariant?.price || product.basePrice;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <nav className="mb-6">
          <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
            <Link href="/" className="hover:text-pink-600">Home</Link>
            <span>/</span>
            <Link href={`/user/category/${product.categoryId}`} className="hover:text-pink-600">
              Category
            </Link>
            <span>/</span>
            <span className="text-gray-900 dark:text-white font-medium">
              {product.name}
            </span>
          </div>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Product Images */}
          <div className="space-y-4">
            {/* Main Image */}
            <div className="aspect-square bg-gradient-to-br from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600 rounded-lg flex items-center justify-center relative overflow-hidden">
              {productImages.length > 0 ? (
                <img
                  src={productImages[selectedImageIdx]?.url}
                  alt={productImages[selectedImageIdx]?.altText || product.name}
                  className="absolute inset-0 w-full h-full object-cover z-10"
                  style={{ borderRadius: '0.5rem' }}
                />
              ) : (
                <span className="text-gray-500 dark:text-gray-400 text-6xl">📷</span>
              )}
            </div>
            
            {/* Thumbnail Images */}
            <div className="grid grid-cols-4 gap-2">
              {productImages.length > 0 ? (
                productImages.map((img: ProductImage, i: number) => (
                  <div
                    key={img.id}
                    className={`aspect-square rounded-md overflow-hidden cursor-pointer border-2 ${selectedImageIdx === i ? 'border-pink-600' : 'border-transparent'}`}
                    onClick={() => setSelectedImageIdx(i)}
                  >
                    <img
                      src={img.url}
                      alt={img.altText || product.name}
                      className="w-full h-full object-cover"
                      style={{ borderRadius: '0.375rem' }}
                    />
                  </div>
                ))
              ) : (
                [...Array(4)].map((_, i: number) => (
                  <div
                    key={i}
                    className="aspect-square bg-gradient-to-br from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600 rounded-md flex items-center justify-center"
                  >
                    <span className="text-gray-500 dark:text-gray-400 text-lg">📷</span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                {product.name}
              </h1>
              <div className="flex items-center space-x-4 mb-4">
                <div className="flex items-center space-x-1 text-yellow-400">
                  {[...Array(5)].map((_, i) => (
                    <svg key={i} className="w-5 h-5 fill-current" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                  ))}
                  <span className="text-gray-600 dark:text-gray-400 ml-2">(4.5) 1,234 reviews</span>
                </div>
              </div>
              <div className="text-3xl font-bold text-pink-600 mb-4">
                ₹{currentPrice}
                <span className="text-lg text-gray-500 dark:text-gray-400 line-through ml-2">
                  ₹{(parseFloat(currentPrice) * 1.3).toFixed(0)}
                </span>
                <span className="text-lg text-green-600 ml-2">(23% off)</span>
              </div>
            </div>

            {/* Variants */}
            {variants.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                  Available Options
                </h3>
                <div className="grid grid-cols-3 gap-2">
                  {variants.map((variant: Variant) => (
                    <button
                      key={variant.id}
                      onClick={() => setSelectedVariant(variant)}
                      className={`p-3 border rounded-md text-center transition-colors ${
                        selectedVariant?.id === variant.id
                          ? 'border-pink-600 bg-pink-50 dark:bg-pink-900/20 text-pink-600'
                          : 'border-gray-300 dark:border-gray-600 hover:border-pink-600'
                      }`}
                    >
                      <div className="text-sm font-medium">
                        {variant.sku || `Option ${variant.id.slice(-4)}`}
                      </div>
                      {variant.price && (
                        <div className="text-xs text-gray-500">₹{variant.price}</div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                Quantity
              </h3>
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-10 h-10 border border-gray-300 dark:border-gray-600 rounded-md flex items-center justify-center hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  -
                </button>
                <span className="w-16 text-center text-lg font-medium">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-10 h-10 border border-gray-300 dark:border-gray-600 rounded-md flex items-center justify-center hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  +
                </button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              {addToCartError && (
                <div className="text-red-600 mb-2">{addToCartError}</div>
              )}
              <button
                onClick={handleAddToCart}
                disabled={addingToCart || (variants.length > 0 && !selectedVariant)}
                className="w-full bg-pink-600 text-white py-3 px-6 rounded-md font-semibold hover:bg-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {addingToCart ? 'Adding...' : 'Add to Cart'}
              </button>
              
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={handleAddToWishlist}
                  disabled={addingToWishlist}
                  className="flex items-center justify-center space-x-2 border border-gray-300 dark:border-gray-600 py-3 px-6 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" />
                  </svg>
                  <span>{addingToWishlist ? 'Adding...' : 'Wishlist'}</span>
                </button>
                
                <button className="flex items-center justify-center space-x-2 border border-gray-300 dark:border-gray-600 py-3 px-6 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M15 8a3 3 0 10-2.977-2.63l-4.94 2.47a3 3 0 100 4.319l4.94 2.47a3 3 0 10.895-1.789l-4.94-2.47a3.027 3.027 0 000-.74l4.94-2.47C13.456 7.68 14.19 8 15 8z" />
                  </svg>
                  <span>Share</span>
                </button>
              </div>
            </div>

            {/* Product Description */}
            {product.description && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                  Description
                </h3>
                <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                  {product.description}
                </p>
              </div>
            )}

            {/* Product Details */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                Product Details
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Product ID:</span>
                  <span className="text-gray-900 dark:text-white">{product.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Views:</span>
                  <span className="text-gray-900 dark:text-white">{product.viewCount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Availability:</span>
                  <span className="text-green-600">In Stock</span>
                </div>
              </div>
            </div>

            {/* Wishlist Error Message */}
            {wishlistError && (
              <div className="text-red-600 mb-2">{wishlistError}</div>
            )}
          </div>
        </div>

        {/* Reviews Section */}
        <div className="mt-16">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
            Customer Reviews
          </h2>
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6">
            <ReviewList reviews={reviews} averageRating={averageRating} total={totalReviews} />
            <div ref={lastReviewElementRef} />
            {reviewLoading && <div>Loading reviews...</div>}
            {!hasMoreReviews && reviews.length > 0 && <div className="text-gray-500 text-center mt-4">No more reviews.</div>}
            {reviewError && <div className="text-red-600">{reviewError}</div>}
            {user ? (
              canReview ? (
                !userReview ? (
                  <ReviewForm onSubmit={handleReviewSubmit} submitLabel="Add Review" />
                ) : (
                  <div className="text-gray-500 mt-4">You have already reviewed this product.</div>
                )
              ) : (
                <div className="text-gray-500 mt-4">You can only review this product after your order is delivered or shipped.</div>
              )
            ) : (
              <div className="text-gray-500 mt-4">Log in to add a review.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
} 