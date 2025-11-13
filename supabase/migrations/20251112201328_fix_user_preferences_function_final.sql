/*
  # Fix Ambiguous user_id Error - Final Solution
  
  1. Problem Analysis
    - The user_preferences table has RLS policies that use subqueries: 
      `user_id IN (SELECT mealy_users.id FROM mealy_users WHERE mealy_users.auth_user_id = auth.uid())`
    - When the function performs a JOIN and RETURN QUERY with both tables
    - PostgreSQL evaluates RLS policies and gets confused about which `user_id` column is being referenced
    - Even with SECURITY DEFINER, the RLS policy evaluation causes ambiguity
  
  2. Solution Approach
    - Completely restructure the function to avoid JOIN in RETURN QUERY
    - Store all values in variables within the function body
    - Use the RETURNING clause from INSERT to capture user_preferences data
    - Fetch country separately with a simple SELECT
    - Build the result row manually using ROW() constructor or individual RETURN NEXT
    - This eliminates any possibility of column ambiguity during RLS evaluation
  
  3. Implementation Details
    - Use DECLARE variables for all return fields
    - Capture INSERT...RETURNING into variables
    - Fetch country into a variable
    - Return single row constructed from variables
    - No JOINs = No ambiguity
  
  4. Security
    - Maintains SECURITY DEFINER to bypass RLS during operations
    - Validates authenticated user owns the data
    - Same authentication checks as before
*/

-- Drop the existing function
DROP FUNCTION IF EXISTS update_user_preferences(text, text, text[], text[], text);

-- Create new function that avoids JOIN in RETURN QUERY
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
  v_country text;
  v_diet_type text;
  v_allergies text[];
  v_cuisine_preferences text[];
  v_signup_reason text;
  v_created_at timestamptz;
  v_updated_at timestamptz;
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

  -- Upsert into user_preferences and capture the result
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
    updated_at = now()
  RETURNING 
    user_preferences.diet_type,
    user_preferences.allergies,
    user_preferences.cuisine_preferences,
    user_preferences.signup_reason,
    user_preferences.created_at,
    user_preferences.updated_at
  INTO 
    v_diet_type,
    v_allergies,
    v_cuisine_preferences,
    v_signup_reason,
    v_created_at,
    v_updated_at;

  -- Get country from mealy_users separately
  SELECT mealy_users.country INTO v_country
  FROM mealy_users
  WHERE mealy_users.id = v_user_id;

  -- Return single row constructed from variables (no JOIN, no ambiguity)
  RETURN QUERY SELECT 
    v_user_id,
    v_country,
    v_diet_type,
    v_allergies,
    v_cuisine_preferences,
    v_signup_reason,
    v_created_at,
    v_updated_at;
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION update_user_preferences TO authenticated;

-- Add comment to document the function
COMMENT ON FUNCTION update_user_preferences IS 'Creates or updates user preferences. Country is stored in mealy_users, other preferences in user_preferences. Uses variable storage to avoid column ambiguity issues with RLS policies.';
