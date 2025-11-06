import { FeeStatus, type Parent, type Student, type Fee, type FeeRecord } from '../types';

let parents: Parent[] = [
  { id: 'p1', name: 'Mr. Sharma', whatsappNumber: '+919999988888' },
  { id: 'p2', name: 'Mrs. Gupta', whatsappNumber: '+919876543210' },
  { id: 'p3', name: 'Mr. Patel', whatsappNumber: '+919123456789' },
  { id: 'p4', name: 'Ms. Reddy', whatsappNumber: '+919555512345' },
];

let students: Student[] = [
  { id: 's1', name: 'Rohan Sharma', class: '5B', parentId: 'p1' },
  { id: 's2', name: 'Priya Gupta', class: '3A', parentId: 'p2' },
  { id: 's3', name: 'Ankit Patel', class: '5B', parentId: 'p3' },
  { id: 's4', name: 'Sneha Reddy', class: '8C', parentId: 'p4' },
];

let fees: Fee[] = [
  { id: 'f1', studentId: 's1', amount: 5000, dueDate: '2024-08-15', status: FeeStatus.Pending },
  { id: 'f2', studentId: 's2', amount: 4500, dueDate: '2024-08-15', status: FeeStatus.Paid },
  { id: 'f3', studentId: 's3', amount: 5000, dueDate: '2024-08-20', status: FeeStatus.Pending },
  { id: 'f4', studentId: 's4', amount: 6500, dueDate: '2024-08-10', status: FeeStatus.Notified },
];

const getFullFeeRecord = (fee: Fee): FeeRecord | null => {
    const student = students.find(s => s.id === fee.studentId);
    if (!student) return null;
    const parent = parents.find(p => p.id === student.parentId);
    if (!parent) return null;

    return {
        feeId: fee.id,
        studentId: student.id,
        studentName: student.name,
        parentName: parent.name,
        parentWhatsapp: parent.whatsappNumber,
        amount: fee.amount,
        dueDate: fee.dueDate,
        status: fee.status,
        class: student.class,
    };
};

export const getFeeRecords = async (): Promise<FeeRecord[]> => {
  console.log("Fetching fee records...");
  return new Promise(resolve => {
    setTimeout(() => {
      const records: FeeRecord[] = fees.map(fee => getFullFeeRecord(fee)).filter((r): r is FeeRecord => r !== null);
      console.log("Fee records fetched.");
      resolve(records);
    }, 500);
  });
};

export const sendFeeReminders = async (feeIds: string[]): Promise<{ success: boolean; updatedFeeIds: string[] }> => {
    console.log(`Sending reminders for ${feeIds.length} fees...`);
    return new Promise(resolve => {
        setTimeout(() => {
            const updatedIds: string[] = [];
            fees = fees.map(fee => {
                if (feeIds.includes(fee.id) && fee.status === FeeStatus.Pending) {
                    updatedIds.push(fee.id);
                    return { ...fee, status: FeeStatus.Notified };
                }
                return fee;
            });
            console.log("Reminders sent successfully.");
            resolve({ success: true, updatedFeeIds: updatedIds });
        }, 1500);
    });
};

export const updateFeeStatus = async (feeId: string, newStatus: FeeStatus): Promise<{ success: boolean; updatedFeeId: string | null }> => {
  console.log(`Updating status for fee ${feeId} to ${newStatus}...`);
  return new Promise(resolve => {
    setTimeout(() => {
      const feeIndex = fees.findIndex(f => f.id === feeId);
      if (feeIndex !== -1) {
        fees[feeIndex].status = newStatus;
        console.log(`Successfully updated fee ${feeId}.`);
        resolve({ success: true, updatedFeeId: feeId });
      } else {
        console.error(`Fee with ID ${feeId} not found.`);
        resolve({ success: false, updatedFeeId: null });
      }
    }, 300);
  });
};


export const updateFeeRecord = async (feeId: string, updates: { amount: number; dueDate: string }): Promise<{ success: boolean; updatedRecord: FeeRecord | null }> => {
    console.log(`Updating record for fee ${feeId}...`);
    return new Promise(resolve => {
        setTimeout(() => {
            const feeIndex = fees.findIndex(f => f.id === feeId);
            if (feeIndex !== -1) {
                fees[feeIndex] = { ...fees[feeIndex], ...updates };
                const updatedFullRecord = getFullFeeRecord(fees[feeIndex]);
                console.log(`Successfully updated record ${feeId}.`);
                resolve({ success: true, updatedRecord: updatedFullRecord });
            } else {
                console.error(`Fee with ID ${feeId} not found during update.`);
                resolve({ success: false, updatedRecord: null });
            }
        }, 500);
    });
};

export const updateMultipleFeeStatuses = async (feeIds: string[], newStatus: FeeStatus): Promise<{ success: boolean; updatedFeeIds: string[] }> => {
    console.log(`Bulk updating status for ${feeIds.length} fees to ${newStatus}...`);
    return new Promise(resolve => {
        setTimeout(() => {
            const updatedIds: string[] = [];
            fees = fees.map(fee => {
                if (feeIds.includes(fee.id)) {
                    updatedIds.push(fee.id);
                    return { ...fee, status: newStatus };
                }
                return fee;
            });
            console.log("Bulk update completed successfully.");
            resolve({ success: true, updatedFeeIds: updatedIds });
        }, 1000);
    });
};