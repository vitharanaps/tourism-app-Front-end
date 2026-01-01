"use client"
import React from 'react';

interface PageHeaderProps {
  title: string;
  subtitle: string;
  children?: React.ReactNode;
}

export default function PageHeader({ title, subtitle, children }: PageHeaderProps) {
  return (
    <div className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="md:flex md:items-center md:justify-between">
          <div className="flex-1 min-w-0">
            <h1 className="text-3xl font-bold leading-tight text-gray-900 dark:text-white">
              {title}
            </h1>
            <p className="mt-1 text-md text-gray-500 dark:text-gray-300">
              {subtitle}
            </p>
          </div>
          {children && <div className="mt-4 flex md:mt-0 md:ml-4">{children}</div>}
        </div>
      </div>
    </div>
  );
}
