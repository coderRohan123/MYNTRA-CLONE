import React from 'react';

export interface Review {
  id: string;
  userId: string;
  productId: string;
  rating: number;
  comment?: string;
  createdAt: string;
  updatedAt: string;
  userName: string;
}

interface ReviewListProps {
  reviews: Review[];
  averageRating: number;
  total: number;
}

const ReviewList: React.FC<ReviewListProps> = ({ reviews, averageRating, total }) => {
  return (
    <div>
      <div className="mb-6 flex items-center gap-4">
        <div className="text-3xl">⭐</div>
        <div>
          <div className="text-xl font-bold text-gray-900 dark:text-white">
            {averageRating} / 5
          </div>
          <div className="text-gray-600 dark:text-gray-300 text-sm">
            {total} review{total !== 1 ? 's' : ''}
          </div>
        </div>
      </div>
      <div className="space-y-6">
        {reviews.length === 0 ? (
          <div className="text-gray-500 dark:text-gray-400">No reviews yet.</div>
        ) : (
          reviews.map((review) => (
            <div key={review.id} className="border-b border-gray-200 dark:border-gray-700 pb-4">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-semibold text-gray-900 dark:text-white">{review.userName}</span>
                <span className="text-yellow-500">{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</span>
                <span className="text-xs text-gray-400 ml-2">{new Date(review.createdAt).toLocaleDateString()}</span>
              </div>
              {review.comment && (
                <div className="text-gray-700 dark:text-gray-200">{review.comment}</div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ReviewList; 