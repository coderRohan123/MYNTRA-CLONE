"use client"
import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { getCategories, getProductsWithFilters } from '../lib/api';

export default function HomePage() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingProducts, setLoadingProducts] = useState(false);

  useEffect(() => {
    getCategories().then(res => setCategories(res.data));
  }, []);

  // On mount, reset and fetch first page
  useEffect(() => {
    setProducts([]);
    setPage(1);
    setHasMore(true);
    setLoadingProducts(true);
    getProductsWithFilters({ page: 1, limit: 3 }).then(res => {
      const newProducts = res.data.items || [];
      setProducts(newProducts);
      setHasMore(newProducts.length === 3);
    }).finally(() => setLoadingProducts(false));
    // eslint-disable-next-line
  }, []);

  // Infinite scroll handler
  useEffect(() => {
    const handleScroll = () => {
      if (
        window.innerHeight + document.documentElement.scrollTop >=
        document.documentElement.offsetHeight - 300
      ) {
        if (hasMore && !loadingProducts) {
          setLoadingProducts(true);
          const nextPage = page + 1;
          getProductsWithFilters({ page: nextPage, limit: 3 }).then(res => {
            const newProducts = res.data.items || [];
            // Prevent duplicates by filtering out already shown product IDs
            setProducts(prev => {
              const existingIds = new Set(prev.map((p: any) => p.id));
              const filtered = newProducts.filter((p: any) => !existingIds.has(p.id));
              return [...prev, ...filtered];
            });
            setPage(nextPage);
            setHasMore(newProducts.length === 3);
          }).finally(() => setLoadingProducts(false));
        }
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [hasMore, loadingProducts, page]);

  return (
    <main className="bg-white dark:bg-gray-900 min-h-screen">
      {/* Hero Banner */}
      <section className="relative h-96 bg-gradient-to-r from-pink-500 via-purple-500 to-orange-400 flex items-center justify-center text-white">
        <div className="text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-4">
            FLAT ₹300 OFF
          </h1>
          <p className="text-xl md:text-2xl mb-6">
            On Your 1st Purchase via Mynta App!
          </p>
          <button className="bg-white text-pink-600 px-8 py-3 rounded-full font-semibold text-lg hover:bg-gray-100 transition-colors">
            Shop Now
          </button>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-12 px-4">
        <div className="container mx-auto">
          <h2 className="text-3xl font-bold text-center mb-8 text-gray-900 dark:text-white">
            Shop by Category
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {/* Dynamic Category Cards */}
            {categories.map((cat: any) => (
              <Link key={cat.id} href={`/user/category/${cat.id}`} className="group">
                <div className="bg-blue-100 dark:bg-blue-900 rounded-lg p-6 text-center hover:shadow-lg transition-shadow">
                  <div className="text-4xl mb-4">📦</div>
                  <h3 className="font-semibold text-gray-900 dark:text-white group-hover:text-blue-600">{cat.name}</h3>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Product Grid with Infinite Scroll */}
      <section className="py-12 bg-gray-50 dark:bg-gray-800">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-8 text-gray-900 dark:text-white">
            All Products
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
            {products.map((product: any) => (
              <Link
                key={product.id}
                href={`/user/product/${product.id}`}
                className="bg-white dark:bg-gray-800 rounded-lg shadow-sm overflow-hidden hover:shadow-lg transition-shadow group"
              >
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
          {loadingProducts && (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">Loading more products...</div>
          )}
          {!hasMore && products.length === 0 && (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">No products found.</div>
          )}
        </div>
      </section>

      {/* Brand Partners */}
      <section className="py-12 px-4">
        <div className="container mx-auto">
          <h2 className="text-3xl font-bold text-center mb-8 text-gray-900 dark:text-white">
            Our Brand Partners
          </h2>
          <div className="flex flex-wrap justify-center items-center gap-8 opacity-60">
            <div className="text-2xl font-bold text-gray-600 dark:text-gray-400">Nike</div>
            <div className="text-2xl font-bold text-gray-600 dark:text-gray-400">Adidas</div>
            <div className="text-2xl font-bold text-gray-600 dark:text-gray-400">Puma</div>
            <div className="text-2xl font-bold text-gray-600 dark:text-gray-400">Zara</div>
            <div className="text-2xl font-bold text-gray-600 dark:text-gray-400">H&M</div>
            <div className="text-2xl font-bold text-gray-600 dark:text-gray-400">Levis</div>
          </div>
        </div>
      </section>

      {/* Newsletter Signup */}
      <section className="py-12 bg-gradient-to-r from-pink-500 to-orange-400 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">Stay Updated</h2>
          <p className="text-xl mb-6">Get the latest deals and fashion trends</p>
          <div className="max-w-md mx-auto flex gap-4">
            <input
              type="email"
              placeholder="Enter your email"
              className="flex-1 px-4 py-2 rounded-md text-gray-900 focus:outline-none focus:ring-2 focus:ring-white"
            />
            <button className="bg-white text-pink-600 px-6 py-2 rounded-md font-semibold hover:bg-gray-100 transition-colors">
              Subscribe
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}