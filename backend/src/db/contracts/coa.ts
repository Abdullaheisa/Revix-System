export type ChartAccountCategory =
  | "asset"
  | "liability"
  | "equity"
  | "income"
  | "expense";

export interface FinanceChartAccountRecord {
  id: string;
  companyId: string;
  accountCategory: ChartAccountCategory;
  accountType: string;
  accountName: string;
  accountCode: string | null;
  parentAccountId: string | null;
  parentAccountName: string | null;
  description: string | null;
  isSubAccount: boolean;
  isWatchlist: boolean;
  isSystem: boolean;
  isActive: boolean;
  createdByUserId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateFinanceChartAccountInput {
  companyId: string;
  accountCategory: ChartAccountCategory;
  accountType: string;
  accountName: string;
  accountCode?: string | null;
  parentAccountId?: string | null;
  description?: string | null;
  isSubAccount?: boolean;
  isWatchlist?: boolean;
  createdByUserId?: string | null;
}

export interface UpdateFinanceChartAccountInput {
  accountCategory?: ChartAccountCategory;
  accountType?: string;
  accountName?: string;
  accountCode?: string | null;
  parentAccountId?: string | null;
  description?: string | null;
  isSubAccount?: boolean;
  isWatchlist?: boolean;
  isActive?: boolean;
}

export interface ChartAccountTransactionRecord {
  id: string;
  date: string;
  entryType: "purchase_invoice" | "invoice_payable" | "invoice_adjustment" | "invoice_payment";
  referenceNumber: string;
  partyName: string | null;
  description: string | null;
  debit: number;
  credit: number;
  currency: string;
  status: string | null;
}

export interface ChartAccountDetailResult {
  account: FinanceChartAccountRecord;
  currency: string;
  closingBalance: number;
  balanceSide: "Dr" | "Cr";
  totalDebit: number;
  totalCredit: number;
  transactions: ChartAccountTransactionRecord[];
}
