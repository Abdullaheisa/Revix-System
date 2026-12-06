-- 060_drop_bank_opening_balance.sql
ALTER TABLE finance_bank_accounts DROP COLUMN IF EXISTS opening_balance;
