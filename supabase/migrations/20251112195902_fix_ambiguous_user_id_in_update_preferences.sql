/*
  # Fix Ambiguous user_id Column Reference in update_user_preferences Function
  
  1. Problem
    - The current update_user_preferences function causes "column reference 'user_id' is ambiguous" error
    - In the ON CONFLICT DO UPDATE clause, referencing "user_preferences.column_name" creates ambiguity
    - PostgreSQL cannot determine which table's columns to use in the UPDATE context
  
  2. Solution
    - Drop and recreate the function with corrected column references
    - In ON CONFLICT DO UPDATE SET, use unqualified column names for the target table
    - The target table columns are implicitly the ones being updated
    - Use EXCLUDED.column_name for the new values being inserted
  
  3. Changes
    - Remove "user_preferences." prefix from column references in DO UPDATE SET clause
    - Keep EXCLUDED.column_name references for new values
    - Keep qualified table aliases (up., mu.) in the final SELECT query
  
  4. Security
    - Maintains SECURITY DEFINER privileges
    - Validates authenticated user owns the data
    - No changes to security model
*/

-- Drop the existing function
DROP FUNCTION IF EXISTS update_user_preferences(text, text, text[], text[], text);

-- Recreate function with fixed column references
CREATE OR REPLACE FUNCTION update_user_preferences(
  p_country text DEFAULT NULL,
  p_diet_type text DEFAULT NULL,
  p_allergies text[] DEFAULT '{}',
  p_cuisine_preferences text[] DEFAULT '{}',
  p_signup_reason text DEFAULT NULL
)
RETURNS TABLE (
  user_id uuid,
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

  -- Upsert into user_preferences (without country)
  INSERT INTO user_preferences (
    user_id,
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
  ON CONFLICT (user_id)
  DO UPDATE SET
    diet_type = COALESCE(EXCLUDED.diet_type, diet_type),
    allergies = COALESCE(EXCLUDED.allergies, allergies),
    cuisine_preferences = COALESCE(EXCLUDED.cuisine_preferences, cuisine_preferences),
    signup_reason = COALESCE(EXCLUDED.signup_reason, signup_reason),
    updated_at = now();

  -- Return the preferences data joined with country from mealy_users
  RETURN QUERY
  SELECT 
    up.user_id,
    mu.country,
    up.diet_type,
    up.allergies,
    up.cuisine_preferences,
    up.signup_reason,
    up.created_at,
    up.updated_at
  FROM user_preferences up
  JOIN mealy_users mu ON mu.id = up.user_id
  WHERE up.user_id = v_user_id;
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION update_user_preferences TO authenticated;

-- Add comment to document the function
COMMENT ON FUNCTION update_user_preferences IS 'Creates or updates user preferences. Country is stored in mealy_users, other preferences in user_preferences. Must be called with authenticated session.';