import Link from 'next/link';
import React from 'react';

interface CartItemProps {
  id: string;
  productId: string;
  productImage?: string;
  productName?: string;
  variantSku?: string;
  variantId?: string;
  price?: string;
  quantity: number;
  updating?: boolean;
  onQuantityChange?: (newQuantity: number) => void;
  onRemove?: () => void;
}

const CartItem: React.FC<CartItemProps> = ({
  id,
  productId,
  productImage,
  productName,
  variantSku,
  variantId,
  price,
  quantity,
  updating,
  onQuantityChange,
  onRemove,
}) => {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-4">
      <div className="flex gap-4">
        {/* Product Image */}
        <div className="w-20 h-20 bg-gradient-to-br from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600 rounded-md flex items-center justify-center flex-shrink-0 overflow-hidden">
          {productImage ? (
            <img
              src={productImage}
              alt={productName || 'Product Image'}
              className="w-full h-full object-cover"
              style={{ borderRadius: '0.375rem' }}
            />
          ) : (
            <span className="text-gray-500 dark:text-gray-400 text-lg">📷</span>
          )}
        </div>

        {/* Product Info */}
        <div className="flex-1 min-w-0">
          <Link
            href={`/user/product/${productId}`}
            className="font-semibold text-gray-900 dark:text-white hover:text-pink-600 transition-colors block truncate"
          >
            {productName || 'Product Name'}
          </Link>

          <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {variantSku
              ? `Variant: ${variantSku}`
              : variantId && `Variant: ${variantId.slice(-4)}`}
          </div>

          <div className="flex items-center justify-between mt-3">
            {/* Price */}
            <div className="text-lg font-bold text-pink-600">
              ₹{price || '0'}
            </div>

            {/* Quantity Controls */}
            <div className="flex items-center space-x-2">
              <button
                onClick={() => onQuantityChange && onQuantityChange(quantity - 1)}
                disabled={updating || quantity <= 1}
                className="w-8 h-8 border border-gray-300 dark:border-gray-600 rounded-md flex items-center justify-center hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                -
              </button>
              <span className="w-12 text-center font-medium">
                {updating ? '...' : quantity}
              </span>
              <button
                onClick={() => onQuantityChange && onQuantityChange(quantity + 1)}
                disabled={updating}
                className="w-8 h-8 border border-gray-300 dark:border-gray-600 rounded-md flex items-center justify-center hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                +
              </button>
            </div>
          </div>
        </div>

        {/* Remove Button */}
        <button
          onClick={onRemove}
          disabled={updating}
          className="text-red-500 hover:text-red-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default CartItem; 