"use client"

import React, { useEffect, useState } from 'react';
import { getPurchasedProducts, getUserReviews, createReview } from '@/lib/api';
import ReviewForm from '@/components/user/review/ReviewForm';
import { useAuth } from '@/context/AuthContext';
import ProductCard from '@/components/ProductCard';

interface Product {
  productId: string;
}

interface Review {
  id: string;
  productId: string;
  rating: number;
  comment?: string;
  createdAt: string;
  userName: string;
}

export default function MyReviewsPage() {
  const { user } = useAuth();
  const [purchasedProducts, setPurchasedProducts] = useState<Product[]>([]);
  const [userReviews, setUserReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError('');
      try {
        const [purchasedRes, reviewsRes] = await Promise.all([
          getPurchasedProducts(),
          getUserReviews(),
        ]);
        setPurchasedProducts(purchasedRes.data.products || []);
        setUserReviews(reviewsRes.data || []);
      } catch (err) {
        setError('Failed to load reviews or purchased products');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleReviewSubmit = async (productId: string, { rating, comment }: { rating: number; comment: string }) => {
    setSubmitting(productId);
    try {
      await createReview({ productId, rating, comment });
      // Refresh reviews
      const reviewsRes = await getUserReviews();
      setUserReviews(reviewsRes.data || []);
    } catch {
      alert('Failed to submit review');
    } finally {
      setSubmitting(null);
    }
  };

  if (loading) return <div className="p-8">Loading...</div>;
  if (error) return <div className="p-8 text-red-600">{error}</div>;

  return (
    <div className="container mx-auto px-4 py-8 min-h-screen">
      <h1 className="text-2xl font-bold mb-6">My Reviews</h1>
      {purchasedProducts.length === 0 ? (
        <div>You have not purchased any products yet.</div>
      ) : (
        <div className="space-y-8">
          {purchasedProducts.map((product) => {
            const review = userReviews.find(r => r.productId === product.productId);
            return (
              <div key={product.productId} className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 flex gap-6 items-start">
                <ProductCard productId={product.productId} />
                <div className="flex-1">
                  {review ? (
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold text-gray-900 dark:text-white">{review.userName}</span>
                        <span className="text-yellow-500">{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</span>
                        <span className="text-xs text-gray-400 ml-2">{new Date(review.createdAt).toLocaleDateString()}</span>
                      </div>
                      {review.comment && <div className="text-gray-700 dark:text-gray-200">{review.comment}</div>}
                    </div>
                  ) : (
                    <ReviewForm
                      onSubmit={(data) => handleReviewSubmit(product.productId, data)}
                      submitLabel={submitting === product.productId ? 'Submitting...' : 'Add Review'}
                      loading={submitting === product.productId}
                    />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
} 