-- 052_partner_api_key_email.sql
-- Adds optional partner_email column to partner_api_keys.

ALTER TABLE partner_api_keys
  ADD COLUMN IF NOT EXISTS partner_email TEXT NULL;
