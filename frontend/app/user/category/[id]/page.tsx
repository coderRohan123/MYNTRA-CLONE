'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { getProductsWithFilters, getCategory, getSubcategories } from '../../../../lib/api';
import { getProductImages } from '../../../../lib/imageApi';

interface Product {
  id: string;
  name: string;
  basePrice: string;
  categoryId: string;
  subcategoryId?: string;
  isActive: boolean;
  slug?: string;
  viewCount: number;
}

interface Category {
  id: string;
  name: string;
}

interface ProductImage {
  id: string;
  url: string;
  altText?: string;
  isPrimary?: boolean;
}

export default function CategoryPage() {
  const params = useParams();
  const categoryId = params.id as string;
  
  const [products, setProducts] = useState<Product[]>([]);
  const [category, setCategory] = useState<Category | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [productImages, setProductImages] = useState<Record<string, ProductImage[]>>({});
  const [subcategories, setSubcategories] = useState([]);
  const [filters, setFilters] = useState({
    sortBy: 'created',
    sortOrder: 'desc',
    page: 1,
    limit: 12,
    subcategoryId: ''
  });
  const [totalProducts, setTotalProducts] = useState(0);

  useEffect(() => {
    if (categoryId) {
      fetchCategoryData();
      fetchProducts();
      getSubcategories(categoryId).then(res => setSubcategories(res.data || []));
    }
  }, [categoryId, filters]);

  const fetchCategoryData = async () => {
    try {
      const response = await getCategory(categoryId);
      setCategory(response.data);
    } catch (err) {
      console.error('Failed to fetch category:', err);
    }
  };

  const fetchProductImages = async (productId: string) => {
    try {
      const res = await getProductImages(productId);
      setProductImages(prev => ({ ...prev, [productId]: res.data }));
    } catch (err) {
      console.error('Failed to fetch images for product:', productId, err);
    }
  };

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const params = {
        categoryId,
        subcategoryId: filters.subcategoryId,
        sortBy: filters.sortBy,
        sortOrder: filters.sortOrder,
        page: filters.page,
        limit: filters.limit
      };
      console.log('Params sent to getProductsWithFilters:', params);
      const response = await getProductsWithFilters(params);
      let productList = response.data.items || response.data || [];
      console.log('Products from backend:', productList);
      setTotalProducts(response.data.total || productList.length);
      setProducts(productList);
      productList.forEach((product: Product) => {
        fetchProductImages(product.id);
      });
      setError('');
    } catch (err) {
      console.error('Failed to fetch products:', err);
      setError('Failed to fetch products');
      setProducts([]);
      setTotalProducts(0);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key: string, value: string | number) => {
    if (key === 'sortBy') {
      if (value === 'price-low') {
        setFilters(prev => ({ ...prev, sortBy: 'basePrice', sortOrder: 'asc', page: 1 }));
      } else if (value === 'price-high') {
        setFilters(prev => ({ ...prev, sortBy: 'basePrice', sortOrder: 'desc', page: 1 }));
      } else if (value === 'newest') {
        setFilters(prev => ({ ...prev, sortBy: 'created', sortOrder: 'desc', page: 1 }));
      } else if (value === 'popular') {
        setFilters(prev => ({ ...prev, sortBy: 'viewCount', sortOrder: 'desc', page: 1 }));
      } else if (value === 'name') {
        setFilters(prev => ({ ...prev, sortBy: 'name', sortOrder: 'asc', page: 1 }));
      } else {
        setFilters(prev => ({ ...prev, sortBy: 'created', sortOrder: 'desc', page: 1 }));
      }
    } else if (key === 'page') {
      setFilters(prev => ({ ...prev, page: Number(value) }));
    } else {
    setFilters(prev => ({ ...prev, [key]: value, page: 1 }));
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <nav className="mb-6">
          <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
            <Link href="/" className="hover:text-pink-600">Home</Link>
            <span>/</span>
            <span className="text-gray-900 dark:text-white font-medium">
              {category?.name || 'Category'}
            </span>
          </div>
        </nav>

        {/* Category Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            {category?.name || 'Products'}
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            {loading ? 'Loading...' : `${products.length} products available`}
          </p>
        </div>

        {/* Filters Bar */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-4 mb-6">
          <div className="flex flex-wrap gap-4 items-center justify-between">
            <div className="flex gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Sort by
                </label>
                <select
                  value={
                    filters.sortBy === 'basePrice' && filters.sortOrder === 'asc' ? 'price-low' :
                    filters.sortBy === 'basePrice' && filters.sortOrder === 'desc' ? 'price-high' :
                    filters.sortBy === 'viewCount' ? 'popular' :
                    filters.sortBy === 'name' ? 'name' :
                    'newest'
                  }
                  onChange={e => handleFilterChange('sortBy', e.target.value)}
                  className="border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                >
                  <option value="newest">Newest First</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="popular">Most Popular</option>
                  <option value="name">Name A-Z</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Subcategory
                </label>
                <select
                  value={filters.subcategoryId}
                  onChange={e => handleFilterChange('subcategoryId', e.target.value)}
                  className="border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                >
                  <option value="">All Subcategories</option>
                  {subcategories.map((sc: any) => (
                    <option key={sc.id} value={sc.id}>{sc.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Show
                </label>
                <select
                  value={filters.limit}
                  onChange={e => handleFilterChange('limit', parseInt(e.target.value))}
                  className="border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                >
                  <option value={3}>3 per page</option>
                  <option value={6}>6 per page</option>
                  <option value={9}>9 per page</option>
                </select>
              </div>
            </div>

            {/* View Toggle (Grid/List) */}
            <div className="flex border border-gray-300 dark:border-gray-600 rounded-md">
              <button className="px-3 py-2 bg-pink-600 text-white rounded-l-md">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM11 13a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                </svg>
              </button>
              <button className="px-3 py-2 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-r-md border-l border-gray-300 dark:border-gray-600">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Products Grid */}
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[...Array(12)].map((_, i) => (
              <div key={i} className="bg-white dark:bg-gray-800 rounded-lg shadow-sm overflow-hidden animate-pulse">
                <div className="h-64 bg-gray-200 dark:bg-gray-700"></div>
                <div className="p-4">
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded mb-2"></div>
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-2/3"></div>
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-12">
            <div className="text-red-500 text-lg mb-4">{error}</div>
            <button
              onClick={fetchProducts}
              className="bg-pink-600 text-white px-6 py-2 rounded-md hover:bg-pink-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📦</div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              No products found
            </h2>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              This category doesn't have any products yet.
            </p>
            <Link
              href="/"
              className="bg-pink-600 text-white px-6 py-2 rounded-md hover:bg-pink-700 transition-colors inline-block"
            >
              Continue Shopping
            </Link>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {products.map((product, index) => (
                <Link
                  key={product.id}
                  href={`/user/product/${product.id}`}
                  className="bg-white dark:bg-gray-800 rounded-lg shadow-sm overflow-hidden hover:shadow-lg transition-shadow group"
                >
                  {/* Product Image */}
                  <div className="h-64 bg-gray-200 dark:bg-gray-700 relative overflow-hidden">
                    {productImages[product.id] && productImages[product.id].length > 0 ? (
                      <>
                        {/* Try regular img first */}
                        <img
                          src={productImages[product.id][0].url}
                          alt={productImages[product.id][0].altText || product.name}
                          className="absolute inset-0 w-full h-full object-cover z-10"
                          onLoad={() => console.log('Regular img loaded:', product.name)}
                          onError={() => console.log('Regular img failed:', product.name)}
                        />
                      </>
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-gray-500 dark:text-gray-400 text-4xl">📷</span>
                      </div>
                    )}
                    {/* Quick actions overlay */}
                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-300 flex items-center justify-center pointer-events-none z-0">
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex space-x-2">
                        <button className="bg-white text-gray-900 p-2 rounded-full hover:bg-gray-100 transition-colors">
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" />
                          </svg>
                        </button>
                        <button className="bg-white text-gray-900 p-2 rounded-full hover:bg-gray-100 transition-colors">
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M3 1a1 1 0 000 2h1.22l.305 1.222a.997.997 0 00.01.042l1.358 5.43-.893.892C3.74 11.846 4.632 14 6.414 14H15a1 1 0 000-2H6.414l1-1H14a1 1 0 00.894-.553l3-6A1 1 0 0017 3H6.28l-.31-1.243A1 1 0 005 1H3zM16 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM6.5 18a1.5 1.5 0 100-3 1.5 1.5 0 000 3z" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                  
                  {/* Product Info */}
                  <div className="p-4">
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-2 group-hover:text-pink-600 transition-colors line-clamp-2">
                      {product.name}
                    </h3>
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-bold text-pink-600">
                        ₹{product.basePrice}
                      </span>
                      <div className="flex items-center space-x-1 text-yellow-400">
                        <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20">
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                        <span className="text-sm text-gray-500 dark:text-gray-400">4.5</span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            {/* Pagination */}
            <div className="flex justify-center mt-8">
              <div className="flex space-x-2 items-center">
                <button
                  disabled={filters.page === 1}
                  onClick={() => handleFilterChange('page', filters.page - 1)}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  Previous
                </button>
                <span className="px-4 py-2 bg-pink-600 text-white rounded-md">
                  {filters.page} / {Math.max(1, Math.ceil(totalProducts / filters.limit))}
                </span>
                <button
                  disabled={filters.page >= Math.ceil(totalProducts / filters.limit)}
                  onClick={() => handleFilterChange('page', filters.page + 1)}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
} 