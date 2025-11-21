/*
  # Create Household Members Table

  1. New Table
    - `household_members`
      - `id` (uuid, primary key)
      - `mealy_user_id` (uuid, foreign key to mealy_users)
      - `name` (text, not null)
      - `type` (text) - adult, child, teen
      - `age_range` (text, nullable)
      - `diet_type` (text, nullable)
      - `allergies` (text[], nullable) - Array of strings
      - `dislikes` (text[], nullable) - Array of strings (unlimited)
      - `favorites` (text[], nullable) - Array of strings (unlimited)
      - `spice_tolerance` (text) - none, mild, medium, spicy
      - `texture_sensitivities` (text[], nullable) - Array of strings
      - `is_picky_eater` (boolean) - Default false
      - `notes` (text, nullable)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
  
  2. Security
    - Enable RLS on household_members table
    - Users can only access their own household members
  
  3. Indexes
    - Index on mealy_user_id for fast lookups
*/

CREATE TABLE IF NOT EXISTS household_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  mealy_user_id uuid NOT NULL REFERENCES mealy_users(id) ON DELETE CASCADE,
  name text NOT NULL,
  type text NOT NULL CHECK (type IN ('adult', 'child', 'teen')),
  age_range text,
  
  -- Dietary preferences
  diet_type text,
  allergies text[] DEFAULT '{}',
  dislikes text[] DEFAULT '{}',
  favorites text[] DEFAULT '{}',
  spice_tolerance text CHECK (spice_tolerance IN ('none', 'mild', 'medium', 'spicy')),
  texture_sensitivities text[] DEFAULT '{}',
  
  -- Special needs
  is_picky_eater boolean DEFAULT FALSE,
  notes text,
  
  -- Metadata
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE household_members ENABLE ROW LEVEL SECURITY;

-- RLS Policies: Users can view their own household members
DROP POLICY IF EXISTS "Users can view their own household members" ON household_members;
CREATE POLICY "Users can view their own household members"
  ON household_members
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM mealy_users
      WHERE mealy_users.id = household_members.mealy_user_id
      AND mealy_users.auth_user_id = auth.uid()
    )
  );

-- RLS Policies: Users can insert their own household members
DROP POLICY IF EXISTS "Users can insert their own household members" ON household_members;
CREATE POLICY "Users can insert their own household members"
  ON household_members
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM mealy_users
      WHERE mealy_users.id = household_members.mealy_user_id
      AND mealy_users.auth_user_id = auth.uid()
    )
  );

-- RLS Policies: Users can update their own household members
DROP POLICY IF EXISTS "Users can update their own household members" ON household_members;
CREATE POLICY "Users can update their own household members"
  ON household_members
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM mealy_users
      WHERE mealy_users.id = household_members.mealy_user_id
      AND mealy_users.auth_user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM mealy_users
      WHERE mealy_users.id = household_members.mealy_user_id
      AND mealy_users.auth_user_id = auth.uid()
    )
  );

-- RLS Policies: Users can delete their own household members
DROP POLICY IF EXISTS "Users can delete their own household members" ON household_members;
CREATE POLICY "Users can delete their own household members"
  ON household_members
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM mealy_users
      WHERE mealy_users.id = household_members.mealy_user_id
      AND mealy_users.auth_user_id = auth.uid()
    )
  );

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_household_members_mealy_user_id ON household_members(mealy_user_id);
CREATE INDEX IF NOT EXISTS idx_household_members_created_at ON household_members(created_at DESC);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_household_members_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for updated_at
DROP TRIGGER IF EXISTS set_household_members_updated_at ON household_members;
CREATE TRIGGER set_household_members_updated_at
  BEFORE UPDATE ON household_members
  FOR EACH ROW
  EXECUTE FUNCTION update_household_members_updated_at();

-- Add comments for documentation
COMMENT ON TABLE household_members IS 'Household members for each user with individual dietary preferences and restrictions';
COMMENT ON COLUMN household_members.mealy_user_id IS 'Foreign key to mealy_users table';
COMMENT ON COLUMN household_members.type IS 'Type of household member: adult, child, or teen';
COMMENT ON COLUMN household_members.allergies IS 'Array of food allergies';
COMMENT ON COLUMN household_members.dislikes IS 'Array of disliked foods (unlimited)';
COMMENT ON COLUMN household_members.favorites IS 'Array of favorite foods (unlimited)';

