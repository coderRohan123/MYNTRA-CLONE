import React, { useState } from 'react';

interface ReviewFormProps {
  initialRating?: number;
  initialComment?: string;
  onSubmit: (data: { rating: number; comment: string }) => Promise<void>;
  loading?: boolean;
  submitLabel?: string;
}

const ReviewForm: React.FC<ReviewFormProps> = ({
  initialRating = 5,
  initialComment = '',
  onSubmit,
  loading = false,
  submitLabel = 'Submit Review',
}) => {
  const [rating, setRating] = useState(initialRating);
  const [comment, setComment] = useState(initialComment);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (rating < 1 || rating > 5) {
      setError('Rating must be between 1 and 5');
      return;
    }
    try {
      await onSubmit({ rating, comment });
      setComment('');
    } catch (err: any) {
      setError(err.message || 'Failed to submit review');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg mb-6">
      <div className="mb-2 font-medium text-gray-900 dark:text-white">Your Rating</div>
      <div className="flex items-center mb-4">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            className={`text-2xl ${star <= rating ? 'text-yellow-500' : 'text-gray-300'}`}
            onClick={() => setRating(star)}
            aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
            disabled={loading}
          >
            ★
          </button>
        ))}
      </div>
      <textarea
        className="w-full border rounded p-2 mb-2 bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
        rows={3}
        placeholder="Write your review..."
        value={comment}
        onChange={e => setComment(e.target.value)}
        disabled={loading}
      />
      {error && <div className="text-red-600 mb-2">{error}</div>}
      <div className="flex gap-2">
        <button
          type="submit"
          className="bg-pink-600 text-white px-4 py-2 rounded hover:bg-pink-700 transition-colors"
          disabled={loading}
        >
          {submitLabel}
        </button>
      </div>
    </form>
  );
};

export default ReviewForm; 