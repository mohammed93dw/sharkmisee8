import { Timestamp } from "firebase/firestore";

export type User = {
  id: string;
  uid: string; // Firebase Auth UID
  name: string;
  email: string;
  avatarUrl: string;
  balance: number;
  avgTransaction: number;
  transactionFrequency: number; // transactions per month
  profile: string; // for AI
};

export type Agent = {
  id:string;
  name: string;
  email: string;
  avatarUrl: string;
  balance: number;
};

export type TransactionStatus =
  | 'pending'
  | 'processing'
  | 'completed'
  | 'rejected'
  | 'flagged';

export type Transaction = {
  id: string;
  userId: string; // Firebase Auth UID
  userName: string;
  userEmail: string; // User's email
  platform: string;
  playerId: string; // The user's player ID for the platform
  agentId?: string;
  amount: number;
  status: TransactionStatus;
  receiptImageUrl?: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
};

export type Admin = {
  id: string; // Corresponds to the user's UID
  email: string;
  addedAt: Timestamp;
};

export type PaymentMethodType = 'bank_transfer' | 'cash_deposit' | 'inwi_recharge' | 'other';

export type PaymentMethod = {
    id: string;
    name: string; // e.g., "CIH Bank", "Cash Plus"
    type: PaymentMethodType;
    logoKey: string; // key from placeholder-images.json, e.g., "cihLogo"
    enabled: boolean;
    details: { // Flexible object for different details
        recipientName?: string;
        accountNumber?: string;
        reason?: string;
        recipientPhone?: string;
        instructions_v2?: string;
        conversionRates?: string[];
    };
};

export type Promotion = {
    id: string;
    title: string;
    description: string;
    bonusPercentage: number;
    active: boolean;
};
