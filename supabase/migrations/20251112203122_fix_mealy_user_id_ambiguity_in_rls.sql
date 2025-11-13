/*
  # Fix Column Ambiguity in RLS Policies for user_preferences
  
  1. Problem
    - The `update_user_preferences` function performs a JOIN between `user_preferences` and `mealy_users`
    - RLS policies on `user_preferences` use a subquery that references `mealy_users`
    - When PostgreSQL evaluates the RLS policy during the JOIN, it encounters ambiguity
    - The subquery `SELECT mealy_users.id FROM mealy_users WHERE mealy_users.auth_user_id = auth.uid()`
      can see columns from BOTH the policy's context AND the JOIN's context
    - This creates "column reference 'mealy_user_id' is ambiguous" error
  
  2. Solution
    - Restructure the function to avoid JOIN in the RETURN QUERY section
    - Instead of returning via JOIN, use variables to build the result
    - Fetch data separately and construct the return row without any JOIN
    - This completely eliminates the ambiguity issue
  
  3. Changes
    - Drop and recreate `update_user_preferences` function
    - Use DECLARE variables for all return fields
    - Capture INSERT...RETURNING into variables
    - Fetch country separately
    - Build result without JOIN
  
  4. Security
    - Maintains SECURITY DEFINER to properly handle RLS
    - Same authentication and authorization logic
    - All security checks preserved
*/

-- Drop the existing function
DROP FUNCTION IF EXISTS update_user_preferences(text, text, text[], text[], text);

-- Create function that avoids JOIN to eliminate ambiguity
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

  -- Get country from mealy_users separately (no JOIN, no ambiguity)
  SELECT mealy_users.country INTO v_country
  FROM mealy_users
  WHERE mealy_users.id = v_user_id;

  -- Return single row constructed from variables (completely avoids JOIN ambiguity)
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

-- Add comment
COMMENT ON FUNCTION update_user_preferences IS 'Creates or updates user preferences. Avoids JOINs in RETURN QUERY to prevent RLS policy ambiguity issues.';
