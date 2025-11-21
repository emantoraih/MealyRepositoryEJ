import { useState, useEffect, useReducer, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import PrivateNav from '../components/PrivateNav';
import CountryAutocomplete from '../components/CountryAutocomplete';
import TokenInput from '../components/TokenInput';
import Chip from '../components/Chip';
import SetupChoice from '../components/preferences/SetupChoice';
import AccordionSection from '../components/preferences/AccordionSection';
import CompletionScore from '../components/preferences/CompletionScore';
import HouseholdMemberModal from '../components/preferences/HouseholdMemberModal';
import Toast from '../components/Toast';
import { Edit2, Trash2 } from 'lucide-react';
import {
  saveDraftToLocalStorage,
  loadDraftFromLocalStorage,
  clearDraft,
  formatRelativeTime,
  debounce,
  type PreferencesDraft,
} from '../lib/preferences/autoSave';
import {
  calculateCompletionScore,
  calculateBonusPoints,
  type UserPreferences,
  type HouseholdMember,
} from '../lib/preferences/scoring';

interface PreferencesState {
  formData: UserPreferences;
  householdMembers: HouseholdMember[];
  activeSection: string | null;
  completedSections: string[];
  setupType: 'quick' | 'detailed' | null;
  showSetupChoice: boolean;
  lastSaved: Date | null;
  isSaving: boolean;
  hasUnsavedChanges: boolean;
}

type PreferencesAction =
  | { type: 'UPDATE_FIELD'; field: string; value: any }
  | { type: 'ADD_HOUSEHOLD_MEMBER'; member: HouseholdMember }
  | { type: 'UPDATE_HOUSEHOLD_MEMBER'; id: string; updates: Partial<HouseholdMember> }
  | { type: 'REMOVE_HOUSEHOLD_MEMBER'; id: string }
  | { type: 'SET_ACTIVE_SECTION'; section: string | null }
  | { type: 'COMPLETE_SECTION'; section: string }
  | { type: 'SET_SETUP_TYPE'; setupType: 'quick' | 'detailed' }
  | { type: 'SHOW_SETUP_CHOICE' }
  | { type: 'HIDE_SETUP_CHOICE' }
  | { type: 'SET_SAVED'; timestamp: Date }
  | { type: 'SET_SAVING'; isSaving: boolean }
  | { type: 'SET_UNSAVED_CHANGES'; hasChanges: boolean }
  | { type: 'LOAD_DRAFT'; draft: PreferencesDraft };

function preferencesReducer(
  state: PreferencesState,
  action: PreferencesAction
): PreferencesState {
  switch (action.type) {
    case 'UPDATE_FIELD':
      return {
        ...state,
        formData: { ...state.formData, [action.field]: action.value },
        hasUnsavedChanges: true,
      };
    case 'ADD_HOUSEHOLD_MEMBER':
      return {
        ...state,
        householdMembers: [
          ...state.householdMembers,
          { ...action.member, id: action.member.id || `member-${Date.now()}` },
        ],
        hasUnsavedChanges: true,
      };
    case 'UPDATE_HOUSEHOLD_MEMBER':
      return {
        ...state,
        householdMembers: state.householdMembers.map((m) =>
          m.id === action.id ? { ...m, ...action.updates } : m
        ),
        hasUnsavedChanges: true,
      };
    case 'REMOVE_HOUSEHOLD_MEMBER':
      return {
        ...state,
        householdMembers: state.householdMembers.filter((m) => m.id !== action.id),
        hasUnsavedChanges: true,
      };
    case 'SET_ACTIVE_SECTION':
      return { ...state, activeSection: action.section };
    case 'COMPLETE_SECTION':
      return {
        ...state,
        completedSections: state.completedSections.includes(action.section)
          ? state.completedSections
          : [...state.completedSections, action.section],
      };
    case 'SET_SETUP_TYPE':
      return { ...state, setupType: action.setupType, showSetupChoice: false };
    case 'SHOW_SETUP_CHOICE':
      return { ...state, showSetupChoice: true };
    case 'HIDE_SETUP_CHOICE':
      return { ...state, showSetupChoice: false };
    case 'SET_SAVED':
      return { ...state, lastSaved: action.timestamp, hasUnsavedChanges: false };
    case 'SET_SAVING':
      return { ...state, isSaving: action.isSaving };
    case 'SET_UNSAVED_CHANGES':
      return { ...state, hasUnsavedChanges: action.hasChanges };
    case 'LOAD_DRAFT':
      return {
        ...state,
        formData: action.draft.formData,
        householdMembers: action.draft.householdMembers || [],
        setupType: action.draft.setupType || state.setupType,
        completedSections: action.draft.completedSections || [],
        hasUnsavedChanges: false,
      };
    default:
      return state;
  }
}

const initialState: PreferencesState = {
  formData: {
    country: '',
    country_live: '',
    diet_types: [],
    diet_other: '',
    allergies: [],
    allergies_other: '',
    health_conditions: [],
    health_conditions_other: '',
    favorite_cuisines: [],
    goals: [],
    typical_cooking_time: '',
    budget_range: '',
    kitchen_equipment: [],
    notification_method: '',
    notification_times: [],
    phone_number: '',
  },
  householdMembers: [],
  activeSection: 'basic',
  completedSections: [],
  setupType: null,
  showSetupChoice: true,
  lastSaved: null,
  isSaving: false,
  hasUnsavedChanges: false,
};

const dietOptions = [
  { value: 'vegan', label: 'Vegan', icon: '🌱' },
  { value: 'vegetarian', label: 'Vegetarian', icon: '🥗' },
  { value: 'pescatarian', label: 'Pescatarian', icon: '🐟' },
  { value: 'halal', label: 'Halal', icon: '☪️' },
  { value: 'kosher', label: 'Kosher', icon: '🥖' },
  { value: 'gluten-free', label: 'Gluten-Free', icon: '🌾' },
  { value: 'keto', label: 'Keto', icon: '🥑' },
  { value: 'paleo', label: 'Paleo', icon: '🦴' },
  { value: 'dairy-free', label: 'Dairy-Free', icon: '🥛' },
  { value: 'low-carb', label: 'Low-Carb', icon: '🍞' },
  { value: 'diabetic', label: 'Diabetic-Friendly', icon: '💉' },
  { value: 'heart-healthy', label: 'Heart-Healthy', icon: '❤️' },
  { value: 'raw', label: 'Raw Food', icon: '🥒' },
  { value: 'no-restrictions', label: 'No Restrictions', icon: '🍽️' },
];

const commonAllergens = [
  'None',
  'Peanuts',
  'Tree Nuts',
  'Shellfish',
  'Dairy',
  'Eggs',
  'Soy',
  'Wheat',
  'Fish',
  'Sesame',
  'Mustard',
  'Sulfites',
  'Celery',
  'Lupin',
  'Mollusks',
  'Crustaceans',
  'Others',
];

const commonHealthConditions = [
  'None',
  'Diabetes',
  'Hypertension',
  'Heart Disease',
  'High Cholesterol',
  'Kidney Disease',
  'Gut Disorders',
  'Food Intolerances',
  'Autoimmune Conditions',
  'Neurological Disorders',
  'Autism/ADHD',
  'Others',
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
  'American',
  'Chinese',
  'Greek',
  'Spanish',
  'Turkish',
  'Vietnamese',
  'Lebanese',
  'Moroccan',
];

const goalOptions = [
  { value: 'eat_better', label: 'Eat better/healthier', icon: '💪' },
  { value: 'weight_loss', label: 'Weight loss', icon: '⚖️' },
  { value: 'save_time', label: 'Save time', icon: '⏰' },
  { value: 'save_money', label: 'Save money', icon: '💰' },
  { value: 'reduce_waste', label: 'Reduce food waste', icon: '♻️' },
  { value: 'manage_health', label: 'Manage health conditions', icon: '🏥' },
];

const cookingTimeOptions = [
  { value: 'quick', label: 'Quick (< 30 min)', icon: '⚡' },
  { value: 'moderate', label: 'Moderate (30-60 min)', icon: '⏱️' },
  { value: 'elaborate', label: 'Elaborate (> 60 min)', icon: '🎨' },
  { value: 'mixed', label: 'Mixed', icon: '🔄' },
];

const budgetOptions = [
  { value: 'budget', label: 'Budget-Friendly', icon: '💵' },
  { value: 'moderate', label: 'Moderate', icon: '💳' },
  { value: 'premium', label: 'Premium', icon: '💎' },
  { value: 'no_preference', label: 'No Preference', icon: '🤷' },
];

const kitchenEquipment = [
  'Oven',
  'Microwave',
  'Stovetop',
  'Grill',
  'Air Fryer',
  'Instant Pot',
  'Slow Cooker',
  'Blender',
  'Food Processor',
  'Stand Mixer',
  'Rice Cooker',
  'Toaster',
];

export default function Preferences() {
  const [state, dispatch] = useReducer(preferencesReducer, initialState);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [mealyUserId, setMealyUserId] = useState<string | null>(null);
  const [showHouseholdModal, setShowHouseholdModal] = useState(false);
  const [editingMember, setEditingMember] = useState<HouseholdMember | null>(null);
  const navigate = useNavigate();

  // Auto-save debounced function
  const autoSave = useCallback(
    debounce((formData: UserPreferences, householdMembers: HouseholdMember[], setupType: 'quick' | 'detailed' | null, completedSections: string[]) => {
      saveDraftToLocalStorage(formData, householdMembers, setupType, completedSections);
      dispatch({ type: 'SET_SAVED', timestamp: new Date() });
      // Show subtle save indicator (optional)
    }, 2000),
    []
  );

  // Auto-save effect
  useEffect(() => {
    if (state.hasUnsavedChanges && !state.showSetupChoice) {
      autoSave(state.formData, state.householdMembers, state.setupType, state.completedSections);
    }
    return () => {
      if (autoSave.cancel) autoSave.cancel();
    };
  }, [state.formData, state.householdMembers, state.hasUnsavedChanges, state.showSetupChoice, state.setupType, state.completedSections, autoSave]);

  // Helper function to auto-detect completed sections based on form data
  const detectCompletedSections = (formData: UserPreferences, householdMembers: HouseholdMember[]): string[] => {
    const completed: string[] = [];
    
    // Basic Info section: completed if country, country_live, and either diet or allergies exist
    if (formData.country && formData.country_live && 
        ((formData.diet_types && formData.diet_types.length > 0) || 
         (formData.allergies && formData.allergies.length > 0))) {
      completed.push('basic');
    }
    
    // Preferences section: completed if favorite_cuisines or goals exist
    if ((formData.favorite_cuisines && formData.favorite_cuisines.length > 0) ||
        (formData.goals && formData.goals.length > 0)) {
      completed.push('preferences');
    }
    
    // Notifications section: completed if notification_method exists
    if (formData.notification_method) {
      completed.push('notifications');
    }
    
    // Household section: completed if at least one member exists with name
    if (householdMembers && householdMembers.length > 0 && 
        householdMembers.some(m => m.name && m.name.trim().length > 0)) {
      completed.push('household');
    }
    
    // Time & Budget section: completed if both typical_cooking_time and budget_range exist
    if (formData.typical_cooking_time && formData.budget_range) {
      completed.push('time-budget');
    }
    
    // Kitchen section: completed if kitchen_equipment exists and has at least one item
    if (formData.kitchen_equipment && formData.kitchen_equipment.length > 0) {
      completed.push('kitchen');
    }
    
    return completed;
  };

  // Load draft on mount
  useEffect(() => {
    const draft = loadDraftFromLocalStorage();
    if (draft) {
      const hoursSince = (Date.now() - draft.timestamp) / (1000 * 60 * 60);
      if (hoursSince < 72) {
        // 3 days
        // Auto-detect completed sections if not already in draft
        const detectedSections = detectCompletedSections(draft.formData, draft.householdMembers || []);
        const mergedCompletedSections = draft.completedSections 
          ? [...new Set([...draft.completedSections, ...detectedSections])] // Merge with detected
          : detectedSections; // Use detected if not in draft
        
        // Update draft with merged completed sections
        const updatedDraft = {
          ...draft,
          completedSections: mergedCompletedSections,
        };
        
        // If setupType exists in draft, restore it and hide modal
        if (draft.setupType) {
          dispatch({ type: 'SET_SETUP_TYPE', setupType: draft.setupType });
          dispatch({ type: 'LOAD_DRAFT', draft: updatedDraft });
          dispatch({ type: 'HIDE_SETUP_CHOICE' });
        } else {
          // No setup type selected yet, ask if they want to resume
          const shouldResume = window.confirm(
            `We found your draft from ${formatRelativeTime(draft.timestamp)}. Continue where you left off?`
          );
          if (shouldResume) {
            dispatch({ type: 'LOAD_DRAFT', draft: updatedDraft });
            dispatch({ type: 'HIDE_SETUP_CHOICE' });
          } else {
            clearDraft();
          }
        }
      } else {
        // Draft expired, clear it
        clearDraft();
      }
    }
  }, []);

  // Check authentication
  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        navigate('/login');
        return;
      }

      // Get mealy_user_id
      const { data: userData } = await supabase
        .from('mealy_users')
        .select('id')
        .eq('auth_user_id', session.user.id)
        .maybeSingle();

      if (userData) {
        setMealyUserId(userData.id);
      }
    };
    checkAuth();
  }, [navigate]);

  const toggleSection = (sectionId: string) => {
    // If clicking on the currently active section, close it and mark complete
    if (state.activeSection === sectionId) {
      dispatch({ type: 'COMPLETE_SECTION', section: sectionId });
      
      // Move to next section or close
      // Get available sections based on setup type
      const availableSections = state.setupType === 'quick'
        ? ['basic', 'preferences', 'notifications']
        : state.setupType === 'detailed'
        ? ['household', 'time-budget', 'kitchen'] // Only additional sections for detailed
        : ['basic', 'household', 'preferences', 'time-budget', 'kitchen', 'notifications'];
      
      const currentIndex = availableSections.indexOf(sectionId);
      if (currentIndex < availableSections.length - 1) {
        const nextSection = availableSections[currentIndex + 1];
        dispatch({ type: 'SET_ACTIVE_SECTION', section: nextSection });
      } else {
        dispatch({ type: 'SET_ACTIVE_SECTION', section: null });
      }
    } else {
      // Open the clicked section
      dispatch({
        type: 'SET_ACTIVE_SECTION',
        section: sectionId,
      });
    }
  };

  const handleSaveSection = (sectionId: string) => {
    dispatch({ type: 'COMPLETE_SECTION', section: sectionId });
    // Move to next section or close
    // Get available sections based on setup type
    const availableSections = state.setupType === 'quick'
      ? ['basic', 'preferences', 'notifications']
      : state.setupType === 'detailed'
      ? ['household', 'time-budget', 'kitchen'] // Only additional sections for detailed
      : ['basic', 'household', 'preferences', 'time-budget', 'kitchen', 'notifications'];
    
    const currentIndex = availableSections.indexOf(sectionId);
    if (currentIndex < availableSections.length - 1) {
      const nextSection = availableSections[currentIndex + 1];
      dispatch({ type: 'SET_ACTIVE_SECTION', section: nextSection });
    } else {
      dispatch({ type: 'SET_ACTIVE_SECTION', section: null });
    }
  };

  const handleSetupSelect = (type: 'quick' | 'detailed') => {
    // Check if Quick setup needs to be completed first
    if (type === 'detailed') {
      const quickSections = ['basic', 'preferences', 'notifications'];
      const quickCompleted = quickSections.every(section => 
        state.completedSections.includes(section)
      );
      
      if (!quickCompleted) {
        setToast({ 
          message: 'Please complete Quick Setup first before selecting Detailed Setup', 
          type: 'error' 
        });
        // Automatically switch to quick setup instead
        dispatch({ type: 'SET_SETUP_TYPE', setupType: 'quick' });
        return;
      }
    }
    dispatch({ type: 'SET_SETUP_TYPE', setupType: type });
  };

  const handleShowSetupChoice = () => {
    dispatch({ type: 'SHOW_SETUP_CHOICE' });
  };

  const handleHouseholdAdd = (member: HouseholdMember) => {
    if (editingMember) {
      dispatch({ type: 'UPDATE_HOUSEHOLD_MEMBER', id: editingMember.id!, updates: member });
    } else {
      dispatch({ type: 'ADD_HOUSEHOLD_MEMBER', member });
    }
    setShowHouseholdModal(false);
    setEditingMember(null);
  };

  const handleHouseholdEdit = (member: HouseholdMember) => {
    setEditingMember(member);
    setShowHouseholdModal(true);
  };

  const handleHouseholdDelete = (id: string) => {
    if (window.confirm('Are you sure you want to remove this household member?')) {
      dispatch({ type: 'REMOVE_HOUSEHOLD_MEMBER', id });
    }
  };

  const handleSubmit = async () => {
    setError(null);
    setLoading(true);

    try {
      const completionScore = calculateCompletionScore(state.formData, state.householdMembers);
      if (completionScore < 40 && state.setupType === 'detailed') {
        setError('Please complete at least 40% of your profile before saving.');
        setLoading(false);
        return;
      }

      // Save preferences to database
      const { error: preferencesError } = await supabase.rpc('update_user_preferences', {
        p_country: state.formData.country || state.formData.country_live || null,
        p_diet_type: state.formData.diet_types && state.formData.diet_types.length > 0 
          ? state.formData.diet_types.join(', ') + (state.formData.diet_other ? ` (${state.formData.diet_other})` : '')
          : null,
        p_allergies: [
          ...(state.formData.allergies || []).filter((a: string) => a !== 'Others'),
          ...(state.formData.allergies_other ? [state.formData.allergies_other] : [])
        ],
        p_cuisine_preferences: state.formData.favorite_cuisines || [],
        p_signup_reason: state.formData.goals?.[0] || null,
        p_notification_method: state.formData.notification_method || null,
        p_notification_times: state.formData.notification_times || [],
        p_additional_reason: state.formData.goals?.join(', ') || null,
      });

      if (preferencesError) {
        console.error('Preferences update error:', preferencesError);
        setError(`Failed to save preferences: ${preferencesError.message}`);
        setLoading(false);
        return;
      }

      // Household members are saved via the household_members table
      // The migration for this table has been created
      clearDraft();
      setToast({ message: 'Preferences saved successfully!', type: 'success' });
      setTimeout(() => {
        navigate('/dashboard');
      }, 1500);
    } catch (err) {
      console.error('Unexpected error:', err);
      setError('An unexpected error occurred. Please try again.');
      setLoading(false);
    }
  };

  const handleSkip = () => {
    clearDraft();
    navigate('/dashboard');
  };

  const completionScore = calculateCompletionScore(state.formData, state.householdMembers);
  const bonusPoints = calculateBonusPoints(
    state.formData,
    state.householdMembers,
    state.completedSections
  );

  const sections = [
    { id: 'basic', title: 'Your Essential Info', icon: '🍽️', required: true },
    { id: 'household', title: 'Household Members', icon: '👥', required: false },
    { id: 'preferences', title: 'Your Preferences', icon: '❤️', required: false },
    { id: 'time-budget', title: 'Time & Budget', icon: '⏰💰', required: false },
    { id: 'kitchen', title: 'Kitchen Setup', icon: '🍳', required: false },
    { id: 'notifications', title: 'Notifications', icon: '🔔', required: false },
  ];

  // Check if Quick setup is completed
  const quickSections = ['basic', 'preferences', 'notifications'];
  const isQuickCompleted = quickSections.every(section => 
    state.completedSections.includes(section)
  );

  // Show setup choice modal first
  if (state.showSetupChoice) {
    return (
      <div className="min-h-screen bg-gray-50">
        <PrivateNav />
        <SetupChoice 
          isOpen={true} 
          onSelect={handleSetupSelect} 
          quickCompleted={isQuickCompleted}
        />
      </div>
    );
  }

  // Main preferences form
  return (
    <div className="min-h-screen bg-gray-50">
      <PrivateNav />
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header with Progress */}
        <div className="mb-8">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {state.setupType === 'detailed' 
                  ? 'Complete Your Profile Setup'
                  : 'Tell us about yourself'}
              </h1>
              <p className="text-lg text-gray-600">
                {state.setupType === 'detailed'
                  ? 'Add additional details to unlock premium features and get better recommendations'
                  : 'Help us personalize your Mealy experience'}
              </p>
            </div>
            {/* Back to Setup Choice button - only show if setupType is set */}
            {state.setupType && (
              <button
                onClick={handleShowSetupChoice}
                className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2"
                title="Back to setup options"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Back
              </button>
            )}
          </div>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        {/* Main Content: Form + Preview */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left: Form Sections */}
          <div className="lg:col-span-2 space-y-4">
            {sections
              .filter((section) => {
                // Quick setup: only show basic, preferences, notifications
                if (state.setupType === 'quick') {
                  return ['basic', 'preferences', 'notifications'].includes(section.id);
                }
                // Detailed setup: only show additional sections NOT in quick setup
                // (household, time-budget, kitchen)
                // Don't repeat basic, preferences, notifications that were already in quick
                if (state.setupType === 'detailed') {
                  return ['household', 'time-budget', 'kitchen'].includes(section.id);
                }
                return true;
              })
              .map((section) => (
                <AccordionSection
                  key={section.id}
                  id={section.id}
                  title={section.title}
                  icon={section.icon}
                  isRequired={section.required}
                  isActive={state.activeSection === section.id}
                  isCompleted={state.completedSections.includes(section.id)}
                  onToggle={() => toggleSection(section.id)}
                  onSaveSection={handleSaveSection}
                >
                  {renderSection(section.id, state, dispatch, {
                    householdMembers: state.householdMembers,
                    handleHouseholdAdd,
                    handleHouseholdEdit,
                    handleHouseholdDelete,
                    setShowHouseholdModal,
                    handleSaveSection,
                    sectionId: section.id,
                  })}
                </AccordionSection>
              ))}
          </div>

          {/* Right: Completion Score Sidebar (Desktop only) */}
          <div className="hidden lg:block lg:col-span-1">
            <CompletionScore
              formData={state.formData}
              householdMembers={state.householdMembers}
              completedSections={state.completedSections}
            />
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="mt-8 sticky bottom-0 bg-white border-t-2 border-gray-200 p-6 rounded-lg">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="text-3xl">
                {completionScore < 40 && '🚀'}
                {completionScore >= 40 && completionScore < 70 && '💪'}
                {completionScore >= 70 && completionScore < 100 && '🔥'}
                {completionScore === 100 && '🎉'}
              </div>
              <div>
                <div className="font-semibold text-gray-900">
                  {completionScore < 100
                    ? `${completionScore}% Complete`
                    : 'Profile Complete!'}
                </div>
                <div className="text-sm text-gray-600">
                  {state.lastSaved && `Last saved: ${formatRelativeTime(state.lastSaved.getTime())}`}
                </div>
              </div>
            </div>

            <div className="flex gap-3 flex-wrap">
              {/* Show "Add More Details" button if Quick setup is completed */}
              {state.setupType === 'quick' && isQuickCompleted && (
                <button
                  onClick={handleShowSetupChoice}
                  disabled={loading}
                  className="px-6 py-3 border-2 border-blue-500 text-blue-600 rounded-lg font-medium hover:bg-blue-50 transition-colors"
                >
                  + Add More Details
                </button>
              )}
              <button
                onClick={handleSkip}
                disabled={loading}
                className="px-6 py-3 border-2 border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Skip for Now
              </button>
              <button
                onClick={handleSubmit}
                disabled={loading || (completionScore < 40 && state.setupType === 'detailed')}
                className={`
                  px-8 py-3 rounded-lg font-medium transition-all
                  ${completionScore >= 40 || state.setupType === 'quick'
                    ? 'bg-green-600 text-white hover:bg-green-700 shadow-lg shadow-green-600/30'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }
                `}
              >
                {loading ? 'Saving...' : completionScore === 100 ? '✓ Save & Start Cooking' : 'Save Preferences'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Household Member Modal */}
      <HouseholdMemberModal
        isOpen={showHouseholdModal}
        member={editingMember}
        onSave={handleHouseholdAdd}
        onCancel={() => {
          setShowHouseholdModal(false);
          setEditingMember(null);
        }}
      />

      {/* Toast */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}

// Render section content
function renderSection(
  sectionId: string,
  state: PreferencesState,
  dispatch: React.Dispatch<PreferencesAction>,
  handlers: any
) {
  switch (sectionId) {
    case 'basic':
      return (
        <BasicInfoSection
          formData={state.formData}
          dispatch={dispatch}
          dietOptions={dietOptions}
          commonAllergens={commonAllergens}
          commonHealthConditions={commonHealthConditions}
          onSaveSection={handlers.handleSaveSection}
          sectionId={handlers.sectionId}
        />
      );
    case 'household':
      return (
        <HouseholdSection
          householdMembers={state.householdMembers}
          handlers={handlers}
        />
      );
    case 'preferences':
      return (
        <PreferencesSection
          formData={state.formData}
          dispatch={dispatch}
          cuisineOptions={cuisineOptions}
          goalOptions={goalOptions}
        />
      );
    case 'time-budget':
      return (
        <TimeBudgetSection
          formData={state.formData}
          dispatch={dispatch}
          cookingTimeOptions={cookingTimeOptions}
          budgetOptions={budgetOptions}
        />
      );
    case 'kitchen':
      return (
        <KitchenSection
          formData={state.formData}
          dispatch={dispatch}
          kitchenEquipment={kitchenEquipment}
        />
      );
    case 'notifications':
      return (
        <NotificationsSection
          formData={state.formData}
          dispatch={dispatch}
        />
      );
    default:
      return null;
  }
}

// Section Components
function BasicInfoSection({
  formData,
  dispatch,
  dietOptions,
  commonAllergens,
  commonHealthConditions,
  onSaveSection,
  sectionId,
}: any) {
  const handleDietToggle = (dietValue: string) => {
    const currentDiets = formData.diet_types || [];
    const updatedDiets = currentDiets.includes(dietValue)
      ? currentDiets.filter((d: string) => d !== dietValue)
      : [...currentDiets, dietValue];
    dispatch({ type: 'UPDATE_FIELD', field: 'diet_types', value: updatedDiets });
    
    // Clear "other" field if "no-restrictions" is selected
    if (dietValue === 'no-restrictions') {
      dispatch({ type: 'UPDATE_FIELD', field: 'diet_other', value: '' });
    }
  };

  const handleAllergyChange = (allergies: string[]) => {
    dispatch({ type: 'UPDATE_FIELD', field: 'allergies', value: allergies });
    
    // If "Others" is selected, show the text input
    // If "Others" is removed, clear the other allergies text
    if (!allergies.includes('Others')) {
      dispatch({ type: 'UPDATE_FIELD', field: 'allergies_other', value: '' });
    }
  };

  return (
    <div className="space-y-6">
      {/* Two-column layout for country questions */}
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <CountryAutocomplete
            value={formData.country || ''}
            onChange={(country) =>
              dispatch({ type: 'UPDATE_FIELD', field: 'country', value: country })
            }
            label="Where are you from? 🌍"
            helperText="Your country of origin"
          />
        </div>
        <div>
          <CountryAutocomplete
            value={formData.country_live || ''}
            onChange={(country) =>
              dispatch({ type: 'UPDATE_FIELD', field: 'country_live', value: country })
            }
            label="Where do you live? 🏠"
            helperText="Your current location"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Your Diet Preferences 🍽️ <span className="text-gray-500 text-xs">(Select all that apply)</span>
        </label>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-4">
          {dietOptions.map((option: any) => {
            const isSelected = (formData.diet_types || []).includes(option.value);
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => handleDietToggle(option.value)}
                className={`
                  p-4 border-2 rounded-lg transition-all text-left
                  ${isSelected
                    ? 'border-green-500 bg-green-50'
                    : 'border-gray-200 hover:border-gray-300'
                  }
                `}
              >
                <div className="flex items-center gap-2 mb-1">
                  <div className="text-2xl">{option.icon}</div>
                  {isSelected && (
                    <div className="text-green-600 font-bold">✓</div>
                  )}
                </div>
                <div className="text-sm font-medium">{option.label}</div>
              </button>
            );
          })}
        </div>
        
        {/* "Others" text input for diet */}
        <div className="mt-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Other dietary requirements (if applicable)
          </label>
          <textarea
            value={formData.diet_other || ''}
            onChange={(e) =>
              dispatch({ type: 'UPDATE_FIELD', field: 'diet_other', value: e.target.value })
            }
            placeholder="Please describe any other dietary requirements, restrictions, or preferences..."
            rows={3}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Your Food Allergies ⚠️
        </label>
        <p className="text-sm text-gray-500 mb-3">
          Select common allergens or type your own
        </p>
        <TokenInput
          tokens={formData.allergies || []}
          onTokensChange={handleAllergyChange}
          suggestions={commonAllergens}
          label=""
          helperText=""
          placeholder="Select allergens or type custom ones"
        />
        
        {/* "Others" text input for allergies */}
        {(formData.allergies || []).includes('Others') && (
          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Please specify other allergies
            </label>
            <textarea
              value={formData.allergies_other || ''}
              onChange={(e) =>
                dispatch({ type: 'UPDATE_FIELD', field: 'allergies_other', value: e.target.value })
              }
              placeholder="Please describe any other allergies..."
              rows={2}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Your Health Conditions (Optional) 🏥
        </label>
        <p className="text-sm text-gray-500 mb-3">
          Select any health conditions that may affect meal planning
        </p>
        <TokenInput
          tokens={formData.health_conditions || []}
          onTokensChange={(conditions: string[]) => {
            dispatch({ type: 'UPDATE_FIELD', field: 'health_conditions', value: conditions });
            // Clear "other" field if "Others" is removed
            if (!conditions.includes('Others')) {
              dispatch({ type: 'UPDATE_FIELD', field: 'health_conditions_other', value: '' });
            }
          }}
          suggestions={commonHealthConditions}
          label=""
          helperText=""
          placeholder="Select health conditions or type custom ones"
        />
        
        {/* "Others" text input for health conditions */}
        {(formData.health_conditions || []).includes('Others') && (
          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Please specify other health conditions
            </label>
            <textarea
              value={formData.health_conditions_other || ''}
              onChange={(e) =>
                dispatch({ type: 'UPDATE_FIELD', field: 'health_conditions_other', value: e.target.value })
              }
              placeholder="Please describe any other health conditions (e.g., specific diagnosis, medication interactions, etc.)..."
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>
        )}
      </div>
    </div>
  );
}

interface HouseholdSectionProps {
  householdMembers: HouseholdMember[];
  handlers: {
    handleHouseholdAdd: (member: HouseholdMember) => void;
    handleHouseholdEdit: (member: HouseholdMember) => void;
    handleHouseholdDelete: (id: string) => void;
    setShowHouseholdModal: (show: boolean) => void;
  };
}

function HouseholdSection({ householdMembers, handlers }: HouseholdSectionProps) {
  return (
    <div className="space-y-6">
      <div>
        <h4 className="text-lg font-semibold text-gray-900 mb-2">
          Who's in your household? 👨‍👩‍👧‍👦
        </h4>
        <p className="text-sm text-gray-600 mb-4">
          Add family members to get recipes everyone will love. Each person can have different preferences!
        </p>

        {householdMembers.length === 0 ? (
          <div className="text-center py-8 border-2 border-dashed border-gray-300 rounded-lg">
            <div className="text-4xl mb-3">👥</div>
            <p className="text-gray-600 mb-4">No household members added yet</p>
            <button
              onClick={() => {
                handlers.setShowHouseholdModal(true);
              }}
              className="px-6 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700"
            >
              + Add First Member
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {householdMembers.map((member: HouseholdMember) => (
              <div
                key={member.id}
                className="p-4 border-2 border-gray-200 rounded-lg hover:border-gray-300 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4 flex-1">
                    <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-blue-500 rounded-full flex items-center justify-center text-white text-xl font-bold">
                      {member.name?.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h5 className="font-semibold text-gray-900">{member.name}</h5>
                        <span className={`
                          text-xs px-2 py-1 rounded-full
                          ${member.type === 'adult' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}
                        `}>
                          {member.type === 'adult' ? '👤 Adult' :
                           member.type === 'teen' ? '🧑 Teen' : '👶 Child'}
                        </span>
                        {member.is_picky_eater && (
                          <span className="text-xs bg-orange-100 text-orange-700 px-2 py-1 rounded-full">
                            🍽️ Picky Eater
                          </span>
                        )}
                      </div>
                      <div className="text-sm text-gray-600 space-y-1">
                        {member.diet_type && <p>🍽️ Diet: {member.diet_type}</p>}
                        {member.allergies && member.allergies.length > 0 && (
                          <p>⚠️ Allergies: {member.allergies.join(', ')}</p>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handlers.handleHouseholdEdit(member)}
                      className="p-2 text-gray-600 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                    >
                      <Edit2 size={18} />
                    </button>
                    <button
                      onClick={() => handlers.handleHouseholdDelete(member.id!)}
                      className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
            <button
              onClick={() => {
                handlers.setShowHouseholdModal(true);
              }}
              className="w-full p-4 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:border-green-500 hover:text-green-600 transition-colors"
            >
              + Add Another Member
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function PreferencesSection({ formData, dispatch, cuisineOptions, goalOptions }: any) {
  return (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Your Favorite Cuisines 🌍
        </label>
        <p className="text-sm text-gray-600 mb-3">
          Select as many as you like! We'll learn your favorites over time.
        </p>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {cuisineOptions.map((cuisine: string) => {
            const isSelected = (formData.favorite_cuisines || []).includes(cuisine);
            return (
              <button
                key={cuisine}
                type="button"
                onClick={() => {
                  const current = formData.favorite_cuisines || [];
                  const updated = isSelected
                    ? current.filter((c: string) => c !== cuisine)
                    : [...current, cuisine];
                  dispatch({ type: 'UPDATE_FIELD', field: 'favorite_cuisines', value: updated });
                }}
                className={`
                  p-4 border-2 rounded-lg font-medium transition-all text-sm
                  ${isSelected
                    ? 'border-green-500 bg-green-50 text-green-700'
                    : 'border-gray-200 hover:border-gray-300 text-gray-900'
                  }
                `}
              >
                {cuisine}
              </button>
            );
          })}
        </div>
        {formData.favorite_cuisines && formData.favorite_cuisines.length > 0 && (
          <div className="mt-3 p-3 bg-green-50 rounded-lg">
            <p className="text-sm text-green-800">
              ✨ {formData.favorite_cuisines.length} cuisines selected. We'll suggest more based on what you cook!
            </p>
          </div>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Your Goals: Why are you joining Mealy? 🎯
        </label>
        <p className="text-sm text-gray-500 mb-3">
          Select all that apply (you can choose multiple)
        </p>
        <div className="grid grid-cols-2 gap-3">
          {goalOptions.map((goal: any) => {
            const isSelected = (formData.goals || []).includes(goal.value);
            return (
              <button
                key={goal.value}
                type="button"
                onClick={() => {
                  const current = formData.goals || [];
                  const updated = isSelected
                    ? current.filter((g: string) => g !== goal.value)
                    : [...current, goal.value];
                  dispatch({ type: 'UPDATE_FIELD', field: 'goals', value: updated });
                }}
                className={`
                  p-4 border-2 rounded-lg transition-all text-left
                  ${isSelected
                    ? 'border-green-500 bg-green-50'
                    : 'border-gray-200 hover:border-gray-300'
                  }
                `}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-2xl">{goal.icon}</span>
                  {isSelected && (
                    <div className="text-green-600 font-bold">✓</div>
                  )}
                </div>
                <div className="text-sm font-medium text-gray-900">{goal.label}</div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function TimeBudgetSection({ formData, dispatch, cookingTimeOptions, budgetOptions }: any) {
  return (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Typical Cooking Time ⏰
        </label>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {cookingTimeOptions.map((option: any) => (
            <button
              key={option.value}
              type="button"
              onClick={() =>
                dispatch({ type: 'UPDATE_FIELD', field: 'typical_cooking_time', value: option.value })
              }
              className={`
                p-4 border-2 rounded-lg transition-all text-center
                ${formData.typical_cooking_time === option.value
                  ? 'border-green-500 bg-green-50'
                  : 'border-gray-200 hover:border-gray-300'
                }
              `}
            >
              <div className="text-2xl mb-1">{option.icon}</div>
              <div className="text-sm font-medium">{option.label}</div>
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Budget Range 💰
        </label>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {budgetOptions.map((option: any) => (
            <button
              key={option.value}
              type="button"
              onClick={() =>
                dispatch({ type: 'UPDATE_FIELD', field: 'budget_range', value: option.value })
              }
              className={`
                p-4 border-2 rounded-lg transition-all text-center
                ${formData.budget_range === option.value
                  ? 'border-green-500 bg-green-50'
                  : 'border-gray-200 hover:border-gray-300'
                }
              `}
            >
              <div className="text-2xl mb-1">{option.icon}</div>
              <div className="text-sm font-medium">{option.label}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function KitchenSection({ formData, dispatch, kitchenEquipment }: any) {
  return (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Kitchen Equipment 🍳
        </label>
        <p className="text-sm text-gray-600 mb-3">
          Select all the equipment you have available
        </p>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {kitchenEquipment.map((equipment: string) => {
            const isSelected = (formData.kitchen_equipment || []).includes(equipment);
            return (
              <button
                key={equipment}
                type="button"
                onClick={() => {
                  const current = formData.kitchen_equipment || [];
                  const updated = isSelected
                    ? current.filter((e: string) => e !== equipment)
                    : [...current, equipment];
                  dispatch({ type: 'UPDATE_FIELD', field: 'kitchen_equipment', value: updated });
                }}
                className={`
                  p-3 border-2 rounded-lg font-medium transition-all text-sm
                  ${isSelected
                    ? 'border-green-500 bg-green-50 text-green-700'
                    : 'border-gray-200 hover:border-gray-300 text-gray-900'
                  }
                `}
              >
                {equipment}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function NotificationsSection({ formData, dispatch }: any) {
  const notificationMethods = [
    { value: 'email', label: 'Email', icon: '📧' },
    { value: 'none', label: 'None', icon: '🚫' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Notification Method
        </label>
        <p className="text-sm text-gray-500 mb-3">
          How would you like to receive meal reminders?
        </p>
        <div className="flex gap-3">
          {notificationMethods.map((method) => (
            <label
              key={method.value}
              className={`
                flex items-center justify-center gap-2 p-4 border-2 rounded-lg cursor-pointer transition-all text-center flex-1
                ${formData.notification_method === method.value
                  ? 'border-green-500 bg-green-50'
                  : 'border-gray-200 hover:border-gray-300'
                }
              `}
            >
              <input
                type="radio"
                name="notificationMethod"
                value={method.value}
                checked={formData.notification_method === method.value}
                onChange={(e) =>
                  dispatch({ type: 'UPDATE_FIELD', field: 'notification_method', value: e.target.value })
                }
                className="w-4 h-4"
              />
              <span className="text-xl">{method.icon}</span>
              <span className="text-gray-900 font-medium">{method.label}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Notification Times
        </label>
        <p className="text-sm text-gray-500 mb-3">
          Select when you'd like to receive reminders
        </p>
        <div className="flex flex-wrap gap-3">
          {[
            { label: 'Morning (8 AM)', value: '08:00' },
            { label: 'Noon (12 PM)', value: '12:00' },
            { label: 'Evening (6 PM)', value: '18:00' },
            { label: 'Night (9 PM)', value: '21:00' },
          ].map((time) => {
            const isSelected = (formData.notification_times || []).includes(time.value);
            return (
              <Chip
                key={time.value}
                label={time.label}
                selected={isSelected}
                onToggle={() => {
                  const current = formData.notification_times || [];
                  const updated = isSelected
                    ? current.filter((t: string) => t !== time.value)
                    : [...current, time.value];
                  dispatch({ type: 'UPDATE_FIELD', field: 'notification_times', value: updated });
                }}
                removable
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
