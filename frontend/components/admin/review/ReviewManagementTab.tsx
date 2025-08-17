"use client"
import React, { useEffect, useState } from "react";
// You will need to implement these API functions in your lib/api.ts
// getAllReviews, hardDeleteReview, getCategories, getSubcategories, getProducts
import { getAllReviews, hardDeleteReview, getCategories, getSubcategories, getProducts } from "@/lib/api";

interface Review {
  id: string;
  userId: string;
  productId: string;
  rating: number;
  comment?: string;
  createdAt: string;
  updatedAt: string;
}

interface Product {
  id: string;
  name: string;
  categoryId: string;
  subcategoryId?: string;
}

interface Category {
  id: string;
  name: string;
}

interface Subcategory {
  id: string;
  name: string;
  categoryId: string;
}

export default function ReviewManagementTab() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [subcategories, setSubcategories] = useState<Subcategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>("");
  const [selectedProduct, setSelectedProduct] = useState<string>("");
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string>("");
  const [actionSuccess, setActionSuccess] = useState<string>("");

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      setError("");
      try {
        const [reviewRes, productRes, categoryRes, subcategoryRes] = await Promise.all([
          getAllReviews(),
          getProducts(),
          getCategories(),
          getSubcategories(),
        ]);
        setReviews(Array.isArray(reviewRes.data) ? reviewRes.data : []);
        setProducts(Array.isArray(productRes.data) ? productRes.data : []);
        setCategories(Array.isArray(categoryRes.data) ? categoryRes.data : []);
        setSubcategories(Array.isArray(subcategoryRes.data) ? subcategoryRes.data : []);
      } catch {
        setError("Failed to load reviews or filters");
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  // Filtering logic
  const filteredReviews = reviews.filter(r => {
    const product = products.find(p => p.id === r.productId);
    if (selectedCategory && (!product || product.categoryId !== selectedCategory)) return false;
    if (selectedSubcategory && (!product || product.subcategoryId !== selectedSubcategory)) return false;
    if (selectedProduct && r.productId !== selectedProduct) return false;
    if (search && !r.comment?.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const handleDelete = async (reviewId: string) => {
    setActionLoading(reviewId);
    setActionError("");
    setActionSuccess("");
    try {
      await hardDeleteReview(reviewId);
      setReviews(reviews => reviews.filter(r => r.id !== reviewId));
      setActionSuccess("Review deleted");
    } catch {
      setActionError("Failed to delete review");
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Review Management</h2>
      {error && <div className="text-red-600 mb-2">{error}</div>}
      {actionError && <div className="text-red-600 mb-2">{actionError}</div>}
      {actionSuccess && <div className="text-green-600 mb-2">{actionSuccess}</div>}
      <div className="flex flex-wrap gap-2 mb-4">
        <select className="border rounded px-2 py-1" value={selectedCategory} onChange={e => { setSelectedCategory(e.target.value); setSelectedSubcategory(""); }}>
          <option value="">All Categories</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select className="border rounded px-2 py-1" value={selectedSubcategory} onChange={e => setSelectedSubcategory(e.target.value)} disabled={!selectedCategory}>
          <option value="">All Subcategories</option>
          {subcategories.filter(sc => sc.categoryId === selectedCategory).map(sc => <option key={sc.id} value={sc.id}>{sc.name}</option>)}
        </select>
        <select className="border rounded px-2 py-1" value={selectedProduct} onChange={e => setSelectedProduct(e.target.value)}>
          <option value="">All Products</option>
          {products
            .filter(p => (!selectedCategory || p.categoryId === selectedCategory) && (!selectedSubcategory || p.subcategoryId === selectedSubcategory))
            .map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
        <input
          className="border rounded px-2 py-1"
          placeholder="Search comment..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>
      {loading ? (
        <div>Loading...</div>
      ) : (
        <table className="min-w-full border text-sm">
          <thead>
            <tr className="bg-orange-500 dark:bg-orange-600 text-white font-bold">
              <th className="border px-2 py-1">Review ID</th>
              <th className="border px-2 py-1">User</th>
              <th className="border px-2 py-1">Product</th>
              <th className="border px-2 py-1">Rating</th>
              <th className="border px-2 py-1">Comment</th>
              <th className="border px-2 py-1">Date</th>
              <th className="border px-2 py-1">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredReviews.map(r => {
              const product = products.find(p => p.id === r.productId);
              return (
                <tr key={r.id}>
                  <td className="border px-2 py-1 font-mono text-xs">{r.id}</td>
                  <td className="border px-2 py-1">{r.userId}</td>
                  <td className="border px-2 py-1">{product ? product.name : r.productId}</td>
                  <td className="border px-2 py-1">{r.rating}</td>
                  <td className="border px-2 py-1 max-w-xs truncate" title={r.comment}>{r.comment}</td>
                  <td className="border px-2 py-1 text-xs">{new Date(r.createdAt).toLocaleString()}</td>
                  <td className="border px-2 py-1">
                    <button
                      className="bg-red-500 text-white px-2 py-1 rounded text-xs"
                      disabled={actionLoading === r.id}
                      onClick={() => handleDelete(r.id)}
                    >
                      {actionLoading === r.id ? "Deleting..." : "Delete"}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}
