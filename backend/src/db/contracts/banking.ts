export type BankAccountType = "bank" | "credit_card";

export interface FinanceBankAccountRecord {
  id: string;
  companyId: string;
  branchId: string | null;
  accountType: BankAccountType;
  accountName: string;
  accountCode: string | null;
  currency: string;
  accountNumber: string | null;
  bankName: string | null;
  bankIdentifierCode: string | null;
  description: string | null;
  isPrimary: boolean;
  isActive: boolean;
  createdByUserId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateFinanceBankAccountInput {
  companyId: string;
  branchId?: string | null;
  accountType: BankAccountType;
  accountName: string;
  accountCode?: string | null;
  currency: string;
  accountNumber?: string | null;
  bankName?: string | null;
  bankIdentifierCode?: string | null;
  description?: string | null;
  isPrimary?: boolean;
  createdByUserId?: string | null;
}

export interface UpdateFinanceBankAccountInput {
  accountType?: BankAccountType;
  accountName?: string;
  accountCode?: string | null;
  currency?: string;
  accountNumber?: string | null;
  bankName?: string | null;
  bankIdentifierCode?: string | null;
  description?: string | null;
  isPrimary?: boolean;
  isActive?: boolean;
}

export interface BankingOverviewPoint {
  date: string;
  cashInHand: number;
  bankBalance: number;
}

export interface BankingOverviewResult {
  currency: string;
  cashInHand: number;
  bankBalance: number;
  days: number;
  series: BankingOverviewPoint[];
}
