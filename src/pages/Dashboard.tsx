import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { ChefHat, Calendar, BookOpen, Settings, LogOut, Sparkles } from 'lucide-react';

interface UserProfile {
  name: string;
  email: string;
}

export default function Dashboard() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const loadUserData = async () => {
      const { data: { session } } = await supabase.auth.getSession();

      if (!session) {
        navigate('/login');
        return;
      }

      const { data: profileData } = await supabase
        .from('mealy_users')
        .select('name, email')
        .eq('auth_user_id', session.user.id)
        .maybeSingle();

      if (profileData) {
        setProfile(profileData);
      }

      setLoading(false);
    };

    loadUserData();
  }, [navigate]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-600">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Welcome back, {profile?.name || 'there'}!
            </h1>
            <p className="mt-2 text-gray-600">
              Your personalized meal planning journey starts here
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-md p-6 border-2 border-transparent hover:border-blue-500 transition-all">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-blue-100 rounded-lg">
                <ChefHat className="text-blue-600" size={24} />
              </div>
              <h2 className="text-xl font-semibold text-gray-900">Today's Meal Plan</h2>
            </div>
            <p className="text-gray-600 mb-4">
              Your personalized meal suggestions based on your preferences
            </p>
            <button className="w-full py-2 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium">
              Coming Soon
            </button>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6 border-2 border-transparent hover:border-green-500 transition-all">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-green-100 rounded-lg">
                <Calendar className="text-green-600" size={24} />
              </div>
              <h2 className="text-xl font-semibold text-gray-900">Weekly Planner</h2>
            </div>
            <p className="text-gray-600 mb-4">
              Plan your meals for the entire week ahead
            </p>
            <button className="w-full py-2 px-4 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium">
              Coming Soon
            </button>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6 border-2 border-transparent hover:border-orange-500 transition-all">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-orange-100 rounded-lg">
                <BookOpen className="text-orange-600" size={24} />
              </div>
              <h2 className="text-xl font-semibold text-gray-900">Recipe Collection</h2>
            </div>
            <p className="text-gray-600 mb-4">
              Browse and save recipes that match your taste
            </p>
            <button className="w-full py-2 px-4 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors font-medium">
              Coming Soon
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-purple-100 rounded-lg">
                <Sparkles className="text-purple-600" size={24} />
              </div>
              <h2 className="text-xl font-semibold text-gray-900">Quick Actions</h2>
            </div>
            <div className="space-y-3">
              <Link
                to="/preferences"
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <span className="font-medium text-gray-900">Update Preferences</span>
                <Settings size={20} className="text-gray-500" />
              </Link>
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg opacity-50 cursor-not-allowed">
                <span className="font-medium text-gray-500">Shopping List</span>
                <span className="text-xs text-gray-400 bg-gray-200 px-2 py-1 rounded">Soon</span>
              </div>
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg opacity-50 cursor-not-allowed">
                <span className="font-medium text-gray-500">Meal History</span>
                <span className="text-xs text-gray-400 bg-gray-200 px-2 py-1 rounded">Soon</span>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg shadow-md p-6 text-white">
            <h2 className="text-2xl font-bold mb-4">Getting Started</h2>
            <p className="mb-6 text-blue-50">
              We're building something amazing for you! Soon you'll be able to:
            </p>
            <ul className="space-y-3 mb-6">
              <li className="flex items-start gap-2">
                <span className="text-2xl">🍳</span>
                <span>Get personalized meal recommendations</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-2xl">📅</span>
                <span>Plan your weekly meals effortlessly</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-2xl">🛒</span>
                <span>Generate smart shopping lists</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-2xl">❤️</span>
                <span>Discover recipes you'll love</span>
              </li>
            </ul>
            <p className="text-sm text-blue-100">
              Thank you for being an early member! We'll notify you when new features are ready.
            </p>
          </div>
        </div>

        <div className="mt-8 text-center">
          <Link
            to="/"
            className="inline-flex items-center text-sm font-medium text-gray-600 hover:text-gray-900"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
