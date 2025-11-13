/*
  # Fix update_user_preferences Function to Store Country in mealy_users
  
  1. Changes
    - Drop and recreate `update_user_preferences` function
    - Remove country from user_preferences INSERT/UPDATE operations
    - Add country update to mealy_users table instead
    - Update return value to join with mealy_users to include country
  
  2. Data Model
    - country: stored in mealy_users (user profile data)
    - diet_type, allergies, cuisine_preferences, signup_reason: stored in user_preferences (preference data)
  
  3. Security
    - Maintains SECURITY DEFINER to bypass RLS during operations
    - Validates that authenticated user owns the data being updated
    - Only accessible to authenticated users
  
  4. Notes
    - Function now updates both mealy_users and user_preferences tables
    - Both updates happen in a single transaction for data consistency
    - Country field is properly stored as a user profile attribute
*/

-- Drop the existing function
DROP FUNCTION IF EXISTS update_user_preferences(text, text, text[], text[], text);

-- Recreate function with country updating mealy_users instead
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
    diet_type = COALESCE(EXCLUDED.diet_type, user_preferences.diet_type),
    allergies = COALESCE(EXCLUDED.allergies, user_preferences.allergies),
    cuisine_preferences = COALESCE(EXCLUDED.cuisine_preferences, user_preferences.cuisine_preferences),
    signup_reason = COALESCE(EXCLUDED.signup_reason, user_preferences.signup_reason),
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