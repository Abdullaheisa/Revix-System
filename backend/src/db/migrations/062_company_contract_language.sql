ALTER TABLE companies
  ADD COLUMN IF NOT EXISTS contract_language TEXT NOT NULL DEFAULT 'ar'
  CHECK (contract_language IN ('ar', 'en'));
