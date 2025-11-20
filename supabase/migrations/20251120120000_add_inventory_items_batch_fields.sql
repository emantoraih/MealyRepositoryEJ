/*
  # Add Batch Tracking Fields to Inventory Items Table

  This migration adds fields needed for expandable batch tracking feature:
  - storageLocation: Where the item is stored (refrigerator, freezer, pantry, counter)
  - purchaseLocation: Store name where item was purchased
  - purchaseAddress: Physical address of purchase location
  - purchaseLat/purchaseLng: GPS coordinates of purchase location
  - isLeftover: Whether this item is leftover from a meal
  - leftoverFromMealId: Reference to the meal this leftover came from
  - servingsRemaining: Number of servings remaining (for leftovers)
  
  Also adds dateAcquired field for tracking when items were acquired.
*/

-- Add storageLocation field with CHECK constraint for valid values
ALTER TABLE inventory_items 
ADD COLUMN IF NOT EXISTS storage_location text 
CHECK (storage_location IS NULL OR storage_location IN ('refrigerator', 'freezer', 'pantry', 'counter'));

-- Add purchase location fields
ALTER TABLE inventory_items 
ADD COLUMN IF NOT EXISTS purchase_location text;

ALTER TABLE inventory_items 
ADD COLUMN IF NOT EXISTS purchase_address text;

-- Add GPS coordinates (using numeric/decimal for precision)
ALTER TABLE inventory_items 
ADD COLUMN IF NOT EXISTS purchase_lat numeric;

ALTER TABLE inventory_items 
ADD COLUMN IF NOT EXISTS purchase_lng numeric;

-- Add leftover tracking fields
ALTER TABLE inventory_items 
ADD COLUMN IF NOT EXISTS is_leftover boolean DEFAULT false;

-- Note: leftoverFromMealId will be uuid if mealHistory table exists, or can be added later
-- Using uuid to match existing schema pattern
ALTER TABLE inventory_items 
ADD COLUMN IF NOT EXISTS leftover_from_meal_id uuid;

-- Add servings remaining (for leftovers)
ALTER TABLE inventory_items 
ADD COLUMN IF NOT EXISTS servings_remaining numeric;

-- Add dateAcquired field
ALTER TABLE inventory_items 
ADD COLUMN IF NOT EXISTS date_acquired date;

-- Create index on storage_location for filtering
CREATE INDEX IF NOT EXISTS idx_inventory_items_storage_location ON inventory_items(storage_location);

-- Create index on date_acquired for sorting
CREATE INDEX IF NOT EXISTS idx_inventory_items_date_acquired ON inventory_items(date_acquired DESC);

-- Add comment to table for documentation
COMMENT ON COLUMN inventory_items.storage_location IS 'Where the item is stored: refrigerator, freezer, pantry, or counter';
COMMENT ON COLUMN inventory_items.purchase_location IS 'Name of store/location where item was purchased';
COMMENT ON COLUMN inventory_items.purchase_address IS 'Physical address where item was purchased';
COMMENT ON COLUMN inventory_items.purchase_lat IS 'Latitude coordinate of purchase location';
COMMENT ON COLUMN inventory_items.purchase_lng IS 'Longitude coordinate of purchase location';
COMMENT ON COLUMN inventory_items.is_leftover IS 'True if this item is leftover from a meal';
COMMENT ON COLUMN inventory_items.leftover_from_meal_id IS 'Reference to meal that generated this leftover (if applicable)';
COMMENT ON COLUMN inventory_items.servings_remaining IS 'Number of servings remaining (for leftovers)';
COMMENT ON COLUMN inventory_items.date_acquired IS 'Date when item was acquired/added to inventory';

