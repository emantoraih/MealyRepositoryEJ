/*
  # Fix user_id Ambiguity Using Subquery Approach
  
  1. Problem
    - RLS policies on user_preferences use unqualified "user_id" references
    - When function's RETURN QUERY joins user_preferences with mealy_users
    - The RLS policy evaluation creates ambiguity about which user_id to use
    - Even with SECURITY DEFINER, the column resolution is ambiguous
  
  2. Solution
    - Use a subquery to get the country separately instead of JOIN
    - This eliminates the JOIN in the main SELECT
    - Removes any possibility of user_id ambiguity
    - Cleaner query structure
  
  3. Changes
    - Replace JOIN with scalar subquery for country field
    - Simplify the RETURN QUERY to only query user_preferences
    - Get country via correlated subquery
  
  4. Security
    - Maintains SECURITY DEFINER to bypass RLS
    - Same authentication and ownership checks
*/

-- Drop the existing function
DROP FUNCTION IF EXISTS update_user_preferences(text, text, text[], text[], text);

-- Recreate function without JOIN in RETURN QUERY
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

  -- Return the preferences data with country from subquery
  RETURN QUERY
  SELECT 
    up.user_id,
    (SELECT mu.country FROM mealy_users mu WHERE mu.id = up.user_id) AS country,
    up.diet_type,
    up.allergies,
    up.cuisine_preferences,
    up.signup_reason,
    up.created_at,
    up.updated_at
  FROM user_preferences up
  WHERE up.user_id = v_user_id;
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION update_user_preferences TO authenticated;

-- Add comment to document the function
COMMENT ON FUNCTION update_user_preferences IS 'Creates or updates user preferences. Country is stored in mealy_users, other preferences in user_preferences. Must be called with authenticated session.';