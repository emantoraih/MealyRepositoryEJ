import { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import PrivateNav from '../components/PrivateNav';
import { Settings, Package, Calendar, ChefHat, ShoppingCart } from 'lucide-react';

interface UserProfile {
  name: string;
  email: string;
  profile_photo_url: string | null;
}

export default function Dashboard() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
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

  const handlePhotoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setUploadingPhoto(true);
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        navigate('/login');
        return;
      }

      // Upload to Supabase Storage
      const fileExt = file.name.split('.').pop();
      const fileName = `${session.user.id}/${Date.now()}.${fileExt}`;
      const filePath = `profile-photos/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('profile-photos')
        .upload(filePath, file, { upsert: true });

      if (uploadError) {
        console.error('Upload error:', uploadError);
        return;
      }

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('profile-photos')
        .getPublicUrl(filePath);

      // Update profile_photo_url in mealy_users table
      const { error: updateError } = await supabase
        .from('mealy_users')
        .update({ profile_photo_url: publicUrl })
        .eq('auth_user_id', session.user.id);

      if (updateError) {
        console.error('Update error:', updateError);
        return;
      }

      // Update local state
      setProfile((prev) => prev ? { ...prev, profile_photo_url: publicUrl } : null);
    } catch (error) {
      console.error('Error uploading photo:', error);
    } finally {
      setUploadingPhoto(false);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const getInitials = (name: string | null | undefined) => {
    if (!name) return 'U';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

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
        <div className="mb-8 flex flex-col md:flex-row md:justify-between md:items-start gap-6">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
              Welcome back, {profile?.name || 'there'}!
            </h1>
            <p className="mt-2 text-xl md:text-2xl font-medium text-gray-600">
              Let's make meal planning easy today
            </p>
          </div>
          
          {/* Profile Photo Section */}
          <div className="flex flex-col items-center md:items-end">
            {profile?.profile_photo_url ? (
              <img
                src={profile.profile_photo_url}
                alt="Profile"
                className="w-[120px] h-[120px] rounded-full object-cover mb-3 border-2 border-gray-200"
              />
            ) : (
              <div className="w-[120px] h-[120px] rounded-full bg-[#10B981] flex items-center justify-center mb-3 border-2 border-gray-200">
                <span className="text-white text-4xl font-bold">
                  {getInitials(profile?.name)}
                </span>
              </div>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
              className="hidden"
              id="profile-photo-upload"
            />
            <label
              htmlFor="profile-photo-upload"
              className="px-4 py-2 bg-[#10B981] text-white rounded-lg font-medium text-sm cursor-pointer hover:bg-[#059669] transition-colors duration-300"
            >
              {uploadingPhoto ? 'Uploading...' : 'Update Photo'}
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-5 mb-4">
          {/* Inventory Card */}
          <Link
            to="/inventory"
            className="group bg-white rounded-xl shadow-[0_2px_4px_rgba(0,0,0,0.1)] p-6 text-center transition-all duration-300 ease-in-out cursor-pointer border border-transparent hover:border-[3px] hover:border-[#10B981]"
          >
            <div className="flex justify-center mb-4">
              <div className="w-20 h-20 rounded-full bg-[#10B981] flex items-center justify-center transition-none">
                <Package className="text-white transition-none" size={48} />
              </div>
            </div>
            <h2 className="text-xl font-semibold text-[#1F2937] mb-3">Inventory</h2>
            <p className="text-gray-700 text-sm mb-4 min-h-[60px]">
              Track items in your fridge and pantry. Monitor expiration dates and get alerts.
            </p>
            <div className="w-full py-2 px-4 bg-[#10B981] text-white rounded-lg font-medium text-sm transition-colors duration-300 pointer-events-none">
              Manage Inventory
            </div>
          </Link>

          {/* Preferences Card */}
          <Link
            to="/preferences"
            className="group bg-white rounded-xl shadow-[0_2px_4px_rgba(0,0,0,0.1)] p-6 text-center transition-all duration-300 ease-in-out cursor-pointer border border-transparent hover:border-[3px] hover:border-[#10B981]"
          >
            <div className="flex justify-center mb-4">
              <div className="w-20 h-20 rounded-full bg-purple-500 flex items-center justify-center transition-none">
                <Settings className="text-white transition-none" size={48} />
              </div>
            </div>
            <h2 className="text-xl font-semibold text-[#1F2937] mb-3">Preferences</h2>
            <p className="text-gray-700 text-sm mb-4 min-h-[60px]">
              Set dietary needs, health conditions, favorite cuisines, and notification settings.
            </p>
            <div className="w-full py-2 px-4 bg-[#10B981] text-white rounded-lg font-medium text-sm transition-colors duration-300 pointer-events-none">
              Update Settings
            </div>
          </Link>

          {/* Meal Planning Card */}
          <Link
            to="/meal-planning"
            className="group bg-white rounded-xl shadow-[0_2px_4px_rgba(0,0,0,0.1)] p-6 text-center transition-all duration-300 ease-in-out cursor-pointer border border-transparent hover:border-[3px] hover:border-[#10B981]"
          >
            <div className="flex justify-center mb-4">
              <div className="w-20 h-20 rounded-full bg-blue-500 flex items-center justify-center transition-none">
                <Calendar className="text-white transition-none" size={48} />
              </div>
            </div>
            <h2 className="text-xl font-semibold text-[#1F2937] mb-3">Meal Planning</h2>
            <p className="text-gray-700 text-sm mb-4 min-h-[60px]">
              Organize weekly meals with recipes matching your inventory and preferences.
            </p>
            <div className="w-full py-2 px-4 bg-[#10B981] text-white rounded-lg font-medium text-sm transition-colors duration-300 pointer-events-none">
              View Plan
            </div>
          </Link>

          {/* Cooking Card */}
          <Link
            to="/cooking"
            className="group bg-white rounded-xl shadow-[0_2px_4px_rgba(0,0,0,0.1)] p-6 text-center transition-all duration-300 ease-in-out cursor-pointer border border-transparent hover:border-[3px] hover:border-[#10B981]"
          >
            <div className="flex justify-center mb-4">
              <div className="w-20 h-20 rounded-full bg-orange-500 flex items-center justify-center transition-none">
                <ChefHat className="text-white transition-none" size={48} />
              </div>
            </div>
            <h2 className="text-xl font-semibold text-[#1F2937] mb-3">Cooking</h2>
            <p className="text-gray-700 text-sm mb-4 min-h-[60px]">
              Discover personalized recipes based on available ingredients in your inventory.
            </p>
            <div className="w-full py-2 px-4 bg-[#10B981] text-white rounded-lg font-medium text-sm transition-colors duration-300 pointer-events-none">
              Browse Recipes
            </div>
          </Link>

          {/* Shopping Card */}
          <Link
            to="/shopping"
            className="group bg-white rounded-xl shadow-[0_2px_4px_rgba(0,0,0,0.1)] p-6 text-center transition-all duration-300 ease-in-out cursor-pointer border border-transparent hover:border-[3px] hover:border-[#10B981]"
          >
            <div className="flex justify-center mb-4">
              <div className="w-20 h-20 rounded-full bg-teal-500 flex items-center justify-center transition-none">
                <ShoppingCart className="text-white transition-none" size={48} />
              </div>
            </div>
            <h2 className="text-xl font-semibold text-[#1F2937] mb-3">Shopping</h2>
            <p className="text-gray-700 text-sm mb-4 min-h-[60px]">
              Generate smart lists from meal plans. Track purchases and auto-update inventory.
            </p>
            <div className="w-full py-2 px-4 bg-[#10B981] text-white rounded-lg font-medium text-sm transition-colors duration-300 pointer-events-none">
              View Shopping List
            </div>
          </Link>
        </div>

        {/* Getting Started Section with Colored Background */}
        <section className="relative mt-16 py-16 px-6 sm:px-8 rounded-3xl" style={{
          background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.1) 0%, rgba(5, 150, 105, 0.15) 50%, rgba(236, 253, 245, 0.8) 100%)',
        }}>
          <div className="max-w-7xl mx-auto">
            {/* Section Header with Colored Font */}
            <div className="text-center max-w-3xl mx-auto mb-12">
              <h2 className="text-5xl md:text-6xl font-extrabold mb-6 bg-clip-text text-transparent bg-gradient-to-r from-[#10B981] via-[#059669] to-[#10B981]">
                Getting Started with Mealy
              </h2>
              <p className="text-xl md:text-2xl text-[#6B7280] font-medium">
                Follow these simple steps to transform your meal planning experience
              </p>
            </div>

            {/* White Box with 4 Steps */}
            <div className="bg-white rounded-2xl shadow-xl border border-gray-200 p-8 md:p-12">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                {[
                  {
                    id: 1,
                    title: 'Build Inventory',
                    description:
                      'Add items to your fridge and pantry. Track expiration dates and manage your inventory effectively.',
                  },
                  {
                    id: 2,
                    title: 'Set Preferences',
                    description:
                      'Customize your dietary preferences and health needs. Set favorite cuisines and notification preferences.',
                  },
                  {
                    id: 3,
                    title: 'Plan & Cook Meals',
                    description:
                      'Organize your weekly meals efficiently. Explore personalized recipes that match your available ingredients.',
                  },
                  {
                    id: 4,
                    title: 'Shop & Complete',
                    description:
                      'Generate intelligent shopping lists from your plans. Track purchases and automatically update your inventory.',
                  },
                ].map((step) => (
                  <div key={step.id} className="relative">
                    {/* Step Number */}
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-full bg-[#10B981] flex items-center justify-center flex-shrink-0">
                        <span className="text-white text-lg font-bold">{step.id}</span>
                      </div>
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-[#111827] mb-2">
                          {step.title}
                        </h3>
                        <p className="text-base text-[#4B5563] leading-relaxed">
                          {step.description}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
