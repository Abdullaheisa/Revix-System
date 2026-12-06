-- 056_purchase_order_finance_invoices.sql
-- Syncs every Purchase Order's Invoice directly into the Finance module (purchase_invoices + purchase_invoice_payments).

CREATE TABLE IF NOT EXISTS purchase_invoices (
  id UUID PRIMARY KEY,
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  branch_id UUID REFERENCES branches(id) ON DELETE SET NULL,
  purchase_order_id UUID NOT NULL UNIQUE REFERENCES purchase_orders(id) ON DELETE CASCADE,
  vendor_id UUID NOT NULL REFERENCES vendors(id) ON DELETE RESTRICT,
  invoice_number VARCHAR(64) NOT NULL,
  vendor_invoice_ref VARCHAR(120),
  issue_date DATE NOT NULL DEFAULT CURRENT_DATE,
  due_date DATE,
  currency VARCHAR(10) NOT NULL DEFAULT 'EGP',
  total_amount NUMERIC(14, 2) NOT NULL DEFAULT 0,
  paid_amount NUMERIC(14, 2) NOT NULL DEFAULT 0,
  remaining_amount NUMERIC(14, 2) NOT NULL DEFAULT 0,
  payment_terms_summary TEXT,
  status VARCHAR(32) NOT NULL DEFAULT 'pending_approval',
  notes TEXT,
  created_by_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_purchase_invoices_company_id
  ON purchase_invoices (company_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_purchase_invoices_vendor_id
  ON purchase_invoices (vendor_id);

CREATE TABLE IF NOT EXISTS purchase_invoice_payments (
  id UUID PRIMARY KEY,
  purchase_invoice_id UUID NOT NULL REFERENCES purchase_invoices(id) ON DELETE CASCADE,
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  amount NUMERIC(14, 2) NOT NULL CHECK (amount > 0),
  currency VARCHAR(10) NOT NULL DEFAULT 'EGP',
  payment_method VARCHAR(40) NOT NULL DEFAULT 'bank_transfer',
  reference_no VARCHAR(120),
  paid_at DATE NOT NULL DEFAULT CURRENT_DATE,
  notes TEXT,
  recorded_by_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_purchase_invoice_payments_invoice_id
  ON purchase_invoice_payments (purchase_invoice_id, paid_at DESC);

-- Backfill existing purchase_orders into purchase_invoices so all historical POs appear in Finance immediately
INSERT INTO purchase_invoices (
  id,
  company_id,
  branch_id,
  purchase_order_id,
  vendor_id,
  invoice_number,
  issue_date,
  due_date,
  currency,
  total_amount,
  paid_amount,
  remaining_amount,
  status,
  notes,
  created_by_user_id,
  created_at,
  updated_at
)
SELECT
  gen_random_uuid(),
  po.company_id,
  po.branch_id,
  po.id,
  po.vendor_id,
  'PINV-' || REPLACE(po.po_number, 'PO-', ''),
  po.order_date,
  COALESCE(po.expected_delivery_date, po.order_date + INTERVAL '30 days')::date,
  po.currency,
  po.total_amount,
  po.upfront_paid,
  po.remaining_amount,
  CASE
    WHEN po.status = 'cancelled' THEN 'cancelled'
    WHEN po.status IN ('draft', 'pending_approval') THEN 'pending_approval'
    WHEN po.remaining_amount <= 0 AND po.total_amount > 0 THEN 'paid'
    WHEN po.upfront_paid > 0 THEN 'partially_paid'
    ELSE 'unpaid'
  END,
  po.notes,
  po.created_by_user_id,
  po.created_at,
  po.updated_at
FROM purchase_orders po
WHERE NOT EXISTS (
  SELECT 1 FROM purchase_invoices pi WHERE pi.purchase_order_id = po.id
);

