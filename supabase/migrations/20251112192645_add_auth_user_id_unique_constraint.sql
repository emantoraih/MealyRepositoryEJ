/*
  # Add Unique Constraint on auth_user_id

  1. Changes
    - Add unique constraint to mealy_users.auth_user_id column
    - Ensures one profile per authentication user
    - Prevents duplicate profile creation

  2. Security
    - RLS policies remain unchanged
    - This is a structural integrity improvement

  3. Notes
    - Uses IF NOT EXISTS to prevent errors if constraint already exists
    - This ensures proper linking between auth.users and mealy_users
*/

-- Add unique constraint on auth_user_id if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'mealy_users_auth_user_id_key'
    AND conrelid = 'public.mealy_users'::regclass
  ) THEN
    ALTER TABLE public.mealy_users 
    ADD CONSTRAINT mealy_users_auth_user_id_key UNIQUE (auth_user_id);
  END IF;
END $$;

-- Add index on auth_user_id for faster lookups if it doesn't exist
CREATE INDEX IF NOT EXISTS idx_mealy_users_auth_user_id ON public.mealy_users(auth_user_id);

-- Add comment to document the constraint
COMMENT ON CONSTRAINT mealy_users_auth_user_id_key ON public.mealy_users IS 'Ensures one mealy_users profile per auth user';
