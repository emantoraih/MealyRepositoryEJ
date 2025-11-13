/*
  # Create Update User Preferences Function

  1. New Function
    - `update_user_preferences` - Handles creation or update of user preferences
    - Takes preference data as parameters
    - Returns the updated/created preferences
    - Uses upsert (INSERT ... ON CONFLICT ... UPDATE) to handle both create and update cases

  2. Security
    - Function runs with SECURITY DEFINER to bypass RLS during upsert
    - Validates that the authenticated user owns the user_id being updated
    - Only accessible to authenticated users

  3. Benefits
    - Allows preferences to be set after initial signup
    - Supports updating preferences later
    - Ensures data consistency
    - Simplifies client-side preference management
*/

-- Create function to handle user preferences upsert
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

  -- Upsert into user_preferences
  INSERT INTO user_preferences (
    user_id,
    country,
    diet_type,
    allergies,
    cuisine_preferences,
    signup_reason
  )
  VALUES (
    v_user_id,
    p_country,
    p_diet_type,
    p_allergies,
    p_cuisine_preferences,
    p_signup_reason
  )
  ON CONFLICT (user_id)
  DO UPDATE SET
    country = COALESCE(EXCLUDED.country, user_preferences.country),
    diet_type = COALESCE(EXCLUDED.diet_type, user_preferences.diet_type),
    allergies = COALESCE(EXCLUDED.allergies, user_preferences.allergies),
    cuisine_preferences = COALESCE(EXCLUDED.cuisine_preferences, user_preferences.cuisine_preferences),
    signup_reason = COALESCE(EXCLUDED.signup_reason, user_preferences.signup_reason),
    updated_at = now();

  -- Return the preferences data
  RETURN QUERY
  SELECT 
    user_preferences.user_id,
    user_preferences.country,
    user_preferences.diet_type,
    user_preferences.allergies,
    user_preferences.cuisine_preferences,
    user_preferences.signup_reason,
    user_preferences.created_at,
    user_preferences.updated_at
  FROM user_preferences
  WHERE user_preferences.user_id = v_user_id;
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION update_user_preferences TO authenticated;

-- Add comment to document the function
COMMENT ON FUNCTION update_user_preferences IS 'Creates or updates user preferences. Must be called with authenticated session. Uses upsert to handle both create and update cases.';