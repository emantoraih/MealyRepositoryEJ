/*
  # Create Inventory Items Table

  1. New Tables
    - `inventory_items`
      - `id` (uuid, primary key)
      - `mealy_user_id` (uuid, foreign key to mealy_users)
      - `name` (text, not null)
      - `quantity` (numeric)
      - `unit` (text)
      - `expiry_date` (date)
      - `source` (text) - voice, manual, ocr, receipt
      - `category` (text)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
  
  2. Security
    - Enable RLS on inventory_items table
    - Users can only access their own inventory items
  
  3. Indexes
    - Index on mealy_user_id for fast lookups
    - Index on expiry_date for filtering
    - Index on category for grouping
*/

CREATE TABLE IF NOT EXISTS inventory_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  mealy_user_id uuid NOT NULL REFERENCES mealy_users(id) ON DELETE CASCADE,
  name text NOT NULL,
  quantity numeric DEFAULT 1,
  unit text,
  expiry_date date,
  source text DEFAULT 'manual' CHECK (source IN ('voice', 'manual', 'ocr', 'receipt')),
  category text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE inventory_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own inventory items" ON inventory_items;
CREATE POLICY "Users can view their own inventory items"
  ON inventory_items
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM mealy_users
      WHERE mealy_users.id = inventory_items.mealy_user_id
      AND mealy_users.auth_user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Users can insert their own inventory items" ON inventory_items;
CREATE POLICY "Users can insert their own inventory items"
  ON inventory_items
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM mealy_users
      WHERE mealy_users.id = inventory_items.mealy_user_id
      AND mealy_users.auth_user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Users can update their own inventory items" ON inventory_items;
CREATE POLICY "Users can update their own inventory items"
  ON inventory_items
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM mealy_users
      WHERE mealy_users.id = inventory_items.mealy_user_id
      AND mealy_users.auth_user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM mealy_users
      WHERE mealy_users.id = inventory_items.mealy_user_id
      AND mealy_users.auth_user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Users can delete their own inventory items" ON inventory_items;
CREATE POLICY "Users can delete their own inventory items"
  ON inventory_items
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM mealy_users
      WHERE mealy_users.id = inventory_items.mealy_user_id
      AND mealy_users.auth_user_id = auth.uid()
    )
  );

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_inventory_items_mealy_user_id ON inventory_items(mealy_user_id);
CREATE INDEX IF NOT EXISTS idx_inventory_items_expiry_date ON inventory_items(expiry_date);
CREATE INDEX IF NOT EXISTS idx_inventory_items_category ON inventory_items(category);
CREATE INDEX IF NOT EXISTS idx_inventory_items_created_at ON inventory_items(created_at DESC);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_inventory_items_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for updated_at
DROP TRIGGER IF EXISTS set_inventory_items_updated_at ON inventory_items;
CREATE TRIGGER set_inventory_items_updated_at
  BEFORE UPDATE ON inventory_items
  FOR EACH ROW
  EXECUTE FUNCTION update_inventory_items_updated_at();