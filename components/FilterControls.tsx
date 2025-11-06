import React from 'react';
import { FeeStatus } from '../types';

interface FilterControlsProps {
  searchTerm: string;
  onSearchChange: (term: string) => void;
  statusFilter: FeeStatus | 'All';
  onStatusFilterChange: (status: FeeStatus | 'All') => void;
  totalRecords: number;
  filteredRecordsCount: number;
}

const FilterControls: React.FC<FilterControlsProps> = ({
  searchTerm,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  totalRecords,
  filteredRecordsCount,
}) => {
  return (
    <div className="bg-white dark:bg-gray-800 shadow-lg rounded-xl p-4 mb-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="relative w-full sm:w-auto flex-grow">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <svg className="h-5 w-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                        <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                    </svg>
                </div>
                <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder="Search by student or parent..."
                    className="block w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md leading-5 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-brand-500 focus:border-brand-500 sm:text-sm"
                />
            </div>
            <div className="flex items-center gap-4 w-full sm:w-auto">
                 <select
                    value={statusFilter}
                    onChange={(e) => onStatusFilterChange(e.target.value as FeeStatus | 'All')}
                    className="block w-full sm:w-auto pl-3 pr-10 py-2 text-base border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 focus:outline-none focus:ring-brand-500 focus:border-brand-500 sm:text-sm rounded-md"
                    aria-label="Filter by fee status"
                >
                    <option value="All">All Statuses</option>
                    <option value={FeeStatus.Pending}>Pending</option>
                    <option value={FeeStatus.Notified}>Notified</option>
                    <option value={FeeStatus.Paid}>Paid</option>
                </select>
                <p className="text-sm text-gray-600 dark:text-gray-400 whitespace-nowrap">
                    {filteredRecordsCount} / {totalRecords}
                </p>
            </div>
        </div>
    </div>
  );
};

export default FilterControls;
