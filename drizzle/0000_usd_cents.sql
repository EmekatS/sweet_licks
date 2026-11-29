BEGIN;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_name = 'products' AND column_name = 'price_kobo'
  ) AND NOT EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_name = 'products' AND column_name = 'price_cents'
  ) THEN
    ALTER TABLE products RENAME COLUMN price_kobo TO price_cents;
  END IF;

  IF EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'total_kobo'
  ) AND NOT EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'total_cents'
  ) THEN
    ALTER TABLE orders RENAME COLUMN total_kobo TO total_cents;
  END IF;

  IF EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_name = 'order_items'
      AND column_name = 'unit_price_kobo_snapshot'
  ) AND NOT EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_name = 'order_items'
      AND column_name = 'unit_price_cents_snapshot'
  ) THEN
    ALTER TABLE order_items
      RENAME COLUMN unit_price_kobo_snapshot TO unit_price_cents_snapshot;
  END IF;
END $$;

COMMIT;
