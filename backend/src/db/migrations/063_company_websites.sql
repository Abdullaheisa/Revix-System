CREATE TABLE IF NOT EXISTS company_websites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL UNIQUE REFERENCES companies(id) ON DELETE CASCADE,
  site_slug TEXT NOT NULL UNIQUE,
  custom_domain TEXT UNIQUE NULL,
  is_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  hero_title_ar TEXT NULL,
  hero_title_en TEXT NULL,
  hero_subtitle_ar TEXT NULL,
  hero_subtitle_en TEXT NULL,
  whatsapp_phone TEXT NULL,
  support_email TEXT NULL,
  social_instagram TEXT NULL,
  social_facebook TEXT NULL,
  social_x TEXT NULL,
  default_locale TEXT NOT NULL DEFAULT 'ar' CHECK (default_locale IN ('ar', 'en')),
  include_local_partners BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_company_websites_slug ON company_websites (LOWER(site_slug));
CREATE INDEX IF NOT EXISTS idx_company_websites_domain ON company_websites (LOWER(custom_domain)) WHERE custom_domain IS NOT NULL;

CREATE TABLE IF NOT EXISTS storefront_customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  website_id UUID NOT NULL REFERENCES company_websites(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NULL,
  password_hash TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'disabled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (website_id, email)
);

CREATE INDEX IF NOT EXISTS idx_storefront_customers_website_email
  ON storefront_customers (website_id, LOWER(email));

CREATE TABLE IF NOT EXISTS storefront_customer_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID NOT NULL REFERENCES storefront_customers(id) ON DELETE CASCADE,
  website_id UUID NOT NULL REFERENCES company_websites(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  revoked_at TIMESTAMPTZ NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_storefront_sessions_token_hash
  ON storefront_customer_sessions (token_hash)
  WHERE revoked_at IS NULL;

ALTER TABLE reservations
  ADD COLUMN IF NOT EXISTS storefront_website_id UUID NULL REFERENCES company_websites(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS storefront_customer_id UUID NULL REFERENCES storefront_customers(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_reservations_storefront_customer
  ON reservations (storefront_website_id, storefront_customer_id)
  WHERE storefront_customer_id IS NOT NULL;
