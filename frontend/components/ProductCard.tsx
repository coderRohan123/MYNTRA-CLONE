import Link from 'next/link';
import { useProductDetails } from '@/hooks/useProductDetails';

export default function ProductCard({ productId }: { productId: string }) {
  const { name, price, imageUrl, loading } = useProductDetails(productId);
  if (loading) return <div className="flex items-center gap-4">Loading...</div>;
  return (
    <div className="flex gap-4 items-center">
      <img src={imageUrl} alt={name || 'Product'} className="w-16 h-16 object-cover rounded" />
      <div>
        <Link href={`/user/product/${productId}`} className="font-semibold text-gray-900 dark:text-white hover:text-pink-600">
          {name || 'Product'}
        </Link>
        {price && <div className="text-pink-600 font-bold">{price}</div>}
      </div>
    </div>
  );
} 