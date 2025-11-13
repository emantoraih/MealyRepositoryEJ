/*
  # Create User Signup Function
  
  1. New Function
    - `complete_user_signup` - Handles atomic creation of user profile and preferences
    - Takes user data as parameters
    - Returns the created user profile
    - Ensures both mealy_users and user_preferences are created in a single transaction
  
  2. Security
    - Function runs with SECURITY DEFINER to bypass RLS during insert
    - Validates that the authenticated user matches the auth_user_id being inserted
    - Only accessible to authenticated users
  
  3. Benefits
    - Prevents race conditions between table inserts
    - Ensures data consistency
    - Simplifies client-side signup logic
*/

-- Create function to handle user signup atomically
CREATE OR REPLACE FUNCTION complete_user_signup(
  p_auth_user_id uuid,
  p_email text,
  p_name text,
  p_country text DEFAULT NULL,
  p_diet_type text DEFAULT NULL,
  p_allergies text[] DEFAULT '{}',
  p_cuisine_preferences text[] DEFAULT '{}',
  p_signup_reason text DEFAULT NULL
)
RETURNS TABLE (
  user_id uuid,
  email text,
  name text,
  country text,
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
  INSERT INTO mealy_users (auth_user_id, email, name, country)
  VALUES (p_auth_user_id, p_email, p_name, p_country)
  RETURNING id INTO v_user_id;

  -- Insert into user_preferences using the newly created user_id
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
  );

  -- Return the user data
  RETURN QUERY
  SELECT 
    mealy_users.id,
    mealy_users.email,
    mealy_users.name,
    mealy_users.country,
    mealy_users.created_at
  FROM mealy_users
  WHERE mealy_users.id = v_user_id;
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION complete_user_signup TO authenticated;

-- Add comment to document the function
COMMENT ON FUNCTION complete_user_signup IS 'Atomically creates user profile and preferences after authentication. Must be called with authenticated session.';
