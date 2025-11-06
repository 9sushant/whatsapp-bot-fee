// types.ts

export enum FeeStatus {
  Pending = 'Pending',
  Paid = 'Paid',
  Notified = 'Notified',
}

export interface Parent {
  id: string;
  name: string;
  whatsappNumber: string;
}

export interface Student {
  id: string;
  name: string;
  class: string;
  parentId: string;
}

export interface Fee {
  id: string;
  studentId: string;
  amount: number;
  dueDate: string;
  status: FeeStatus;
}

export interface FeeRecord {
  feeId: string;
  studentId: string;
  studentName: string;
  parentName: string;
  parentWhatsapp: string;
  amount: number;
  dueDate: string;
  status: FeeStatus;
  class: string;
}
