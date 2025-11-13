/*
  # Rename user_preferences.user_id to mealy_user_id
  
  1. Problem
    - Both `user_preferences` and `mealy_users` tables have columns named `user_id`
    - RLS policies use unqualified `user_id` references in subqueries
    - When functions perform JOINs between these tables, PostgreSQL cannot determine which `user_id` is referenced
    - This causes "column reference 'user_id' is ambiguous" errors
  
  2. Solution
    - Rename `user_preferences.user_id` to `mealy_user_id` for clarity
    - This makes it explicit that the column references the `mealy_users` table
    - Eliminates any possibility of column name ambiguity
  
  3. Changes
    - Drop foreign key constraint (will be recreated with new column name)
    - Drop unique constraint on user_id
    - Rename column from user_id to mealy_user_id
    - Recreate foreign key constraint with new column name
    - Recreate unique constraint with new column name
    - Drop and recreate all RLS policies with new column name
    - Drop and recreate the update_user_preferences function with new column name
  
  4. Security
    - All RLS policies updated to reference mealy_user_id
    - Same security restrictions maintained
    - Authentication and authorization logic unchanged
*/

-- Step 1: Drop the foreign key constraint
ALTER TABLE user_preferences 
DROP CONSTRAINT IF EXISTS user_preferences_user_id_fkey;

-- Step 2: Drop the unique constraint
ALTER TABLE user_preferences 
DROP CONSTRAINT IF EXISTS user_preferences_user_id_key;

-- Step 3: Rename the column
ALTER TABLE user_preferences 
RENAME COLUMN user_id TO mealy_user_id;

-- Step 4: Recreate the unique constraint with new column name
ALTER TABLE user_preferences 
ADD CONSTRAINT user_preferences_mealy_user_id_key UNIQUE (mealy_user_id);

-- Step 5: Recreate the foreign key constraint with new column name
ALTER TABLE user_preferences 
ADD CONSTRAINT user_preferences_mealy_user_id_fkey 
FOREIGN KEY (mealy_user_id) 
REFERENCES mealy_users(id) 
ON DELETE CASCADE;

-- Step 6: Drop existing RLS policies
DROP POLICY IF EXISTS "Users can read their own preferences" ON user_preferences;
DROP POLICY IF EXISTS "Authenticated users can insert their own preferences" ON user_preferences;
DROP POLICY IF EXISTS "Users can update their own preferences" ON user_preferences;

-- Step 7: Recreate RLS policies with new column name
CREATE POLICY "Users can read their own preferences"
  ON user_preferences
  FOR SELECT
  TO authenticated
  USING (
    mealy_user_id IN (
      SELECT mealy_users.id 
      FROM mealy_users 
      WHERE mealy_users.auth_user_id = auth.uid()
    )
  );

CREATE POLICY "Authenticated users can insert their own preferences"
  ON user_preferences
  FOR INSERT
  TO authenticated
  WITH CHECK (
    mealy_user_id IN (
      SELECT mealy_users.id 
      FROM mealy_users 
      WHERE mealy_users.auth_user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update their own preferences"
  ON user_preferences
  FOR UPDATE
  TO authenticated
  USING (
    mealy_user_id IN (
      SELECT mealy_users.id 
      FROM mealy_users 
      WHERE mealy_users.auth_user_id = auth.uid()
    )
  )
  WITH CHECK (
    mealy_user_id IN (
      SELECT mealy_users.id 
      FROM mealy_users 
      WHERE mealy_users.auth_user_id = auth.uid()
    )
  );

-- Step 8: Drop and recreate update_user_preferences function with new column name
DROP FUNCTION IF EXISTS update_user_preferences(text, text, text[], text[], text);

CREATE OR REPLACE FUNCTION update_user_preferences(
  p_country text DEFAULT NULL,
  p_diet_type text DEFAULT NULL,
  p_allergies text[] DEFAULT '{}',
  p_cuisine_preferences text[] DEFAULT '{}',
  p_signup_reason text DEFAULT NULL
)
RETURNS TABLE (
  mealy_user_id uuid,
  country text,
  diet_type text,
  allergies text[],
  cuisine_preferences text[],
  signup_reason text,
  created_at timestamptz,
  updated_at timestamptz
)
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
DECLARE
  v_user_id uuid;
BEGIN
  -- Get the user_id from mealy_users for the authenticated user
  SELECT id INTO v_user_id
  FROM mealy_users
  WHERE auth_user_id = auth.uid();

  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'User profile not found. Please complete signup first.';
  END IF;

  -- Update country in mealy_users if provided
  IF p_country IS NOT NULL THEN
    UPDATE mealy_users
    SET country = p_country
    WHERE id = v_user_id;
  END IF;

  -- Upsert into user_preferences
  INSERT INTO user_preferences (
    mealy_user_id,
    diet_type,
    allergies,
    cuisine_preferences,
    signup_reason
  )
  VALUES (
    v_user_id,
    p_diet_type,
    p_allergies,
    p_cuisine_preferences,
    p_signup_reason
  )
  ON CONFLICT (mealy_user_id)
  DO UPDATE SET
    diet_type = COALESCE(EXCLUDED.diet_type, user_preferences.diet_type),
    allergies = COALESCE(EXCLUDED.allergies, user_preferences.allergies),
    cuisine_preferences = COALESCE(EXCLUDED.cuisine_preferences, user_preferences.cuisine_preferences),
    signup_reason = COALESCE(EXCLUDED.signup_reason, user_preferences.signup_reason),
    updated_at = now();

  -- Return the preferences data joined with country from mealy_users
  RETURN QUERY
  SELECT 
    up.mealy_user_id,
    mu.country,
    up.diet_type,
    up.allergies,
    up.cuisine_preferences,
    up.signup_reason,
    up.created_at,
    up.updated_at
  FROM user_preferences up
  JOIN mealy_users mu ON mu.id = up.mealy_user_id
  WHERE up.mealy_user_id = v_user_id;
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION update_user_preferences TO authenticated;

-- Add comment to document the function
COMMENT ON FUNCTION update_user_preferences IS 'Creates or updates user preferences. Country is stored in mealy_users, other preferences in user_preferences. Column renamed to mealy_user_id to avoid ambiguity.';
