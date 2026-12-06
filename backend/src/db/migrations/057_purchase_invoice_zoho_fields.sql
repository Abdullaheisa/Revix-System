-- 057_purchase_invoice_zoho_fields.sql
-- Adds tax, discount, adjustment, subject, terms, attachment, and Chart of Accounts / Banking linkage fields to purchase_invoices & purchase_invoice_payments.

ALTER TABLE purchase_invoices
  ADD COLUMN IF NOT EXISTS subject VARCHAR(255),
  ADD COLUMN IF NOT EXISTS subtotal_amount NUMERIC(14, 2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS discount_type VARCHAR(16) NOT NULL DEFAULT 'fixed',
  ADD COLUMN IF NOT EXISTS discount_value NUMERIC(14, 2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS discount_amount NUMERIC(14, 2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS tax_rate NUMERIC(6, 2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS tax_amount NUMERIC(14, 2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS adjustment_amount NUMERIC(14, 2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS adjustment_label VARCHAR(120),
  ADD COLUMN IF NOT EXISTS terms_and_conditions TEXT,
  ADD COLUMN IF NOT EXISTS attachment_name VARCHAR(255),
  ADD COLUMN IF NOT EXISTS attachment_data_url TEXT,
  ADD COLUMN IF NOT EXISTS payable_account_code VARCHAR(64),
  ADD COLUMN IF NOT EXISTS expense_account_code VARCHAR(64),
  ADD COLUMN IF NOT EXISTS adjustment_account_code VARCHAR(64);

ALTER TABLE purchase_invoice_payments
  ADD COLUMN IF NOT EXISTS bank_account_code VARCHAR(64);

-- Backfill subtotal_amount for existing rows where subtotal_amount is 0
UPDATE purchase_invoices
SET subtotal_amount = total_amount
WHERE subtotal_amount = 0 AND total_amount > 0;
