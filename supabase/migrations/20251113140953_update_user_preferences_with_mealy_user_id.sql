/*
  # Update user_preferences Function for mealy_user_id Schema

  1. Changes
    - Drop old update_user_preferences function that used user_id
    - Create new function that uses mealy_user_id to reference mealy_users.id
    - Update UPSERT to use mealy_user_id instead of user_id
    - Maintain all existing functionality (country in mealy_users, preferences in user_preferences)
  
  2. Schema Compatibility
    - user_preferences.mealy_user_id references mealy_users.id
    - mealy_users.auth_user_id references auth.users.id
    - Function maintains SECURITY DEFINER for RLS bypass
  
  3. Security
    - Validates authenticated user via auth.uid()
    - Uses SECURITY DEFINER to handle operations
    - All RLS policies remain intact
*/

-- Drop the existing function
DROP FUNCTION IF EXISTS update_user_preferences(text, text, text[], text[], text);

-- Create updated function using mealy_user_id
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
  v_mealy_user_id uuid;
  v_country text;
  v_diet_type text;
  v_allergies text[];
  v_cuisine_preferences text[];
  v_signup_reason text;
  v_created_at timestamptz;
  v_updated_at timestamptz;
BEGIN
  -- Get the mealy_user_id from mealy_users for the authenticated user
  SELECT id INTO v_mealy_user_id
  FROM mealy_users
  WHERE auth_user_id = auth.uid();

  IF v_mealy_user_id IS NULL THEN
    RAISE EXCEPTION 'User profile not found. Please complete signup first.';
  END IF;

  -- Update country in mealy_users if provided
  IF p_country IS NOT NULL THEN
    UPDATE mealy_users
    SET country = p_country
    WHERE id = v_mealy_user_id;
  END IF;

  -- Upsert into user_preferences using mealy_user_id
  INSERT INTO user_preferences (
    mealy_user_id,
    diet_type,
    allergies,
    cuisine_preferences,
    signup_reason
  )
  VALUES (
    v_mealy_user_id,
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

  -- Get country from mealy_users
  SELECT mealy_users.country INTO v_country
  FROM mealy_users
  WHERE mealy_users.id = v_mealy_user_id;

  -- Return single row with all preference data
  RETURN QUERY SELECT 
    v_mealy_user_id,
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
COMMENT ON FUNCTION update_user_preferences IS 'Creates or updates user preferences using mealy_user_id. Country is stored in mealy_users, other preferences in user_preferences table.';