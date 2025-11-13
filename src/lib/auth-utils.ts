import { supabase } from './supabase';

export interface UserStatus {
  isAuthenticated: boolean;
  hasProfile: boolean;
  userId: string | null;
  email: string | null;
  name: string | null;
}

export async function checkUserStatus(): Promise<UserStatus> {
  try {
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();

    if (sessionError) {
      console.error('Error getting session:', sessionError);
      return {
        isAuthenticated: false,
        hasProfile: false,
        userId: null,
        email: null,
        name: null,
      };
    }

    if (!session) {
      return {
        isAuthenticated: false,
        hasProfile: false,
        userId: null,
        email: null,
        name: null,
      };
    }

    const { data: profileData, error: profileError } = await supabase
      .from('mealy_users')
      .select('id, name, email')
      .eq('auth_user_id', session.user.id)
      .maybeSingle();

    if (profileError) {
      console.error('Error checking profile:', profileError);
    }

    return {
      isAuthenticated: true,
      hasProfile: !!profileData,
      userId: session.user.id,
      email: session.user.email || null,
      name: profileData?.name || null,
    };
  } catch (err) {
    console.error('Unexpected error checking user status:', err);
    return {
      isAuthenticated: false,
      hasProfile: false,
      userId: null,
      email: null,
      name: null,
    };
  }
}

export async function requireAuth(): Promise<boolean> {
  const status = await checkUserStatus();
  return status.isAuthenticated;
}

export async function requireProfile(): Promise<boolean> {
  const status = await checkUserStatus();
  return status.isAuthenticated && status.hasProfile;
}
