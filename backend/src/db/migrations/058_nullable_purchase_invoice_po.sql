-- 058_nullable_purchase_invoice_po.sql
-- Allows creating standalone Purchase Invoices directly in Finance without requiring a Purchase Order.

ALTER TABLE purchase_invoices
  ALTER COLUMN purchase_order_id DROP NOT NULL;
