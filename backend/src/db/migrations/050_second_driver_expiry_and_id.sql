-- 050_second_driver_expiry_and_id.sql
-- Adds national ID, national ID expiry, and license expiry fields for the second/additional driver on rental contracts.

ALTER TABLE rental_contracts
  ADD COLUMN IF NOT EXISTS second_driver_national_id TEXT,
  ADD COLUMN IF NOT EXISTS second_driver_national_id_expiry TEXT,
  ADD COLUMN IF NOT EXISTS second_driver_license_expiry TEXT;
