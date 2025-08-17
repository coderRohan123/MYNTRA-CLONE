import { useEffect, useState } from 'react';
import { getProductDetails } from '@/lib/api';
import { getProductImages } from '@/lib/imageApi';

const PLACEHOLDER_IMG = '/file.svg';

export function useProductDetails(productId: string) {
  const [product, setProduct] = useState({ name: '', price: '', imageUrl: PLACEHOLDER_IMG });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;
    async function fetchDetails() {
      setLoading(true);
      setError('');
      let name = '';
      let price = '';
      let imageUrl = PLACEHOLDER_IMG;
      try {
        const res = await getProductDetails(productId);
        name = res.data.name;
        price = res.data.basePrice ? `₹${res.data.basePrice}` : '';
      } catch (err) {
        setError('Failed to fetch product details');
      }
      try {
        const imgRes = await getProductImages(productId);
        if (imgRes.data && imgRes.data.length > 0) {
          imageUrl = imgRes.data[0].url;
        }
      } catch {}
      if (isMounted) setProduct({ name, price, imageUrl });
      setLoading(false);
    }
    if (productId) fetchDetails();
    return () => { isMounted = false; };
  }, [productId]);

  return { ...product, loading, error };
} 