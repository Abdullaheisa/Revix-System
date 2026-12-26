ALTER TABLE company_websites
  ADD COLUMN IF NOT EXISTS apply_profit_to_own_fleet BOOLEAN NOT NULL DEFAULT TRUE,
  ADD COLUMN IF NOT EXISTS apply_profit_to_local_partners BOOLEAN NOT NULL DEFAULT TRUE;
