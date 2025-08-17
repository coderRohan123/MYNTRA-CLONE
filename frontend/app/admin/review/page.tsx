"use client";
import React, { useState } from "react";
import { Tab } from "@headlessui/react";
import ReviewManagementTab from "@/components/admin/review/ReviewManagementTab";
import AdminDashboardButton from "@/components/AdminDashboardButton";

function classNames(...classes: string[]) {
  return classes.filter(Boolean).join(" ");
}

export default function AdminReviewPage() {
  const [selectedIndex, setSelectedIndex] = useState(0);

  return (
    <div className="w-full px-2 py-8 sm:px-0 bg-gray-50 dark:bg-gray-900 min-h-screen">
      <div className="mb-4 flex justify-end">
        <AdminDashboardButton />
      </div>
      <Tab.Group selectedIndex={selectedIndex} onChange={setSelectedIndex}>
        <Tab.List className="flex space-x-2 rounded-xl bg-gray-100 dark:bg-gray-800 p-1 mb-4">
          <Tab
            className={({ selected }) =>
              classNames(
                "w-full rounded-lg py-2.5 text-sm font-medium leading-5",
                selected
                  ? "bg-white dark:bg-gray-800 shadow text-blue-700 dark:text-blue-300"
                  : "text-gray-700 dark:text-gray-200 hover:bg-white/[0.60] dark:hover:bg-gray-700 hover:text-blue-700 dark:hover:text-blue-300"
              )
            }
          >
            Reviews
          </Tab>
        </Tab.List>
        <Tab.Panels>
          <Tab.Panel className="bg-white dark:bg-gray-800 rounded-xl">
            <ReviewManagementTab />
          </Tab.Panel>
        </Tab.Panels>
      </Tab.Group>
    </div>
  );
}
