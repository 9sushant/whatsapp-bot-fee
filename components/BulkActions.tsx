import React, { useState } from 'react';
import { FeeStatus } from '../types';

interface BulkActionsProps {
  selectedCount: number;
  onBulkUpdate: (newStatus: FeeStatus) => void;
  onClearSelection: () => void;
  isUpdating: boolean;
}

const BulkActions: React.FC<BulkActionsProps> = ({
  selectedCount,
  onBulkUpdate,
  onClearSelection,
  isUpdating,
}) => {
  const [targetStatus, setTargetStatus] = useState<FeeStatus>(FeeStatus.Pending);

  const handleUpdateClick = () => {
    onBulkUpdate(targetStatus);
  };

  return (
    <div className="bg-brand-50 dark:bg-brand-900/50 border border-brand-200 dark:border-brand-800 shadow-md rounded-xl p-3 mb-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
                <span className="text-sm font-medium text-brand-800 dark:text-brand-100">
                    {selectedCount} {selectedCount === 1 ? 'item' : 'items'} selected
                </span>
                <button 
                    onClick={onClearSelection} 
                    className="text-sm text-brand-600 dark:text-brand-300 hover:underline"
                >
                    Clear selection
                </button>
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto">
                <label htmlFor="bulk-status" className="sr-only">New Status</label>
                <select
                    id="bulk-status"
                    value={targetStatus}
                    onChange={(e) => setTargetStatus(e.target.value as FeeStatus)}
                    className="block w-full sm:w-auto pl-3 pr-10 py-2 text-base border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 focus:outline-none focus:ring-brand-500 focus:border-brand-500 sm:text-sm rounded-md"
                >
                    <option value={FeeStatus.Pending}>Set to Pending</option>
                    <option value={FeeStatus.Notified}>Set to Notified</option>
                    <option value={FeeStatus.Paid}>Set to Paid</option>
                </select>
                <button
                    onClick={handleUpdateClick}
                    disabled={isUpdating}
                    className="inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-brand-600 hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-500 disabled:bg-brand-300 disabled:cursor-wait"
                >
                    {isUpdating ? (
                        <>
                            <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Updating...
                        </>
                    ) : (
                        'Update'
                    )}
                </button>
            </div>
        </div>
    </div>
  );
};

export default BulkActions;