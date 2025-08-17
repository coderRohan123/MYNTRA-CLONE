"use client";

import ProtectedRoute from '../../../components/ProtectedRoute';
import { Tab } from '@headlessui/react';

import ProductManagementTab from '@/components/admin/catalog/ProductManagementTab';
import CategoryManagementTab from '@/components/admin/catalog/CategoryManagementTab';
import SubcategoryManagementTab from '@/components/admin/catalog/SubcategoryManagementTab';
import VariantManagementTab from '@/components/admin/catalog/VariantManagementTab';
import AttributeManagementTab from '@/components/admin/catalog/AttributeManagementTab';
import AttributeValueManagementTab from '@/components/admin/catalog/AttributeValueManagementTab';
import AdminDashboardButton from '@/components/AdminDashboardButton';

function classNames(...classes: (string | boolean)[]) {
  return classes.filter(Boolean).join(' ');
}

export default function CatalogManagementPage() {
  const tabs = [
    'Products',
    'Categories',
    'Subcategories',
    'Variants',
    'Attributes',
    'Attribute Values',
  ];

  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Catalog Management</h1>
            <p className="text-gray-600 dark:text-gray-300 mt-2">
              Manage products, categories, subcategories, variants, and attributes from one place.
            </p>
          </div>

          <div className="mb-4 flex justify-end">
            <AdminDashboardButton />
          </div>

          <div className="w-full">
            <Tab.Group>
              <Tab.List className="flex space-x-1 rounded-xl bg-indigo-900/20 dark:bg-indigo-900/40 p-1">
                {tabs.map((tab) => (
                  <Tab
                    key={tab}
                    className={({ selected }) =>
                      classNames(
                        'w-full rounded-lg py-2.5 text-sm font-medium leading-5 text-indigo-700 dark:text-indigo-100',
                        'ring-white ring-opacity-60 ring-offset-2 ring-offset-indigo-400 focus:outline-none focus:ring-2',
                        selected
                          ? 'bg-white dark:bg-gray-800 shadow'
                          : 'text-blue-100 hover:bg-white/[0.12] hover:text-white dark:hover:bg-gray-700 dark:hover:text-indigo-200'
                      )
                    }
                  >
                    {tab}
                  </Tab>
                ))}
              </Tab.List>
              <Tab.Panels className="mt-2">
                <Tab.Panel className="rounded-xl bg-white dark:bg-gray-800 p-3 ring-white ring-opacity-60 ring-offset-2 ring-offset-blue-400 focus:outline-none focus:ring-2">
                  <ProductManagementTab />
                </Tab.Panel>
                <Tab.Panel className="rounded-xl bg-white dark:bg-gray-800 p-3 ring-white ring-opacity-60 ring-offset-2 ring-offset-blue-400 focus:outline-none focus:ring-2">
                  <CategoryManagementTab />
                </Tab.Panel>
                <Tab.Panel className="rounded-xl bg-white dark:bg-gray-800 p-3 ring-white ring-opacity-60 ring-offset-2 ring-offset-blue-400 focus:outline-none focus:ring-2">
                  <SubcategoryManagementTab />
                </Tab.Panel>
                <Tab.Panel className="rounded-xl bg-white dark:bg-gray-800 p-3 ring-white ring-opacity-60 ring-offset-2 ring-offset-blue-400 focus:outline-none focus:ring-2">
                  <VariantManagementTab />
                </Tab.Panel>
                <Tab.Panel className="rounded-xl bg-white dark:bg-gray-800 p-3 ring-white ring-opacity-60 ring-offset-2 ring-offset-blue-400 focus:outline-none focus:ring-2">
                  <AttributeManagementTab />
                </Tab.Panel>
                <Tab.Panel className="rounded-xl bg-white dark:bg-gray-800 p-3 ring-white ring-opacity-60 ring-offset-2 ring-offset-blue-400 focus:outline-none focus:ring-2">
                  <AttributeValueManagementTab />
                </Tab.Panel>
              </Tab.Panels>
            </Tab.Group>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}