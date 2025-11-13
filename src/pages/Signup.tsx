import { useState, FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';

interface FormData {
  name: string;
  email: string;
  password: string;
}

interface SignupState {
  loading: boolean;
  error: string | null;
}

export default function Signup() {
  const [formData, setFormData] = useState<FormData>({
    name: '',
    email: '',
    password: '',
  });
  const [signupState, setSignupState] = useState<SignupState>({
    loading: false,
    error: null,
  });
  const navigate = useNavigate();

  const updateFormData = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setSignupState((prev) => ({ ...prev, error: null }));
  };

  const validateForm = (): boolean => {
    setSignupState((prev) => ({ ...prev, error: null }));

    if (!formData.name.trim()) {
      setSignupState((prev) => ({ ...prev, error: 'Name is required' }));
      return false;
    }
    if (!formData.email.trim()) {
      setSignupState((prev) => ({ ...prev, error: 'Email is required' }));
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setSignupState((prev) => ({ ...prev, error: 'Please enter a valid email address' }));
      return false;
    }
    if (formData.password.length < 6) {
      setSignupState((prev) => ({ ...prev, error: 'Password must be at least 6 characters long' }));
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setSignupState((prev) => ({ ...prev, error: null, loading: true }));

    try {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          data: {
            name: formData.name,
          },
        },
      });

      console.log('Signup response:', { authData, authError });

      if (authError) {
        console.error('Auth error:', authError);
        setSignupState((prev) => ({
          ...prev,
          error: authError.message,
          loading: false
        }));
        return;
      }

      if (!authData.user) {
        console.error('No user in auth response');
        setSignupState((prev) => ({
          ...prev,
          error: 'Failed to create account. Please try again.',
          loading: false
        }));
        return;
      }

      console.log('User created:', authData.user.id);
      console.log('Session status:', authData.session ? 'Session established' : 'No session');

      if (!authData.session) {
        console.error('No session created during signup');
        setSignupState((prev) => ({
          ...prev,
          error: 'Failed to establish session. Please try logging in.',
          loading: false
        }));
        return;
      }

      console.log('Creating user profile for:', authData.user.id);

      const { data: profileData, error: profileError } = await supabase.rpc(
        'complete_user_signup',
        {
          p_auth_user_id: authData.user.id,
          p_email: formData.email,
          p_name: formData.name,
        }
      );

      console.log('Profile creation response:', { profileData, profileError });

      if (profileError) {
        console.error('Profile creation error:', profileError);

        if (profileError.message?.includes('already exists')) {
          setSignupState((prev) => ({
            ...prev,
            error: 'An account with this email already exists. Please try logging in.',
            loading: false
          }));
        } else if (profileError.message?.includes('Unauthorized')) {
          console.error('Unauthorized error - checking current session state');
          const { data: currentSession } = await supabase.auth.getSession();
          console.log('Current session during error:', currentSession);
          setSignupState((prev) => ({
            ...prev,
            error: 'Session error. Please try logging in with your new account.',
            loading: false
          }));
        } else {
          setSignupState((prev) => ({
            ...prev,
            error: `Failed to create profile: ${profileError.message}. Please try logging in.`,
            loading: false
          }));
        }
        return;
      }

      if (!profileData || profileData.length === 0) {
        console.error('Profile creation returned no data');
        setSignupState((prev) => ({
          ...prev,
          error: 'Failed to create profile. Please try logging in.',
          loading: false
        }));
        return;
      }

      console.log('Signup completed successfully, navigating to preferences');
      setSignupState((prev) => ({ ...prev, loading: false }));
      navigate('/preferences');
    } catch (err) {
      console.error('Unexpected error during signup:', err);
      setSignupState((prev) => ({
        ...prev,
        error: 'An unexpected error occurred. Please try again.',
        loading: false
      }));
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md px-4">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Join Mealy</h1>
          <p className="mt-2 text-sm text-gray-600">
            Already have an account?{' '}
            <Link to="/login" className="font-medium text-[var(--accent)] hover:opacity-90">
              Sign in
            </Link>
          </p>
        </div>

        <div className="bg-white py-8 px-4 shadow-lg sm:rounded-lg sm:px-10">
          <form onSubmit={handleSubmit}>
            {signupState.error && (
              <div className="mb-6 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm">
                {signupState.error}
              </div>
            )}

            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-gray-900 text-center">
                Create Your Account
              </h2>

              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                  Name <span className="text-red-500">*</span>
                </label>
                <div className="mt-1">
                  <input
                    id="name"
                    name="name"
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => updateFormData('name', e.target.value)}
                    className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-[var(--accent)] focus:border-[var(--accent)]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                  Email address <span className="text-red-500">*</span>
                </label>
                <div className="mt-1">
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={formData.email}
                    onChange={(e) => updateFormData('email', e.target.value)}
                    className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-[var(--accent)] focus:border-[var(--accent)]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                  Password <span className="text-red-500">*</span>
                </label>
                <div className="mt-1">
                  <input
                    id="password"
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    required
                    value={formData.password}
                    onChange={(e) => updateFormData('password', e.target.value)}
                    className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-[var(--accent)] focus:border-[var(--accent)]"
                  />
                </div>
                <p className="mt-2 text-sm text-gray-500">Must be at least 6 characters</p>
              </div>
            </div>

            <div className="mt-8">
              <button
                type="submit"
                disabled={signupState.loading}
                className="w-full py-2 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-[var(--accent)] hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[var(--accent)] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {signupState.loading ? 'Creating account...' : 'Create Account'}
              </button>
            </div>
          </form>

          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">Or</span>
              </div>
            </div>

            <div className="mt-6">
              <Link
                to="/"
                className="w-full inline-flex justify-center py-2 px-4 border border-gray-300 rounded-lg shadow-sm bg-white text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Back to home
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
