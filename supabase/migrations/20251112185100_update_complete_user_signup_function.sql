/*
  # Update Complete User Signup Function

  1. Changes
    - Modify `complete_user_signup` function to only accept basic user information
    - Remove preference-related parameters (country, diet_type, allergies, cuisine_preferences, signup_reason)
    - Only create mealy_users record, not user_preferences
    - User preferences will be created separately after signup

  2. Security
    - Maintains existing SECURITY DEFINER and authentication checks
    - Still validates that authenticated user matches auth_user_id

  3. Notes
    - This allows for a two-step signup process
    - Preferences will be collected on a separate page after account creation
*/

-- Drop the existing function
DROP FUNCTION IF EXISTS complete_user_signup(uuid, text, text, text, text, text[], text[], text);

-- Create updated function with only basic parameters
CREATE OR REPLACE FUNCTION complete_user_signup(
  p_auth_user_id uuid,
  p_email text,
  p_name text
)
RETURNS TABLE (
  user_id uuid,
  email text,
  name text,
  created_at timestamptz
)
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
DECLARE
  v_user_id uuid;
BEGIN
  -- Verify the calling user matches the auth_user_id
  IF auth.uid() != p_auth_user_id THEN
    RAISE EXCEPTION 'Unauthorized: Cannot create profile for different user';
  END IF;

  -- Check if user already exists
  SELECT id INTO v_user_id
  FROM mealy_users
  WHERE auth_user_id = p_auth_user_id;

  IF v_user_id IS NOT NULL THEN
    RAISE EXCEPTION 'User profile already exists';
  END IF;

  -- Insert into mealy_users and get the generated id
  INSERT INTO mealy_users (auth_user_id, email, name)
  VALUES (p_auth_user_id, p_email, p_name)
  RETURNING id INTO v_user_id;

  -- Return the user data
  RETURN QUERY
  SELECT 
    mealy_users.id,
    mealy_users.email,
    mealy_users.name,
    mealy_users.created_at
  FROM mealy_users
  WHERE mealy_users.id = v_user_id;
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION complete_user_signup TO authenticated;

-- Add comment to document the function
COMMENT ON FUNCTION complete_user_signup IS 'Creates basic user profile after authentication. Preferences are set separately via update_user_preferences function.';