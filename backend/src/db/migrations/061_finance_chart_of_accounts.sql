-- 061_finance_chart_of_accounts.sql
-- Chart of Accounts (دليل الحسابات) per company.

CREATE TABLE IF NOT EXISTS finance_chart_of_accounts (
  id UUID PRIMARY KEY,
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  account_category VARCHAR(32) NOT NULL CHECK (account_category IN ('asset', 'liability', 'equity', 'income', 'expense')),
  account_type VARCHAR(64) NOT NULL,
  account_name VARCHAR(160) NOT NULL,
  account_code VARCHAR(40),
  parent_account_id UUID REFERENCES finance_chart_of_accounts(id) ON DELETE SET NULL,
  description TEXT,
  is_sub_account BOOLEAN NOT NULL DEFAULT FALSE,
  is_watchlist BOOLEAN NOT NULL DEFAULT FALSE,
  is_system BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_by_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_finance_coa_company_id
  ON finance_chart_of_accounts (company_id, account_category, account_code, account_name);
