/*
  # Fix RLS Policy Column Ambiguity Using EXISTS Clauses
  
  ## Problem
  The current RLS policies on user_preferences use the pattern:
  `mealy_user_id IN (SELECT mealy_users.id FROM mealy_users WHERE mealy_users.auth_user_id = auth.uid())`
  
  When the update_user_preferences function performs INSERT/UPDATE operations, PostgreSQL's
  query planner evaluates the RLS policies and encounters ambiguity because:
  - The INSERT/UPDATE statement references user_preferences.mealy_user_id
  - The RLS policy subquery references mealy_users in its FROM clause
  - Both contexts are visible during policy evaluation, causing "column reference 'mealy_user_id' is ambiguous"
  
  ## Solution
  Replace IN clauses with EXISTS clauses that use explicit correlation. This provides:
  - Clear scope boundaries between the main query and subquery
  - Explicit binding of each column reference to its source table
  - No ambiguity during policy evaluation
  
  ## Changes
  1. Drop all existing RLS policies on user_preferences
  2. Recreate policies using EXISTS with explicit correlation
  3. Use table aliases to make column references unambiguous
  4. Maintain identical security restrictions
  
  ## Security
  - All policies continue to restrict access to authenticated users only
  - Users can only access their own data (via auth.uid() check)
  - Same authorization logic, just different syntax
  - No changes to what data users can access
*/

-- Drop existing RLS policies
DROP POLICY IF EXISTS "Users can read their own preferences" ON user_preferences;
DROP POLICY IF EXISTS "Authenticated users can insert their own preferences" ON user_preferences;
DROP POLICY IF EXISTS "Users can update their own preferences" ON user_preferences;

-- Recreate RLS policies using EXISTS with explicit correlation to eliminate ambiguity
CREATE POLICY "Users can read their own preferences"
  ON user_preferences
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 
      FROM mealy_users m 
      WHERE m.id = user_preferences.mealy_user_id 
        AND m.auth_user_id = auth.uid()
    )
  );

CREATE POLICY "Authenticated users can insert their own preferences"
  ON user_preferences
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 
      FROM mealy_users m 
      WHERE m.id = user_preferences.mealy_user_id 
        AND m.auth_user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update their own preferences"
  ON user_preferences
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 
      FROM mealy_users m 
      WHERE m.id = user_preferences.mealy_user_id 
        AND m.auth_user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 
      FROM mealy_users m 
      WHERE m.id = user_preferences.mealy_user_id 
        AND m.auth_user_id = auth.uid()
    )
  );

-- Add comment documenting the fix
COMMENT ON TABLE user_preferences IS 'User dietary preferences and signup information. RLS policies use EXISTS clauses with explicit correlation to avoid column name ambiguity during policy evaluation.';
