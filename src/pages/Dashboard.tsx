import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import PrivateNav from '../components/PrivateNav';
import { Upload, Settings, Mic, CalendarCheck, Package, ChefHat, Calendar, User } from 'lucide-react';

interface UserProfile {
  name: string;
  email: string;
  profile_photo_url: string | null;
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
        .select('name, email, profile_photo_url')
        .eq('auth_user_id', session.user.id)
        .maybeSingle();

      if (profileData) {
        setProfile(profileData);
      }

      setLoading(false);
    };

    loadUserData();
  }, [navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <PrivateNav />
        <div className="flex items-center justify-center py-12">
          <div className="text-gray-600">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <PrivateNav />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome back, {profile?.name || 'there'}!
          </h1>
          <p className="mt-2 text-gray-600">
            Let's make meal planning easy today
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-md p-6 border-2 border-transparent hover:border-[var(--accent)] transition-all hover:scale-105">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Upload className="text-blue-600" size={24} />
              </div>
              <h2 className="text-lg font-semibold text-gray-900">Profile Photo</h2>
            </div>
            {!profile?.profile_photo_url ? (
              <>
                <p className="text-gray-600 mb-4 text-sm">
                  Add a profile photo to personalize your account
                </p>
                <Link
                  to="/preferences"
                  className="block w-full py-2 px-4 bg-[var(--accent)] text-white text-center rounded-lg hover:opacity-90 transition-all font-medium text-sm"
                >
                  Upload Photo
                </Link>
              </>
            ) : (
              <>
                <div className="mb-4">
                  <img
                    src={profile.profile_photo_url}
                    alt="Profile"
                    className="w-20 h-20 rounded-full object-cover mx-auto"
                  />
                </div>
                <Link
                  to="/preferences"
                  className="block w-full py-2 px-4 bg-gray-100 text-gray-700 text-center rounded-lg hover:bg-gray-200 transition-all font-medium text-sm"
                >
                  Update Photo
                </Link>
              </>
            )}
          </div>

          <div className="bg-white rounded-lg shadow-md p-6 border-2 border-transparent hover:border-[var(--accent)] transition-all hover:scale-105">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-purple-100 rounded-lg">
                <Settings className="text-purple-600" size={24} />
              </div>
              <h2 className="text-lg font-semibold text-gray-900">Preferences</h2>
            </div>
            <p className="text-gray-600 mb-4 text-sm">
              Fine-tune your dietary preferences and notifications
            </p>
            <Link
              to="/preferences"
              className="block w-full py-2 px-4 bg-[var(--accent)] text-white text-center rounded-lg hover:opacity-90 transition-all font-medium text-sm"
            >
              Update Settings
            </Link>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6 border-2 border-transparent hover:border-[var(--accent)] transition-all hover:scale-105">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-green-100 rounded-lg">
                <Mic className="text-green-600" size={24} />
              </div>
              <h2 className="text-lg font-semibold text-gray-900">Add Food</h2>
            </div>
            <p className="text-gray-600 mb-4 text-sm">
              Voice or manually add items to your inventory
            </p>
            <Link
              to="/capture"
              className="block w-full py-2 px-4 bg-[var(--accent)] text-white text-center rounded-lg hover:opacity-90 transition-all font-medium text-sm"
            >
              Capture Now
            </Link>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6 border-2 border-transparent hover:border-[var(--accent)] transition-all hover:scale-105">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-orange-100 rounded-lg">
                <CalendarCheck className="text-orange-600" size={24} />
              </div>
              <h2 className="text-lg font-semibold text-gray-900">Meal Plan</h2>
            </div>
            <p className="text-gray-600 mb-4 text-sm">
              View your personalized daily and weekly meals
            </p>
            <Link
              to="/meal-planning"
              className="block w-full py-2 px-4 bg-[var(--accent)] text-white text-center rounded-lg hover:opacity-90 transition-all font-medium text-sm"
            >
              View Plan
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Links</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <Link
              to="/preferences"
              className="flex flex-col items-center gap-2 p-4 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Settings className="text-[var(--accent)]" size={28} />
              <span className="text-sm font-medium text-gray-700">Preferences</span>
            </Link>
            <Link
              to="/inventory"
              className="flex flex-col items-center gap-2 p-4 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Package className="text-[var(--accent)]" size={28} />
              <span className="text-sm font-medium text-gray-700">Inventory</span>
            </Link>
            <Link
              to="/capture"
              className="flex flex-col items-center gap-2 p-4 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Mic className="text-[var(--accent)]" size={28} />
              <span className="text-sm font-medium text-gray-700">Capture</span>
            </Link>
            <Link
              to="/cooking"
              className="flex flex-col items-center gap-2 p-4 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <ChefHat className="text-[var(--accent)]" size={28} />
              <span className="text-sm font-medium text-gray-700">Cooking</span>
            </Link>
            <Link
              to="/meal-planning"
              className="flex flex-col items-center gap-2 p-4 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Calendar className="text-[var(--accent)]" size={28} />
              <span className="text-sm font-medium text-gray-700">Meal Planning</span>
            </Link>
            <Link
              to="/preferences"
              className="flex flex-col items-center gap-2 p-4 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <User className="text-[var(--accent)]" size={28} />
              <span className="text-sm font-medium text-gray-700">Profile</span>
            </Link>
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-teal-600 rounded-lg shadow-md p-8 text-white">
          <h2 className="text-2xl font-bold mb-4">Getting Started with Mealy</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-semibold mb-2 text-lg">Step 1: Add Your Food</h3>
              <p className="text-green-50 text-sm">
                Use voice or manual entry to add items to your inventory. The more you add, the better your meal suggestions will be.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-2 text-lg">Step 2: Set Preferences</h3>
              <p className="text-green-50 text-sm">
                Tell us about your dietary needs, favorite cuisines, and notification preferences for a personalized experience.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-2 text-lg">Step 3: Get Meal Ideas</h3>
              <p className="text-green-50 text-sm">
                Browse cooking suggestions and meal plans tailored to what you have and what you love.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-2 text-lg">Step 4: Plan Ahead</h3>
              <p className="text-green-50 text-sm">
                Use meal planning to organize your week and never wonder what's for dinner again.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
