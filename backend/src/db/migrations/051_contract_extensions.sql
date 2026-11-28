-- 051_contract_extensions.sql
-- Stores serial contract extension history per rental contract.

CREATE TABLE IF NOT EXISTS rental_contract_extensions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  contract_id UUID NOT NULL REFERENCES rental_contracts(id) ON DELETE CASCADE,
  extension_number INTEGER NOT NULL,
  start_date DATE NOT NULL,
  added_days INTEGER NOT NULL,
  end_date DATE NOT NULL,
  daily_rate NUMERIC(12,2) NOT NULL DEFAULT 0,
  extension_cost NUMERIC(12,2) NOT NULL DEFAULT 0,
  notes TEXT,
  created_by_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_contract_extension_number UNIQUE (contract_id, extension_number)
);

CREATE INDEX IF NOT EXISTS idx_rental_contract_extensions_contract
  ON rental_contract_extensions (contract_id, extension_number ASC);
