ALTER TABLE company_websites
  ADD COLUMN IF NOT EXISTS profit_margin_type TEXT NOT NULL DEFAULT 'none'
    CHECK (profit_margin_type IN ('none', 'percent', 'fixed_per_day', 'fixed_per_booking')),
  ADD COLUMN IF NOT EXISTS profit_margin_value NUMERIC(12, 3) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS booking_notification_email TEXT NULL,
  ADD COLUMN IF NOT EXISTS whatsapp_notifications_enabled BOOLEAN NOT NULL DEFAULT TRUE;

CREATE TABLE IF NOT EXISTS storefront_extras (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  website_id UUID NOT NULL REFERENCES company_websites(id) ON DELETE CASCADE,
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  name_ar TEXT NOT NULL,
  name_en TEXT NOT NULL,
  description_ar TEXT NULL,
  description_en TEXT NULL,
  pricing_type TEXT NOT NULL DEFAULT 'per_day' CHECK (pricing_type IN ('per_day', 'per_booking')),
  price NUMERIC(12, 3) NOT NULL DEFAULT 0 CHECK (price >= 0),
  max_quantity INTEGER NOT NULL DEFAULT 1 CHECK (max_quantity >= 1 AND max_quantity <= 20),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_storefront_extras_website
  ON storefront_extras (website_id, is_active, sort_order);
