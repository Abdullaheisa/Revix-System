-- 055_po_item_asset_code.sql
-- Assigns a reserved sequential Asset ID (asset_code) to every Purchase Order Variant item
-- at PO creation time so that converting/receiving the item into Fleet preserves the exact Asset ID.

ALTER TABLE purchase_order_items
  ADD COLUMN IF NOT EXISTS asset_code VARCHAR(32);

-- 1. Link any already-received PO items to their existing Fleet Vehicle asset_code (by PO + VIN)
UPDATE purchase_order_items poi
SET asset_code = fv.asset_code
FROM fleet_vehicles fv
WHERE fv.purchase_order_id = poi.purchase_order_id
  AND poi.vin IS NOT NULL
  AND UPPER(TRIM(fv.vin)) = UPPER(TRIM(poi.vin))
  AND fv.asset_code IS NOT NULL
  AND poi.asset_code IS NULL;

-- 2. Backfill remaining PO items without asset_code sequentially per company after current max sequence
WITH company_max AS (
  SELECT
    c.id AS company_id,
    GREATEST(
      COALESCE((
        SELECT MAX(CAST(SUBSTRING(fv.asset_code FROM '^(?:VEH-)?([0-9]+)$') AS INTEGER))
        FROM fleet_vehicles fv
        WHERE fv.company_id = c.id
      ), 0),
      COALESCE((
        SELECT MAX(CAST(SUBSTRING(poi2.asset_code FROM '^(?:VEH-)?([0-9]+)$') AS INTEGER))
        FROM purchase_order_items poi2
        JOIN purchase_orders po2 ON po2.id = poi2.purchase_order_id
        WHERE po2.company_id = c.id
      ), 0)
    ) AS base_seq
  FROM companies c
),
numbered_missing AS (
  SELECT
    poi.id,
    LPAD(
      (cm.base_seq + ROW_NUMBER() OVER (PARTITION BY po.company_id ORDER BY po.created_at ASC, poi.created_at ASC, poi.id ASC))::text,
      4,
      '0'
    ) AS next_code
  FROM purchase_order_items poi
  JOIN purchase_orders po ON po.id = poi.purchase_order_id
  JOIN company_max cm ON cm.company_id = po.company_id
  WHERE poi.asset_code IS NULL
)
UPDATE purchase_order_items poi
SET asset_code = nm.next_code
FROM numbered_missing nm
WHERE poi.id = nm.id;

CREATE INDEX IF NOT EXISTS idx_purchase_order_items_asset_code
  ON purchase_order_items (purchase_order_id, asset_code);
