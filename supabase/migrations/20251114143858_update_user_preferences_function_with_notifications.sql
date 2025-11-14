/*
  # Update user preferences function with notification settings

  1. Changes
    - Update update_user_preferences RPC function to include notification_method, notification_times, and additional_reason parameters
    - Function now handles all preference fields including new notification settings
  
  2. Security
    - Function maintains authentication checks
    - Only allows users to update their own preferences
*/

CREATE OR REPLACE FUNCTION update_user_preferences(
  p_country text DEFAULT NULL,
  p_diet_type text DEFAULT NULL,
  p_allergies text[] DEFAULT '{}',
  p_cuisine_preferences text[] DEFAULT '{}',
  p_signup_reason text DEFAULT NULL,
  p_notification_method text DEFAULT NULL,
  p_notification_times text[] DEFAULT '{}',
  p_additional_reason text DEFAULT NULL
)
RETURNS TABLE(success boolean, message text) AS $$
DECLARE
  v_mealy_user_id uuid;
  v_user_pref_id uuid;
BEGIN
  SELECT mu.id INTO v_mealy_user_id
  FROM mealy_users mu
  WHERE mu.auth_user_id = auth.uid();

  IF v_mealy_user_id IS NULL THEN
    RETURN QUERY SELECT false, 'User not found';
    RETURN;
  END IF;

  SELECT up.id INTO v_user_pref_id
  FROM user_preferences up
  WHERE up.mealy_user_id = v_mealy_user_id;

  IF v_user_pref_id IS NULL THEN
    INSERT INTO user_preferences (
      mealy_user_id,
      country,
      diet_type,
      allergies,
      cuisine_preferences,
      signup_reason,
      notification_method,
      notification_times,
      additional_reason
    ) VALUES (
      v_mealy_user_id,
      p_country,
      p_diet_type,
      p_allergies,
      p_cuisine_preferences,
      p_signup_reason,
      p_notification_method,
      p_notification_times,
      p_additional_reason
    );
  ELSE
    UPDATE user_preferences up SET
      country = COALESCE(p_country, up.country),
      diet_type = COALESCE(p_diet_type, up.diet_type),
      allergies = CASE WHEN array_length(p_allergies, 1) > 0 THEN p_allergies ELSE up.allergies END,
      cuisine_preferences = CASE WHEN array_length(p_cuisine_preferences, 1) > 0 THEN p_cuisine_preferences ELSE up.cuisine_preferences END,
      signup_reason = COALESCE(p_signup_reason, up.signup_reason),
      notification_method = COALESCE(p_notification_method, up.notification_method),
      notification_times = CASE WHEN array_length(p_notification_times, 1) > 0 THEN p_notification_times ELSE up.notification_times END,
      additional_reason = COALESCE(p_additional_reason, up.additional_reason)
    WHERE up.mealy_user_id = v_mealy_user_id;
  END IF;

  RETURN QUERY SELECT true, 'Preferences updated successfully';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;