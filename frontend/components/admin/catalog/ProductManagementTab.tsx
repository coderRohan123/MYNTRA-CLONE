"use client"
import React, { useEffect, useState } from 'react';
import {
  getProducts,
  getCategories,
  getSubcategories,
  createProduct,
  updateProduct,
  deleteProduct,
  uploadProductImages,
} from '@/lib/api';
import { getProductImages, deleteImage } from '@/lib/imageApi';
import Image from 'next/image';

interface Product {
  id: string;
  name: string;
  description?: string;
  categoryId: string;
  subcategoryId?: string;
  price?: number;
  basePrice?: string; // add this for backend compatibility
  stock?: number;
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
interface ProductImage {
  id: string;
  url: string;
  altText?: string;
  isPrimary?: boolean;
}

export default function ProductManagementTab() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [subcategories, setSubcategories] = useState<Subcategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [newName, setNewName] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newCategoryId, setNewCategoryId] = useState('');
  const [newSubcategoryId, setNewSubcategoryId] = useState('');
  const [newPrice, setNewPrice] = useState<number | ''>('');
  const [newImages, setNewImages] = useState<File[]>([]);
  const [editId, setEditId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editCategoryId, setEditCategoryId] = useState('');
  const [editSubcategoryId, setEditSubcategoryId] = useState('');
  const [editPrice, setEditPrice] = useState<number | ''>('');
  const [productImages, setProductImages] = useState<Record<string, ProductImage[]>>({});
  const [uploadingFor, setUploadingFor] = useState<string | null>(null);
  const [newProductImages, setNewProductImages] = useState<Record<string, File[]>>({});

  const fetchAll = async () => {
    setLoading(true);
    setError('');
    try {
      const [prodRes, catRes, subRes] = await Promise.all([
        getProducts(),
        getCategories(),
        getSubcategories(),
      ]);
      
      setProducts(
        (prodRes.data.items || prodRes.data).map((p: unknown) => {
          if (typeof p === 'object' && p !== null && 'basePrice' in p) {
            const prod = p as Record<string, unknown>;
            return {
              ...prod,
              price: prod.basePrice ? Number(prod.basePrice) : undefined,
              stock: prod.stock !== undefined && prod.stock !== null ? Number(prod.stock) : undefined,
            };
          }
          return p;
        })
      );
      setCategories(catRes.data);
      setSubcategories(subRes.data);
    } catch {
      setError('Failed to load products, categories, or subcategories');
    } finally {
      setLoading(false);
    }
  };

  const fetchProductImages = async (productId: string) => {
    try {
      const res = await getProductImages(productId);
      setProductImages(prev => ({ ...prev, [productId]: res.data }));
    } catch {
      // ignore for now
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newCategoryId) return;
    try {
      // 1. Create product
      const prodRes = await createProduct({
        name: newName,
        description: newDescription,
        categoryId: newCategoryId,
        subcategoryId: newSubcategoryId || undefined,
        basePrice: newPrice ? Number(newPrice) : undefined, // changed from price to basePrice
        // Remove stock from product creation
      });
      // 2. Upload images if any
      if (newImages.length > 0) {
        const formData = new FormData();
        newImages.forEach(file => formData.append('files', file));
        formData.append('productId', prodRes.data.id);
        await uploadProductImages(formData);
      }
      setNewName('');
      setNewDescription('');
      setNewCategoryId('');
      setNewSubcategoryId('');
      setNewPrice('');
      setNewImages([]);
      fetchAll();
    } catch {
      setError('Failed to add product');
    }
  };

  const handleEdit = (prod: Product) => {
    setEditId(prod.id);
    setEditName(prod.name);
    setEditDescription(prod.description || '');
    setEditCategoryId(prod.categoryId);
    setEditSubcategoryId(prod.subcategoryId || '');
    setEditPrice(prod.price ?? '');
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editId || !editCategoryId) return;
    try {
      await updateProduct(editId, {
        name: editName,
        description: editDescription,
        categoryId: editCategoryId,
        subcategoryId: editSubcategoryId || undefined,
        basePrice: editPrice ? Number(editPrice) : undefined, // changed from price to basePrice
      });
      setEditId(null);
      setEditName('');
      setEditDescription('');
      setEditCategoryId('');
      setEditSubcategoryId('');
      setEditPrice('');
      fetchAll();
    } catch {
      setError('Failed to update product');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await deleteProduct(id);
      fetchAll();
    } catch {
      setError('Failed to delete product');
    }
  };

  const handleDeleteImage = async (productId: string, imageId: string) => {
    if (!window.confirm('Delete this image?')) return;
    try {
      await deleteImage(imageId);
      fetchProductImages(productId);
    } catch {
      setError('Failed to delete image');
    }
  };

  const handleUploadImages = async (productId: string) => {
    const files = newProductImages[productId];
    if (!files || files.length === 0) return;
    setUploadingFor(productId);
    try {
      const formData = new FormData();
      files.forEach(file => formData.append('files', file));
      formData.append('productId', productId);
      await uploadProductImages(formData);
      setNewProductImages(prev => ({ ...prev, [productId]: [] }));
      fetchProductImages(productId);
    } catch {
      setError('Failed to upload images');
    } finally {
      setUploadingFor(null);
    }
  };

  // Filter subcategories by selected category
  const filteredSubcategories = (catId: string) =>
    subcategories.filter(sub => sub.categoryId === catId);

  useEffect(() => {
    fetchAll();
  }, []);

  useEffect(() => {
    products.forEach(prod => fetchProductImages(prod.id));
  }, [products]);

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Product Management</h2>
      {error && <div className="text-red-600 mb-2">{error}</div>}
      <form onSubmit={handleAdd} className="mb-6 flex gap-2 flex-wrap">
        <input
          type="text"
          placeholder="Product Name"
          value={newName}
          onChange={e => setNewName(e.target.value)}
          className="border px-2 py-1 rounded"
          required
        />
        <input
          type="text"
          placeholder="Description"
          value={newDescription}
          onChange={e => setNewDescription(e.target.value)}
          className="border px-2 py-1 rounded"
        />
        <select
          value={newCategoryId}
          onChange={e => setNewCategoryId(e.target.value)}
          className="border px-2 py-1 rounded"
          required
        >
          <option value="">Select category</option>
          {categories.map(cat => (
            <option key={cat.id} value={cat.id}>{cat.name}</option>
          ))}
        </select>
        <select
          value={newSubcategoryId}
          onChange={e => setNewSubcategoryId(e.target.value)}
          className="border px-2 py-1 rounded"
          disabled={!newCategoryId}
        >
          <option value="">Select subcategory</option>
          {subcategories.filter(sub => sub.categoryId === newCategoryId).map(sub => (
            <option key={sub.id} value={sub.id}>{sub.name}</option>
          ))}
        </select>
        <input
          type="number"
          placeholder="Price"
          value={newPrice}
          onChange={e => setNewPrice(e.target.value === '' ? '' : Number(e.target.value))}
          className="border px-2 py-1 rounded"
          min="0"
          step="0.01"
        />
        <input
          type="file"
          multiple
          accept="image/*"
          onChange={e => setNewImages(e.target.files ? Array.from(e.target.files) : [])}
          className="border px-2 py-1 rounded"
        />
        <button type="submit" className="bg-blue-600 text-white px-4 py-1 rounded">Add</button>
      </form>
      {loading ? (
        <div>Loading...</div>
      ) : (
        <table className="min-w-full border text-sm">
          <thead>
            <tr className="bg-orange-500 dark:bg-orange-600 text-white font-bold">
              <th className="border px-2 py-1">Name</th>
              <th className="border px-2 py-1">Description</th>
              <th className="border px-2 py-1">Category</th>
              <th className="border px-2 py-1">Subcategory</th>
              <th className="border px-2 py-1">Price</th>
              <th className="border px-2 py-1">Actions</th>
              <th className="border px-2 py-1">Images</th>
            </tr>
          </thead>
          <tbody>
            {products.map(prod => (
              <tr key={prod.id}>
                {/* ...existing product fields... */}
                <td className="border px-2 py-1">
                  {editId === prod.id ? (
                    <input
                      value={editName}
                      onChange={e => setEditName(e.target.value)}
                      className="border px-1 py-0.5 rounded"
                    />
                  ) : (
                    prod.name
                  )}
                </td>
                <td className="border px-2 py-1">
                  {editId === prod.id ? (
                    <input
                      value={editDescription}
                      onChange={e => setEditDescription(e.target.value)}
                      className="border px-1 py-0.5 rounded"
                    />
                  ) : (
                    prod.description
                  )}
                </td>
                <td className="border px-2 py-1">
                  {editId === prod.id ? (
                    <select
                      value={editCategoryId}
                      onChange={e => setEditCategoryId(e.target.value)}
                      className="border px-1 py-0.5 rounded"
                      required
                    >
                      <option value="">Select category</option>
                      {categories.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                      ))}
                    </select>
                  ) : (
                    categories.find(cat => cat.id === prod.categoryId)?.name || '—'
                  )}
                </td>
                <td className="border px-2 py-1">
                  {editId === prod.id ? (
                    <select
                      value={editSubcategoryId}
                      onChange={e => setEditSubcategoryId(e.target.value)}
                      className="border px-1 py-0.5 rounded"
                      disabled={!editCategoryId}
                    >
                      <option value="">Select subcategory</option>
                      {filteredSubcategories(editCategoryId).map(sub => (
                        <option key={sub.id} value={sub.id}>{sub.name}</option>
                      ))}
                    </select>
                  ) : (
                    subcategories.find(sub => sub.id === prod.subcategoryId)?.name || '—'
                  )}
                </td>
                <td className="border px-2 py-1">
                  {editId === prod.id ? (
                    <input
                      type="number"
                      value={editPrice}
                      onChange={e => setEditPrice(e.target.value === '' ? '' : Number(e.target.value))}
                      className="border px-1 py-0.5 rounded"
                      min="0"
                      step="0.01"
                    />
                  ) : (
                    prod.price !== undefined && prod.price !== null
                      ? prod.price
                      : (prod.basePrice !== undefined && prod.basePrice !== null
                          ? prod.basePrice
                          : <span className="text-gray-400">—</span>)
                  )}
                </td>
                <td className="border px-2 py-1">
                  {editId === prod.id ? (
                    <>
                      <button onClick={handleUpdate} className="bg-green-600 text-white px-2 py-0.5 rounded mr-2">Save</button>
                      <button onClick={() => setEditId(null)} className="bg-gray-400 text-white px-2 py-0.5 rounded">Cancel</button>
                    </>
                  ) : (
                    <>
                      <button onClick={() => handleEdit(prod)} className="bg-yellow-500 text-white px-2 py-0.5 rounded mr-2">Edit</button>
                      <button onClick={() => handleDelete(prod.id)} className="bg-red-600 text-white px-2 py-0.5 rounded">Delete</button>
                    </>
                  )}
                </td>
                <td className="border px-2 py-1">
                  <div className="mt-2">
                    <div className="flex flex-wrap gap-2">
                      {(productImages[prod.id] || []).map(img => (
                        <div key={img.id} className="relative inline-block">
                          <Image
                            src={img.url}
                            alt={img.altText || ''}
                            width={64}
                            height={64}
                            className="w-16 h-16 object-cover border rounded"
                          />
                          <button
                            onClick={() => handleDeleteImage(prod.id, img.id)}
                            className="absolute top-0 right-0 bg-red-600 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs"
                            title="Delete image"
                          >×</button>
                          {img.isPrimary && <span className="absolute bottom-0 left-0 bg-green-600 text-white text-xs px-1 rounded">Primary</span>}
                        </div>
                      ))}
                    </div>
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={e => setNewProductImages(prev => ({ ...prev, [prod.id]: e.target.files ? Array.from(e.target.files) : [] }))}
                      className="border px-1 py-0.5 rounded mt-1"
                    />
                    <button
                      onClick={() => handleUploadImages(prod.id)}
                      className="bg-blue-600 text-white px-2 py-0.5 rounded mt-1"
                      disabled={uploadingFor === prod.id || !(newProductImages[prod.id]?.length)}
                    >{uploadingFor === prod.id ? 'Uploading...' : 'Upload'}</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}