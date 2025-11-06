import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { getFeeRecords, sendFeeReminders, updateFeeStatus, updateFeeRecord, updateMultipleFeeStatuses } from '../services/feeService';
import { generatePersonalizedMessage } from '../services/geminiService';
import { FeeStatus, type FeeRecord } from '../types';
import FeeStatusTable from './FeeStatusTable';
import FilterControls from './FilterControls';
import EditFeeModal from './EditFeeModal';
import BulkActions from './BulkActions';
import { WhatsAppIcon } from './icons/WhatsAppIcon';

const MessageModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onConfirmSend: () => void;
  message: string;
  isLoading: boolean;
  record: FeeRecord | null;
}> = ({ isOpen, onClose, onConfirmSend, message, isLoading, record }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-lg mx-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
          AI-Generated WhatsApp Message
        </h3>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
          For {record?.studentName} (Parent: {record?.parentName})
        </p>
        <div className="bg-gray-100 dark:bg-gray-700 p-4 rounded-md min-h-[150px]">
          {isLoading ? (
            <div className="flex items-center justify-center h-full">
              <p className="text-gray-500 dark:text-gray-400 animate-pulse">Generating message...</p>
            </div>
          ) : (
            <p className="text-gray-800 dark:text-gray-200 whitespace-pre-wrap">{message}</p>
          )}
        </div>
        <div className="mt-6 flex justify-end space-x-3">
            <button
                onClick={onClose}
                className="px-4 py-2 bg-gray-200 dark:bg-gray-600 text-gray-800 dark:text-gray-200 rounded-md hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors"
            >
                Cancel
            </button>
            <button
                onClick={() => {
                    navigator.clipboard.writeText(message);
                    alert("Message copied to clipboard!");
                }}
                disabled={isLoading}
                className="px-4 py-2 bg-brand-600 text-white rounded-md hover:bg-brand-700 disabled:bg-brand-300 transition-colors"
            >
                Copy Message
            </button>
            <button
                onClick={onConfirmSend}
                disabled={isLoading}
                className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-green-300 transition-colors"
            >
                <WhatsAppIcon className="h-5 w-5" />
                Send
            </button>
        </div>
      </div>
    </div>
  );
};


const Dashboard: React.FC = () => {
  const [feeRecords, setFeeRecords] = useState<FeeRecord[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSending, setIsSending] = useState<boolean>(false);
  const [notification, setNotification] = useState<string | null>(null);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMessage, setModalMessage] = useState('');
  const [isGeneratingMessage, setIsGeneratingMessage] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<FeeRecord | null>(null);

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [recordToEdit, setRecordToEdit] = useState<FeeRecord | null>(null);
  const [isSavingFee, setIsSavingFee] = useState(false);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<FeeStatus | 'All'>('All');

  const [sendingReminderId, setSendingReminderId] = useState<string | null>(null);
  const [selectedFeeIds, setSelectedFeeIds] = useState<string[]>([]);
  const [isBulkUpdating, setIsBulkUpdating] = useState<boolean>(false);


  const isGeminiEnabled = !!process.env.API_KEY;

  const fetchRecords = useCallback(async () => {
    setIsLoading(true);
    const records = await getFeeRecords();
    setFeeRecords(records);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    fetchRecords();
  }, [fetchRecords]);

  const showNotification = (message: string) => {
    setNotification(message);
    setTimeout(() => setNotification(null), 5000);
  };

  const handleSendReminders = async () => {
    setIsSending(true);
    const pendingFeeIds = feeRecords
      .filter(record => record.status === FeeStatus.Pending)
      .map(record => record.feeId);
    
    if (pendingFeeIds.length === 0) {
      showNotification("No pending fees to send reminders for.");
      setIsSending(false);
      return;
    }

    const result = await sendFeeReminders(pendingFeeIds);

    if (result.success) {
      setFeeRecords(prevRecords =>
        prevRecords.map(record =>
          result.updatedFeeIds.includes(record.feeId)
            ? { ...record, status: FeeStatus.Notified }
            : record
        )
      );
      showNotification(`Successfully sent ${result.updatedFeeIds.length} reminders.`);
    } else {
      showNotification("Failed to send reminders. Please try again.");
    }
    
    setIsSending(false);
  };

  const handleSendSingleReminder = async (feeId: string) => {
    setSendingReminderId(feeId);
    const result = await sendFeeReminders([feeId]);
    if (result.success && result.updatedFeeIds.includes(feeId)) {
        setFeeRecords(prevRecords =>
            prevRecords.map(record =>
                record.feeId === feeId
                    ? { ...record, status: FeeStatus.Notified }
                    : record
            )
        );
        showNotification(`Successfully sent reminder for ${feeRecords.find(r => r.feeId === feeId)?.studentName}.`);
    } else {
        showNotification(`Failed to send reminder for fee record.`);
    }
    setSendingReminderId(null);
  };

  const handlePrepareWhatsAppMessage = async (record: FeeRecord) => {
    setSelectedRecord(record);
    setIsModalOpen(true);
    setIsGeneratingMessage(true);
    const message = await generatePersonalizedMessage(record);
    setModalMessage(message);
    setIsGeneratingMessage(false);
  };
  
  const handleStatusChange = async (feeId: string, newStatus: FeeStatus) => {
    const originalStatus = feeRecords.find(r => r.feeId === feeId)?.status;
    if (originalStatus === newStatus) return;
    
    // Optimistic update
    setFeeRecords(prevRecords =>
      prevRecords.map(record =>
        record.feeId === feeId
          ? { ...record, status: newStatus }
          : record
      )
    );

    const result = await updateFeeStatus(feeId, newStatus);
    
    if (!result.success) {
      // Revert on failure
      setFeeRecords(prevRecords =>
        prevRecords.map(record =>
          record.feeId === feeId
            ? { ...record, status: originalStatus || record.status }
            : record
        )
      );
      showNotification(`Failed to update status for record ${feeId}.`);
    }
  };

  const handleEditRecord = (record: FeeRecord) => {
    setRecordToEdit(record);
    setIsEditModalOpen(true);
  };

  const handleCloseEditModal = () => {
    setIsEditModalOpen(false);
    setRecordToEdit(null);
  };

  const handleSaveFee = async (feeId: string, updates: { amount: number, dueDate: string }) => {
    setIsSavingFee(true);
    const result = await updateFeeRecord(feeId, updates);
    if (result.success && result.updatedRecord) {
        setFeeRecords(prevRecords =>
            prevRecords.map(record =>
                record.feeId === feeId ? result.updatedRecord! : record
            )
        );
        showNotification(`Successfully updated record for ${result.updatedRecord.studentName}.`);
        handleCloseEditModal();
    } else {
        showNotification(`Failed to update fee record.`);
    }
    setIsSavingFee(false);
  };

  const filteredRecords = useMemo(() => {
    return feeRecords.filter(record => {
      const searchTermLower = searchTerm.toLowerCase();
      const matchesSearch =
        record.studentName.toLowerCase().includes(searchTermLower) ||
        record.parentName.toLowerCase().includes(searchTermLower);
      
      const matchesStatus =
        statusFilter === 'All' || record.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [feeRecords, searchTerm, statusFilter]);

  const closeMessageModal = () => {
    setIsModalOpen(false);
    setModalMessage('');
    setSelectedRecord(null);
  }

  const handleConfirmSend = () => {
    if (!selectedRecord || !modalMessage) return;

    const phoneNumber = selectedRecord.parentWhatsapp.replace(/[^0-9]/g, '');
    const encodedMessage = encodeURIComponent(modalMessage);
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodedMessage}`;

    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    
    if (selectedRecord.status !== FeeStatus.Paid) {
      handleStatusChange(selectedRecord.feeId, FeeStatus.Notified);
      showNotification(`WhatsApp opened for ${selectedRecord.studentName}. Status updated to Notified.`);
    } else {
      showNotification(`WhatsApp opened for ${selectedRecord.studentName}.`);
    }

    closeMessageModal();
  };

  const handleSelectRecord = (feeId: string, isSelected: boolean) => {
    setSelectedFeeIds(prev =>
      isSelected ? [...prev, feeId] : prev.filter(id => id !== feeId)
    );
  };

  const handleSelectAll = (isSelected: boolean) => {
    if (isSelected) {
      setSelectedFeeIds(filteredRecords.map(r => r.feeId));
    } else {
      setSelectedFeeIds([]);
    }
  };
  
  const handleBulkStatusUpdate = async (newStatus: FeeStatus) => {
    setIsBulkUpdating(true);
    const result = await updateMultipleFeeStatuses(selectedFeeIds, newStatus);
    if (result.success) {
        setFeeRecords(prevRecords =>
            prevRecords.map(record =>
                result.updatedFeeIds.includes(record.feeId)
                    ? { ...record, status: newStatus }
                    : record
            )
        );
        showNotification(`Successfully updated ${result.updatedFeeIds.length} records to "${newStatus}".`);
        setSelectedFeeIds([]);
    } else {
        showNotification(`Failed to update records. Please try again.`);
    }
    setIsBulkUpdating(false);
  };


  const pendingCount = feeRecords.filter(r => r.status === FeeStatus.Pending).length;

  useEffect(() => {
    // Clear selection when filters change to avoid confusion
    setSelectedFeeIds([]);
  }, [searchTerm, statusFilter]);

  return (
    <div className="max-w-7xl mx-auto">
        <MessageModal
            isOpen={isModalOpen}
            onClose={closeMessageModal}
            onConfirmSend={handleConfirmSend}
            message={modalMessage}
            isLoading={isGeneratingMessage}
            record={selectedRecord}
        />
        <EditFeeModal
            isOpen={isEditModalOpen}
            onClose={handleCloseEditModal}
            onSave={handleSaveFee}
            record={recordToEdit}
            isSaving={isSavingFee}
        />
      <div className="bg-white dark:bg-gray-800 shadow-lg rounded-xl p-6 mb-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Fee Status Overview</h2>
            <p className="mt-1 text-gray-600 dark:text-gray-300">
              Manage and send fee reminders to parents.
            </p>
          </div>
          <div className="mt-4 md:mt-0 flex-shrink-0">
            <button
              onClick={handleSendReminders}
              disabled={isSending || pendingCount === 0}
              className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-brand-600 hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-500 disabled:bg-brand-300 disabled:cursor-not-allowed transition-all duration-150"
            >
              {isSending ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Sending...
                </>
              ) : (
                `Send ${pendingCount} Pending Reminders`
              )}
            </button>
          </div>
        </div>
        {notification && (
            <div className="mt-4 p-3 rounded-md bg-green-50 dark:bg-green-900 border border-green-300 dark:border-green-700">
              <p className="text-sm font-medium text-green-800 dark:text-green-200">{notification}</p>
            </div>
        )}
      </div>

      <FilterControls
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        totalRecords={feeRecords.length}
        filteredRecordsCount={filteredRecords.length}
      />

      {selectedFeeIds.length > 0 && (
        <BulkActions
          selectedCount={selectedFeeIds.length}
          onBulkUpdate={handleBulkStatusUpdate}
          onClearSelection={() => setSelectedFeeIds([])}
          isUpdating={isBulkUpdating}
        />
      )}

      <FeeStatusTable 
        records={filteredRecords} 
        isLoading={isLoading}
        onPrepareWhatsAppMessage={handlePrepareWhatsAppMessage}
        onStatusChange={handleStatusChange}
        onEditRecord={handleEditRecord}
        onSendSingleReminder={handleSendSingleReminder}
        sendingReminderId={sendingReminderId}
        isGeminiEnabled={isGeminiEnabled}
        selectedFeeIds={selectedFeeIds}
        onSelectRecord={handleSelectRecord}
        onSelectAll={handleSelectAll}
        />
    </div>
  );
};

export default Dashboard;