import React from 'react';
import { FeeStatus, type FeeRecord } from '../types';
import { CheckCircleIcon } from './icons/CheckCircleIcon';
import { ClockIcon } from './icons/ClockIcon';
import { WhatsAppIcon } from './icons/WhatsAppIcon';
import { PencilIcon } from './icons/PencilIcon';
import { SendIcon } from './icons/SendIcon';

const StatusBadge: React.FC<{ status: FeeStatus }> = ({ status }) => {
  const baseClasses = "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium";
  
  const statusConfig = {
    [FeeStatus.Paid]: {
      classes: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
      icon: <CheckCircleIcon className="mr-1.5 h-4 w-4" />,
      text: "Paid"
    },
    [FeeStatus.Pending]: {
      classes: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200 animate-pulse",
      icon: <ClockIcon className="mr-1.5 h-4 w-4" />,
      text: "Pending"
    },
    [FeeStatus.Notified]: {
      classes: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
      icon: <svg xmlns="http://www.w3.org/2000/svg" className="mr-1.5 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>,
      text: "Notified"
    }
  };

  const config = statusConfig[status];

  return (
    <span className={`${baseClasses} ${config.classes}`}>
      {config.icon}
      {config.text}
    </span>
  );
};


const FeeStatusTable: React.FC<{
  records: FeeRecord[];
  isLoading: boolean;
  onPrepareWhatsAppMessage: (record: FeeRecord) => void;
  onStatusChange: (feeId: string, newStatus: FeeStatus) => void;
  onEditRecord: (record: FeeRecord) => void;
  onSendSingleReminder: (feeId: string) => void;
  sendingReminderId: string | null;
  isGeminiEnabled: boolean;
  selectedFeeIds: string[];
  onSelectRecord: (feeId: string, isSelected: boolean) => void;
  onSelectAll: (isSelected: boolean) => void;
}> = ({ 
    records, 
    isLoading, 
    onPrepareWhatsAppMessage, 
    onStatusChange, 
    onEditRecord, 
    onSendSingleReminder, 
    sendingReminderId, 
    isGeminiEnabled,
    selectedFeeIds,
    onSelectRecord,
    onSelectAll
}) => {
  if (isLoading) {
    return (
        <div className="bg-white dark:bg-gray-800 shadow-lg rounded-xl p-6 text-center">
            <p className="text-gray-500 dark:text-gray-400">Loading records...</p>
        </div>
    );
  }

  if (records.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 shadow-lg rounded-xl p-6 text-center">
          <p className="text-gray-500 dark:text-gray-400">No records found matching your criteria.</p>
      </div>
    );
  }

  const isAllSelected = records.length > 0 && selectedFeeIds.length === records.length;

  return (
    <div className="bg-white dark:bg-gray-800 shadow-lg rounded-xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead className="bg-gray-50 dark:bg-gray-700">
            <tr>
                <th scope="col" className="px-6 py-3 text-left">
                    <input
                        type="checkbox"
                        className="h-4 w-4 text-brand-600 border-gray-300 rounded focus:ring-brand-500"
                        checked={isAllSelected}
                        onChange={(e) => onSelectAll(e.target.checked)}
                        aria-label="Select all visible records"
                    />
                </th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Student</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Parent</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Amount Due</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Due Date</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Status</th>
              <th scope="col" className="px-6 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
            {records.map((record) => (
              <tr key={record.feeId} className={`${selectedFeeIds.includes(record.feeId) ? 'bg-brand-50 dark:bg-brand-900/50' : ''} hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors`}>
                <td className="px-6 py-4 whitespace-nowrap">
                    <input
                        type="checkbox"
                        className="h-4 w-4 text-brand-600 border-gray-300 rounded focus:ring-brand-500"
                        checked={selectedFeeIds.includes(record.feeId)}
                        onChange={(e) => onSelectRecord(record.feeId, e.target.checked)}
                        aria-label={`Select record for ${record.studentName}`}
                    />
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900 dark:text-white">{record.studentName}</div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">Class: {record.class}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900 dark:text-white">{record.parentName}</div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">{record.parentWhatsapp}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                  ₹{record.amount.toLocaleString('en-IN')}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                  {new Date(record.dueDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <StatusBadge status={record.status} />
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                  <div className="flex items-center justify-center space-x-2">
                    <select
                      value={record.status}
                      onChange={(e) => onStatusChange(record.feeId, e.target.value as FeeStatus)}
                      className="block w-24 pl-2 pr-7 py-1 text-xs border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 rounded-md"
                      aria-label={`Update status for ${record.studentName}`}
                    >
                      <option value={FeeStatus.Pending}>Pending</option>
                      <option value={FeeStatus.Notified}>Notified</option>
                      <option value={FeeStatus.Paid}>Paid</option>
                    </select>
                    <button
                      onClick={() => onEditRecord(record)}
                      title="Edit fee details"
                      aria-label={`Edit fee details for ${record.studentName}`}
                      className="inline-flex items-center p-1.5 border border-transparent text-xs font-medium rounded-md text-gray-700 bg-gray-200 hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
                    >
                        <PencilIcon className="h-4 w-4" />
                    </button>
                     {record.status === FeeStatus.Pending && (
                       <button
                         onClick={() => onSendSingleReminder(record.feeId)}
                         disabled={sendingReminderId === record.feeId}
                         title="Send reminder now"
                         aria-label={`Send reminder for ${record.studentName}`}
                         className="inline-flex items-center p-1.5 border border-transparent text-xs font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-gray-400 disabled:cursor-wait"
                       >
                         {sendingReminderId === record.feeId ? (
                            <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                         ) : (
                            <SendIcon className="h-4 w-4" />
                         )}
                       </button>
                    )}
                    <button
                      onClick={() => onPrepareWhatsAppMessage(record)}
                      disabled={!isGeminiEnabled}
                      title={isGeminiEnabled ? "Generate & Send via WhatsApp" : "Gemini API key not configured"}
                      aria-label={`Generate and send WhatsApp for ${record.studentName}`}
                      className="inline-flex items-center p-1.5 border border-transparent text-xs font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
                    >
                      <WhatsAppIcon className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default FeeStatusTable;