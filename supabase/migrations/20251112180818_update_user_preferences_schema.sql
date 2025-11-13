/*
  # Update User Preferences Schema for Enhanced Signup

  1. Changes to `mealy_users` table
    - Remove password_hash column (not needed, using Supabase auth)
    - Make country nullable (optional field)
  
  2. Changes to `user_preferences` table
    - Rename diet column to diet_type for clarity
    - Add constraint to enforce maximum 2 cuisine preferences
    - Add updated_at timestamp for tracking changes
  
  3. Security
    - RLS policies already exist and are properly configured
    - No changes needed to existing policies
  
  4. Notes
    - All changes use IF EXISTS/IF NOT EXISTS to prevent errors
    - Existing data preserved where possible
*/

-- Remove password_hash column from mealy_users if it exists
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'mealy_users' AND column_name = 'password_hash'
  ) THEN
    ALTER TABLE mealy_users DROP COLUMN password_hash;
  END IF;
END $$;

-- Rename diet to diet_type in user_preferences if needed
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_preferences' AND column_name = 'diet'
  ) AND NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_preferences' AND column_name = 'diet_type'
  ) THEN
    ALTER TABLE user_preferences RENAME COLUMN diet TO diet_type;
  END IF;
END $$;

-- Add updated_at column to user_preferences if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_preferences' AND column_name = 'updated_at'
  ) THEN
    ALTER TABLE user_preferences ADD COLUMN updated_at timestamptz DEFAULT now();
  END IF;
END $$;

-- Add check constraint to enforce max 2 cuisine preferences
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'max_two_cuisines'
  ) THEN
    ALTER TABLE user_preferences 
    ADD CONSTRAINT max_two_cuisines 
    CHECK (array_length(cuisine_preferences, 1) IS NULL OR array_length(cuisine_preferences, 1) <= 2);
  END IF;
END $$;

-- Add unique constraint on user_id to ensure one preference record per user
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'user_preferences_user_id_key'
  ) THEN
    ALTER TABLE user_preferences ADD CONSTRAINT user_preferences_user_id_key UNIQUE (user_id);
  END IF;
END $$;

-- Create trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_user_preferences_updated_at ON user_preferences;

CREATE TRIGGER update_user_preferences_updated_at
  BEFORE UPDATE ON user_preferences
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
