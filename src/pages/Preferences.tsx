import { useState, FormEvent, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import PrivateNav from '../components/PrivateNav';
import CountryAutocomplete from '../components/CountryAutocomplete';
import TokenInput from '../components/TokenInput';
import Chip from '../components/Chip';

interface PreferencesFormData {
  country: string;
  dietType: string;
  allergies: string[];
  cuisinePreferences: string[];
  signupReason: string;
  notificationMethod: string;
  notificationTimes: string[];
  additionalReason: string;
}

const dietOptions = [
  { value: 'vegan', label: 'Vegan' },
  { value: 'vegetarian', label: 'Vegetarian' },
  { value: 'kosher', label: 'Kosher' },
  { value: 'gluten-free', label: 'Gluten-Free' },
  { value: 'pescatarian', label: 'Pescatarian' },
  { value: 'omnivore', label: 'I eats :)' },
];

const commonAllergens = [
  'Peanuts',
  'Tree Nuts',
  'Shellfish',
  'Dairy',
  'Eggs',
  'Soy',
  'Wheat',
  'Fish',
];

const cuisineOptions = [
  'Plant-based',
  'Thai',
  'Korean',
  'Indian',
  'Italian',
  'French',
  'African',
  'Mediterranean',
  'Mexican',
  'Japanese',
  'Middle Eastern',
  'Continental European',
];

const signupReasons = [
  { value: 'eat-better', label: 'Eat better/healthier' },
  { value: 'weight-loss', label: 'Weight loss' },
  { value: 'tired-deciding', label: "I'm tired of deciding what to eat!" },
];

export default function Preferences() {
  const [formData, setFormData] = useState<PreferencesFormData>({
    country: '',
    dietType: '',
    allergies: [],
    cuisinePreferences: [],
    signupReason: '',
    notificationMethod: '',
    notificationTimes: [],
    additionalReason: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cuisineError, setCuisineError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        navigate('/login');
      }
    };
    checkAuth();
  }, [navigate]);

  const updateFormData = (field: keyof PreferencesFormData, value: string | string[]) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setError(null);
  };

  const handleCuisineChange = (cuisine: string) => {
    const isSelected = formData.cuisinePreferences.includes(cuisine);

    if (isSelected) {
      updateFormData(
        'cuisinePreferences',
        formData.cuisinePreferences.filter((c) => c !== cuisine)
      );
      setCuisineError(null);
    } else {
      if (formData.cuisinePreferences.length >= 2) {
        setCuisineError('You can select a maximum of 2 cuisines');
        return;
      }
      updateFormData('cuisinePreferences', [...formData.cuisinePreferences, cuisine]);
      setCuisineError(null);
    }
  };

  const handleSkip = () => {
    navigate('/');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const { data: preferencesData, error: preferencesError } = await supabase.rpc(
        'update_user_preferences',
        {
          p_country: formData.country || null,
          p_diet_type: formData.dietType || null,
          p_allergies: formData.allergies.length > 0 ? formData.allergies : [],
          p_cuisine_preferences:
            formData.cuisinePreferences.length > 0 ? formData.cuisinePreferences : [],
          p_signup_reason: formData.signupReason || null,
          p_notification_method: formData.notificationMethod || null,
          p_notification_times:
            formData.notificationTimes.length > 0 ? formData.notificationTimes : [],
          p_additional_reason: formData.additionalReason || null,
        }
      );

      if (preferencesError) {
        console.error('Preferences update error:', preferencesError);
        setError(`Failed to save preferences: ${preferencesError.message}. Please try again.`);
        setLoading(false);
        return;
      }

      if (!preferencesData || preferencesData.length === 0) {
        setError('Failed to save preferences. Please try again.');
        setLoading(false);
        return;
      }

      setLoading(false);
      navigate('/dashboard');
    } catch (err) {
      console.error('Unexpected error saving preferences:', err);
      setError('An unexpected error occurred. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <PrivateNav />
      <div className="flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-2xl px-4">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Tell us about yourself</h1>
          <p className="mt-2 text-sm text-gray-600">
            Help us personalize your Mealy experience
          </p>
        </div>

        <div className="bg-white py-8 px-4 shadow-lg sm:rounded-lg sm:px-10">
          <form onSubmit={handleSubmit}>
            {error && (
              <div className="mb-6 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            <div className="space-y-8">
              <div>
                <p className="text-sm text-gray-600 text-center mb-6">All fields are optional</p>
              </div>

              <div className="space-y-6">
                <CountryAutocomplete
                  value={formData.country}
                  onChange={(country) => updateFormData('country', country)}
                  label="Where are you from?"
                  helperText="This helps us provide region-specific recipes and ingredients"
                />

                <div className="border-t border-gray-200 pt-6">
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    What's your diet?
                  </label>
                  <div className="space-y-3">
                    {dietOptions.map((option) => (
                      <label
                        key={option.value}
                        className={`flex items-center p-4 border-2 rounded-lg cursor-pointer transition-all ${
                          formData.dietType === option.value
                            ? 'border-[var(--accent)] bg-blue-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <input
                          type="radio"
                          name="diet"
                          value={option.value}
                          checked={formData.dietType === option.value}
                          onChange={(e) => updateFormData('dietType', e.target.value)}
                          className="w-4 h-4 text-[var(--accent)] focus:ring-[var(--accent)]"
                        />
                        <span className="ml-3 text-gray-900 font-medium">{option.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="border-t border-gray-200 pt-6">
                  <TokenInput
                    tokens={formData.allergies}
                    onTokensChange={(tokens) => updateFormData('allergies', tokens)}
                    suggestions={commonAllergens}
                    label="Any food allergies?"
                    helperText="Select common allergens or type your own"
                  />
                </div>

                <div className="border-t border-gray-200 pt-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Favorite cuisines?
                  </label>
                  <p className="text-sm text-gray-500 mb-3">Select up to 2 cuisines</p>

                  {cuisineError && (
                    <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm mb-3">
                      {cuisineError}
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-3">
                    {cuisineOptions.map((cuisine) => {
                      const isSelected = formData.cuisinePreferences.includes(cuisine);
                      const isDisabled =
                        !isSelected && formData.cuisinePreferences.length >= 2;

                      return (
                        <button
                          key={cuisine}
                          type="button"
                          onClick={() => handleCuisineChange(cuisine)}
                          disabled={isDisabled}
                          className={`p-4 border-2 rounded-lg font-medium transition-all text-sm ${
                            isSelected
                              ? 'border-[var(--accent)] bg-blue-50 text-[var(--accent)]'
                              : isDisabled
                              ? 'border-gray-200 bg-gray-50 text-gray-400 cursor-not-allowed'
                              : 'border-gray-200 hover:border-gray-300 text-gray-900'
                          }`}
                        >
                          {cuisine}
                        </button>
                      );
                    })}
                  </div>

                  {formData.cuisinePreferences.length > 0 && (
                    <div className="text-sm text-gray-600 text-center mt-3">
                      {formData.cuisinePreferences.length} of 2 selected
                    </div>
                  )}
                </div>

                <div className="border-t border-gray-200 pt-6">
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Why are you joining Mealy?
                  </label>
                  <div className="space-y-3">
                    {signupReasons.map((reason) => (
                      <label
                        key={reason.value}
                        className={`flex items-center p-4 border-2 rounded-lg cursor-pointer transition-all ${
                          formData.signupReason === reason.value
                            ? 'border-[var(--accent)] bg-blue-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <input
                          type="radio"
                          name="reason"
                          value={reason.value}
                          checked={formData.signupReason === reason.value}
                          onChange={(e) => updateFormData('signupReason', e.target.value)}
                          className="w-4 h-4 text-[var(--accent)] focus:ring-[var(--accent)]"
                        />
                        <span className="ml-3 text-gray-900 font-medium">{reason.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="border-t border-gray-200 pt-6">
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Additional reason (optional)
                  </label>
                  <textarea
                    value={formData.additionalReason}
                    onChange={(e) => updateFormData('additionalReason', e.target.value)}
                    rows={3}
                    placeholder="Tell us more about why you're joining Mealy..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-[var(--accent)] focus:border-[var(--accent)] resize-none"
                  />
                </div>

                <div className="border-t border-gray-200 pt-6">
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Notification method
                  </label>
                  <div className="space-y-3">
                    {['Email', 'Push', 'None'].map((method) => (
                      <label
                        key={method}
                        className={`flex items-center p-4 border-2 rounded-lg cursor-pointer transition-all ${
                          formData.notificationMethod === method.toLowerCase()
                            ? 'border-[var(--accent)] bg-blue-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <input
                          type="radio"
                          name="notificationMethod"
                          value={method.toLowerCase()}
                          checked={formData.notificationMethod === method.toLowerCase()}
                          onChange={(e) => updateFormData('notificationMethod', e.target.value)}
                          className="w-4 h-4 text-[var(--accent)] focus:ring-[var(--accent)]"
                        />
                        <span className="ml-3 text-gray-900 font-medium">{method}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="border-t border-gray-200 pt-6">
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Notification times
                  </label>
                  <p className="text-sm text-gray-500 mb-3">Select when you'd like to receive reminders</p>
                  <div className="flex flex-wrap gap-3">
                    {[
                      { label: 'Morning (8 AM)', value: '08:00' },
                      { label: 'Noon (12 PM)', value: '12:00' },
                      { label: 'Evening (6 PM)', value: '18:00' },
                      { label: 'Night (9 PM)', value: '21:00' },
                    ].map((time) => (
                      <Chip
                        key={time.value}
                        label={time.label}
                        selected={formData.notificationTimes.includes(time.value)}
                        onToggle={() => {
                          if (formData.notificationTimes.includes(time.value)) {
                            updateFormData(
                              'notificationTimes',
                              formData.notificationTimes.filter((t) => t !== time.value)
                            );
                          } else {
                            updateFormData('notificationTimes', [
                              ...formData.notificationTimes,
                              time.value,
                            ]);
                          }
                        }}
                        removable
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 flex gap-4">
              <button
                type="button"
                onClick={handleSkip}
                disabled={loading}
                className="flex-1 py-2 px-4 border border-gray-300 rounded-lg shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[var(--accent)] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Skip for now
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 py-2 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-[var(--accent)] hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[var(--accent)] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Saving...' : 'Save Preferences'}
              </button>
            </div>
          </form>
        </div>
      </div>
      </div>
    </div>
  );
}
