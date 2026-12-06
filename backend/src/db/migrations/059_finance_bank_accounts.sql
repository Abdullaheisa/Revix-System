-- 059_finance_bank_accounts.sql
-- Stores company bank accounts and credit cards for Finance -> Banking.

CREATE TABLE IF NOT EXISTS finance_bank_accounts (
  id UUID PRIMARY KEY,
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  branch_id UUID REFERENCES branches(id) ON DELETE SET NULL,
  account_type VARCHAR(24) NOT NULL CHECK (account_type IN ('bank', 'credit_card')),
  account_name VARCHAR(160) NOT NULL,
  account_code VARCHAR(40),
  currency VARCHAR(10) NOT NULL DEFAULT 'EGP',
  account_number VARCHAR(80),
  bank_name VARCHAR(160),
  bank_identifier_code VARCHAR(80),
  description TEXT,
  is_primary BOOLEAN NOT NULL DEFAULT FALSE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  opening_balance NUMERIC(14, 2) NOT NULL DEFAULT 0,
  created_by_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_finance_bank_accounts_company_id
  ON finance_bank_accounts (company_id, is_primary DESC, created_at DESC);

CREATE UNIQUE INDEX IF NOT EXISTS idx_finance_bank_accounts_single_primary
  ON finance_bank_accounts (company_id)
  WHERE is_primary = TRUE;
