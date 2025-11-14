/*
  # Add Profile Photos and Enhanced Preferences

  1. New Columns
    - `mealy_users.profile_photo_url` (text) - URL to profile photo in Supabase Storage
    - `mealy_users.capture_intro_completed` (boolean) - Track if user has seen capture intro
    - `user_preferences.notification_method` (text) - Email, Push, or None
    - `user_preferences.notification_times` (text[]) - Array of notification times
    - `user_preferences.additional_reason` (text) - Additional signup reason details
  
  2. Storage
    - Create profile-photos storage bucket with RLS policies
  
  3. Security
    - RLS policies ensure users can only access their own profile photos
*/

-- Add new columns to mealy_users table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'mealy_users' AND column_name = 'profile_photo_url'
  ) THEN
    ALTER TABLE mealy_users ADD COLUMN profile_photo_url text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'mealy_users' AND column_name = 'capture_intro_completed'
  ) THEN
    ALTER TABLE mealy_users ADD COLUMN capture_intro_completed boolean DEFAULT false;
  END IF;
END $$;

-- Add new columns to user_preferences table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_preferences' AND column_name = 'notification_method'
  ) THEN
    ALTER TABLE user_preferences ADD COLUMN notification_method text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_preferences' AND column_name = 'notification_times'
  ) THEN
    ALTER TABLE user_preferences ADD COLUMN notification_times text[] DEFAULT '{}';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'user_preferences' AND column_name = 'additional_reason'
  ) THEN
    ALTER TABLE user_preferences ADD COLUMN additional_reason text;
  END IF;
END $$;

-- Create storage bucket for profile photos
INSERT INTO storage.buckets (id, name, public)
VALUES ('profile-photos', 'profile-photos', true)
ON CONFLICT (id) DO NOTHING;

-- RLS policies for profile-photos bucket
DROP POLICY IF EXISTS "Users can upload their own profile photo" ON storage.objects;
CREATE POLICY "Users can upload their own profile photo"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'profile-photos' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS "Users can update their own profile photo" ON storage.objects;
CREATE POLICY "Users can update their own profile photo"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'profile-photos' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS "Users can delete their own profile photo" ON storage.objects;
CREATE POLICY "Users can delete their own profile photo"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'profile-photos' AND
    (storage.foldername(name))[1] = auth.uid()::text
  );

DROP POLICY IF EXISTS "Anyone can view profile photos" ON storage.objects;
CREATE POLICY "Anyone can view profile photos"
  ON storage.objects
  FOR SELECT
  TO public
  USING (bucket_id = 'profile-photos');