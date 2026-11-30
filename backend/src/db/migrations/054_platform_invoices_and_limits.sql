-- 054_platform_invoices_and_limits.sql
-- Platform Owner Console v2: Invoices & Per-Company Resource Limits (nullable = unlimited)

CREATE TABLE IF NOT EXISTS platform_invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_number TEXT NOT NULL UNIQUE,
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  amount NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
  currency TEXT NOT NULL DEFAULT 'KWD',
  period_months INTEGER NOT NULL DEFAULT 1 CHECK (period_months > 0),
  status TEXT NOT NULL DEFAULT 'pending', -- pending | paid | overdue | void
  due_date DATE NOT NULL,
  paid_at TIMESTAMPTZ,
  payment_id UUID REFERENCES platform_company_payments(id) ON DELETE SET NULL,
  notes TEXT,
  created_by_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_platform_invoices_company
  ON platform_invoices (company_id, created_at DESC);

CREATE TABLE IF NOT EXISTS company_resource_limits (
  company_id UUID PRIMARY KEY REFERENCES companies(id) ON DELETE CASCADE,
  max_branches INTEGER CHECK (max_branches IS NULL OR max_branches >= 0),
  max_vehicles INTEGER CHECK (max_vehicles IS NULL OR max_vehicles >= 0),
  max_users INTEGER CHECK (max_users IS NULL OR max_users >= 0),
  max_storage_mb INTEGER CHECK (max_storage_mb IS NULL OR max_storage_mb >= 0),
  max_api_requests_monthly INTEGER CHECK (max_api_requests_monthly IS NULL OR max_api_requests_monthly >= 0),
  notes TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
