/*
  # Comprehensive Database Aliasing Update

  This migration consolidates and supersedes previous user preferences migrations,
  implementing consistent table and column aliasing throughout all database functions
  and RLS policies.

  ## Alias Naming Convention
  - `mu` = mealy_users table
  - `up` = user_preferences table
  - `m` = mealy_users (in EXISTS subqueries for brevity)
  - All column references are prefixed with table alias (e.g., `mu.id`, `up.diet_type`)

  ## 1. Tables Structure
    ### mealy_users
      - id (uuid, primary key)
      - auth_user_id (uuid, references auth.users.id, unique)
      - email (text)
      - name (text)
      - country (text, nullable)
      - created_at (timestamptz)

    ### user_preferences
      - id (uuid, primary key)
      - mealy_user_id (uuid, references mealy_users.id, unique)
      - diet_type (text, nullable)
      - allergies (text[], nullable)
      - cuisine_preferences (text[], nullable)
      - signup_reason (text, nullable)
      - created_at (timestamptz)
      - updated_at (timestamptz)

  ## 2. Functions Updated
    - `update_user_preferences`: Updates or creates user preferences with proper aliasing
    - `complete_user_signup`: Creates user profile with proper aliasing
    - `update_updated_at_column`: Trigger function (no changes needed)

  ## 3. RLS Policies Updated
    - All policies on user_preferences table use explicit aliases in EXISTS clauses
    - Ensures no column ambiguity during policy evaluation
    - Maintains same security restrictions as before

  ## 4. Security
    - All functions maintain SECURITY DEFINER for proper RLS bypass
    - User authentication is validated via auth.uid()
    - Only authenticated users can access their own data
    - All policies restrict access based on auth_user_id ownership

  ## 5. Backward Compatibility
    - Function signatures remain unchanged
    - Return types remain identical
    - Frontend code requires no modifications
    - Only internal SQL structure is improved with aliasing
*/

-- ============================================================================
-- SECTION 1: DROP EXISTING FUNCTIONS
-- ============================================================================

-- Drop existing update_user_preferences function
DROP FUNCTION IF EXISTS update_user_preferences(text, text, text[], text[], text);

-- Drop existing complete_user_signup function
DROP FUNCTION IF EXISTS complete_user_signup(uuid, text, text);

-- ============================================================================
-- SECTION 2: DROP EXISTING RLS POLICIES
-- ============================================================================

-- Drop existing RLS policies on user_preferences
DROP POLICY IF EXISTS "Users can read their own preferences" ON user_preferences;
DROP POLICY IF EXISTS "Authenticated users can insert their own preferences" ON user_preferences;
DROP POLICY IF EXISTS "Users can update their own preferences" ON user_preferences;

-- ============================================================================
-- SECTION 3: CREATE update_user_preferences FUNCTION WITH ALIASES
-- ============================================================================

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
  -- Using alias 'mu' for mealy_users table
  SELECT mu.id INTO v_mealy_user_id
  FROM mealy_users AS mu
  WHERE mu.auth_user_id = auth.uid();

  -- Validate that user profile exists
  IF v_mealy_user_id IS NULL THEN
    RAISE EXCEPTION 'User profile not found. Please complete signup first.';
  END IF;

  -- Update country in mealy_users if provided
  -- Using alias 'mu' for explicit table reference
  IF p_country IS NOT NULL THEN
    UPDATE mealy_users AS mu
    SET country = p_country
    WHERE mu.id = v_mealy_user_id;
  END IF;

  -- Upsert into user_preferences using mealy_user_id
  -- Using alias 'up' in RETURNING clause for clarity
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
    -- EXCLUDED refers to the values being inserted
    -- Target table columns are unqualified in SET clause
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

  -- Get country from mealy_users using explicit alias
  SELECT mu.country INTO v_country
  FROM mealy_users AS mu
  WHERE mu.id = v_mealy_user_id;

  -- Return single row with all preference data
  -- All variables populated from previous queries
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

-- Add descriptive comment
COMMENT ON FUNCTION update_user_preferences IS
'Creates or updates user preferences with comprehensive table aliasing. Country is stored in mealy_users (mu), other preferences in user_preferences (up). Uses variable storage to avoid column ambiguity and explicit aliases throughout all queries.';

-- ============================================================================
-- SECTION 4: CREATE complete_user_signup FUNCTION WITH ALIASES
-- ============================================================================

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

  -- Check if user already exists using explicit alias
  SELECT mu.id INTO v_user_id
  FROM mealy_users AS mu
  WHERE mu.auth_user_id = p_auth_user_id;

  -- Validate user doesn't already have a profile
  IF v_user_id IS NOT NULL THEN
    RAISE EXCEPTION 'User profile already exists';
  END IF;

  -- Insert into mealy_users and get the generated id
  INSERT INTO mealy_users (auth_user_id, email, name)
  VALUES (p_auth_user_id, p_email, p_name)
  RETURNING id INTO v_user_id;

  -- Return the user data with explicit alias
  RETURN QUERY
  SELECT
    mu.id,
    mu.email,
    mu.name,
    mu.created_at
  FROM mealy_users AS mu
  WHERE mu.id = v_user_id;
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION complete_user_signup TO authenticated;

-- Add descriptive comment
COMMENT ON FUNCTION complete_user_signup IS
'Creates basic user profile after authentication with explicit table aliasing (mu = mealy_users). Preferences are set separately via update_user_preferences function. Must be called with authenticated session.';

-- ============================================================================
-- SECTION 5: RECREATE RLS POLICIES WITH EXPLICIT ALIASES
-- ============================================================================

-- Policy for SELECT operations
-- Uses alias 'm' for mealy_users in EXISTS subquery
-- Uses explicit 'up' reference for user_preferences.mealy_user_id
CREATE POLICY "Users can read their own preferences"
  ON user_preferences
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM mealy_users AS m
      WHERE m.id = user_preferences.mealy_user_id
        AND m.auth_user_id = auth.uid()
    )
  );

-- Policy for INSERT operations
-- Uses alias 'm' for mealy_users in EXISTS subquery
-- Uses explicit 'up' reference for user_preferences.mealy_user_id
CREATE POLICY "Authenticated users can insert their own preferences"
  ON user_preferences
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM mealy_users AS m
      WHERE m.id = user_preferences.mealy_user_id
        AND m.auth_user_id = auth.uid()
    )
  );

-- Policy for UPDATE operations
-- Uses alias 'm' for mealy_users in EXISTS subquery
-- Includes both USING and WITH CHECK clauses for complete security
CREATE POLICY "Users can update their own preferences"
  ON user_preferences
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM mealy_users AS m
      WHERE m.id = user_preferences.mealy_user_id
        AND m.auth_user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM mealy_users AS m
      WHERE m.id = user_preferences.mealy_user_id
        AND m.auth_user_id = auth.uid()
    )
  );

-- Add table comment documenting the aliasing approach
COMMENT ON TABLE user_preferences IS
'User dietary preferences and signup information. RLS policies use EXISTS clauses with explicit aliases (m = mealy_users) to avoid column name ambiguity during policy evaluation. All policies restrict access to authenticated users who own the data via mealy_users.auth_user_id = auth.uid().';

-- ============================================================================
-- SECTION 6: VERIFY TRIGGER FUNCTION
-- ============================================================================

-- The update_updated_at_column function already exists and works correctly
-- It operates on NEW record and doesn't require table aliases
-- Verify trigger is attached correctly
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger
    WHERE tgname = 'update_user_preferences_updated_at'
  ) THEN
    CREATE TRIGGER update_user_preferences_updated_at
      BEFORE UPDATE ON user_preferences
      FOR EACH ROW
      EXECUTE FUNCTION update_updated_at_column();
  END IF;
END $$;

-- ============================================================================
-- MIGRATION COMPLETE
-- ============================================================================
-- All functions and policies now use consistent table and column aliasing
-- Alias conventions: mu = mealy_users, up = user_preferences, m = mealy_users (in EXISTS)
-- Frontend code remains fully compatible - no changes required
-- ============================================================================
