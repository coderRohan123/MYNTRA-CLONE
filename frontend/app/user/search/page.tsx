'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { searchProducts, getProductsWithFilters } from '../../../lib/api';

interface Product {
  id: string;
  name: string;
  basePrice: string;
  categoryId: string;
  subcategoryId?: string;
  isActive: boolean;
  slug?: string;
  viewCount: number;
  imageUrl?: string;
}

function SearchPageInner() {
  const searchParams = useSearchParams();
  const query = searchParams.get('q') || '';
  
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    categoryId: '',
    subcategoryId: '',
    sortBy: 'relevance',
    sortOrder: 'desc',
    page: 1,
    limit: 12
  });

  useEffect(() => {
    if (query) {
      fetchSearchResults();
    }
  }, [query, filters]);

  const fetchSearchResults = async () => {
    try {
      setLoading(true);
      const response = await getProductsWithFilters({
        ...filters,
        search: query
      });
      setProducts(response.data.items || response.data || []);
      setError('');
    } catch (err) {
      console.error('Search failed:', err);
      setError('Failed to fetch search results');
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key: string, value: string) => {
    if (key === 'sortBy') {
      if (value === 'price-low') {
        setFilters(prev => ({ ...prev, sortBy: 'basePrice', sortOrder: 'asc', page: 1 }));
      } else if (value === 'price-high') {
        setFilters(prev => ({ ...prev, sortBy: 'basePrice', sortOrder: 'desc', page: 1 }));
      } else if (value === 'newest') {
        setFilters(prev => ({ ...prev, sortBy: 'created', sortOrder: 'desc', page: 1 }));
      } else if (value === 'popular') {
        setFilters(prev => ({ ...prev, sortBy: 'viewCount', sortOrder: 'desc', page: 1 }));
      } else {
        setFilters(prev => ({ ...prev, sortBy: 'name', sortOrder: 'asc', page: 1 }));
      }
    } else {
    setFilters(prev => ({ ...prev, [key]: value, page: 1 }));
    }
  };

  if (!query) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            No search query provided
          </h1>
          <Link href="/" className="text-pink-600 hover:text-pink-700">
            Go back to home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 py-8">
        {/* Search Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Search Results for "{query}"
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            {loading ? 'Searching...' : `${products.length} products found`}
          </p>
        </div>

        {/* Filters */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-4 mb-6">
          <div className="flex flex-wrap gap-4 items-center">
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
                onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                className="border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              >
                <option value="relevance">Relevance</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
                <option value="newest">Newest First</option>
                <option value="popular">Most Popular</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Category
              </label>
              <select
                value={filters.categoryId}
                onChange={(e) => handleFilterChange('categoryId', e.target.value)}
                className="border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              >
                <option value="">All Categories</option>
                <option value="men">Men</option>
                <option value="women">Women</option>
                <option value="kids">Kids</option>
                <option value="home">Home</option>
              </select>
            </div>
          </div>
        </div>

        {/* Results */}
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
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
              onClick={fetchSearchResults}
              className="bg-pink-600 text-white px-6 py-2 rounded-md hover:bg-pink-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🔍</div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              No products found
            </h2>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              Try adjusting your search terms or filters
            </p>
            <Link
              href="/"
              className="bg-pink-600 text-white px-6 py-2 rounded-md hover:bg-pink-700 transition-colors inline-block"
            >
              Continue Shopping
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <Link
                key={product.id}
                href={`/user/product/${product.id}`}
                className="bg-white dark:bg-gray-800 rounded-lg shadow-sm overflow-hidden hover:shadow-lg transition-shadow group"
              >
                {/* Product Image */}
                <div className="h-64 bg-gray-200 dark:bg-gray-700 relative overflow-hidden flex items-center justify-center">
                  {product.imageUrl ? (
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className="absolute inset-0 w-full h-full object-cover z-10"
                    />
                  ) : (
                  <span className="text-gray-500 dark:text-gray-400 text-4xl">📷</span>
                  )}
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
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      {product.viewCount} views
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Pagination */}
        {products.length > 0 && (
          <div className="flex justify-center mt-8">
            <div className="flex space-x-2">
              <button
                disabled={filters.page === 1}
                onClick={() => handleFilterChange('page', String(filters.page - 1))}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                Previous
              </button>
              <span className="px-4 py-2 bg-pink-600 text-white rounded-md">
                {filters.page}
              </span>
              <button
                onClick={() => handleFilterChange('page', String(filters.page + 1))}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <SearchPageInner />
    </Suspense>
  );
} 