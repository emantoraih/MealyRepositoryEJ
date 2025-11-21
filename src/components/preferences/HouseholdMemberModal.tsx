import { useState, useEffect } from 'react';
import Modal from '../Modal';
import TokenInput from '../TokenInput';
import type { HouseholdMember } from '../../lib/preferences/scoring';

interface HouseholdMemberModalProps {
  isOpen: boolean;
  member: HouseholdMember | null;
  onSave: (member: HouseholdMember) => void;
  onCancel: () => void;
}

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
  { value: 'others', label: 'Others', icon: '➕' },
];

const commonAllergies = [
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

export default function HouseholdMemberModal({
  isOpen,
  member,
  onSave,
  onCancel,
}: HouseholdMemberModalProps) {
  const [formData, setFormData] = useState<HouseholdMember>(
    member || {
      name: '',
      type: 'adult',
      diet_type: undefined, // Legacy support
      diet_types: [], // Multiple diet types
      diet_other: '',
      allergies: [],
      allergies_other: '',
      dislikes: [],
      favorites: [],
      spice_tolerance: 'medium',
      is_picky_eater: false,
      texture_sensitivities: [],
      health_conditions: [],
      health_conditions_other: '',
      notes: '',
    }
  );

  // Migrate from legacy diet_type to diet_types array when member is loaded
  useEffect(() => {
    if (member) {
      const initialData: HouseholdMember = {
        ...member,
        diet_types: member.diet_types || (member.diet_type ? [member.diet_type] : []),
      };
      setFormData(initialData);
    } else {
      // Reset form for new member
      setFormData({
        name: '',
        type: 'adult',
        diet_type: undefined,
        diet_types: [],
        diet_other: '',
        allergies: [],
        allergies_other: '',
        dislikes: [],
        favorites: [],
        spice_tolerance: 'medium',
        is_picky_eater: false,
        texture_sensitivities: [],
        health_conditions: [],
        health_conditions_other: '',
        notes: '',
      });
    }
  }, [member]);

  const handleDietToggle = (dietValue: string) => {
    const currentDiets = formData.diet_types || [];
    const isSelected = currentDiets.includes(dietValue);

    if (dietValue === 'others') {
      // Toggle "Others" option
      if (isSelected) {
        setFormData({
          ...formData,
          diet_types: currentDiets.filter(d => d !== 'others'),
          diet_other: '',
        });
      } else {
        setFormData({
          ...formData,
          diet_types: [...currentDiets, 'others'],
        });
      }
    } else if (dietValue === 'no-restrictions') {
      // "No Restrictions" clears all other selections
      if (isSelected) {
        setFormData({
          ...formData,
          diet_types: [],
          diet_other: '',
        });
      } else {
        setFormData({
          ...formData,
          diet_types: ['no-restrictions'],
          diet_other: '',
        });
      }
    } else {
      // Remove "no-restrictions" if selecting other diets
      let updatedDiets = currentDiets.filter(d => d !== 'no-restrictions');
      
      if (isSelected) {
        // Deselect this diet
        updatedDiets = updatedDiets.filter(d => d !== dietValue);
      } else {
        // Select this diet
        updatedDiets = [...updatedDiets, dietValue];
      }
      
      setFormData({
        ...formData,
        diet_types: updatedDiets,
      });
    }
  };

  const handleSave = () => {
    if (!formData.name.trim()) {
      alert('Please enter a name');
      return;
    }
    onSave(formData);
  };

  const toggleTexture = (texture: string) => {
    const textures = formData.texture_sensitivities || [];
    const updated = textures.includes(texture)
      ? textures.filter((t) => t !== texture)
      : [...textures, texture];
    setFormData({ ...formData, texture_sensitivities: updated });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onCancel}
      title={member ? 'Edit Household Member' : 'Add Household Member'}
      size="lg"
    >
      <div className="p-6">
        <div className="space-y-6 max-h-[70vh] overflow-y-auto pr-2">
          {/* Basic Info */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Name *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                placeholder="e.g., Sarah, John Jr., Emma"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Type *
              </label>
              <select
                value={formData.type}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    type: e.target.value as 'adult' | 'child' | 'teen',
                  })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
              >
                <option value="adult">👤 Adult (18+)</option>
                <option value="teen">🧑 Teen (13-17)</option>
                <option value="child">👶 Child (0-12)</option>
              </select>
            </div>
          </div>

          {/* Dietary Preferences */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Diet Type (Optional) <span className="text-gray-500 text-xs">(Select all that apply)</span>
            </label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {dietOptions.map((option) => {
                const currentDiets = formData.diet_types || [];
                const isSelected = currentDiets.includes(option.value);
                
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => handleDietToggle(option.value)}
                    className={`
                      p-4 rounded-lg border-2 transition-all text-left
                      ${isSelected
                        ? 'border-green-500 bg-green-50'
                        : 'border-gray-200 hover:border-gray-300'
                      }
                    `}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-2xl">{option.icon}</span>
                      {isSelected && (
                        <span className="text-green-600 font-bold">✓</span>
                      )}
                    </div>
                    <div className="text-sm font-medium">{option.label}</div>
                  </button>
                );
              })}
            </div>
            
            {/* Show "Others" text input when "Others" diet is selected */}
            {(formData.diet_types || []).includes('others') && (
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Please specify other dietary requirements
                </label>
                <textarea
                  value={formData.diet_other || ''}
                  onChange={(e) =>
                    setFormData({ ...formData, diet_other: e.target.value })
                  }
                  placeholder="Please describe any other dietary requirements or restrictions..."
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
            )}
          </div>

          {/* Allergies */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Allergies ⚠️
            </label>
            <p className="text-sm text-gray-500 mb-3">
              Select common allergens or type your own
            </p>
            <TokenInput
              tokens={formData.allergies || []}
              onTokensChange={(allergies) =>
                setFormData({ ...formData, allergies })
              }
              suggestions={commonAllergies}
              label=""
              placeholder="Add allergies..."
            />
            
            {/* Show custom allergies text input if "Others" is in allergies */}
            {(formData.allergies || []).includes('Others') && (
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Please specify other allergies
                </label>
                <textarea
                  value={formData.allergies_other || ''}
                  onChange={(e) =>
                    setFormData({ ...formData, allergies_other: e.target.value })
                  }
                  placeholder="Please describe any other allergies..."
                  rows={2}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
            )}
          </div>

          {/* Health Conditions */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Health Conditions 🏥 <span className="text-gray-500 text-xs">(Optional)</span>
            </label>
            <p className="text-sm text-gray-500 mb-3">
              Select any health conditions that may affect meal planning
            </p>
            <TokenInput
              tokens={formData.health_conditions || []}
              onTokensChange={(conditions) => {
                setFormData({ ...formData, health_conditions: conditions });
                // Clear "other" field if "Others" is removed
                if (!conditions.includes('Others')) {
                  setFormData({ ...formData, health_conditions: conditions, health_conditions_other: '' });
                } else {
                  setFormData({ ...formData, health_conditions: conditions });
                }
              }}
              suggestions={commonHealthConditions}
              label=""
              placeholder="Add health conditions..."
            />
            
            {/* Show custom health conditions text input if "Others" is selected */}
            {(formData.health_conditions || []).includes('Others') && (
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Please specify other health conditions
                </label>
                <textarea
                  value={formData.health_conditions_other || ''}
                  onChange={(e) =>
                    setFormData({ ...formData, health_conditions_other: e.target.value })
                  }
                  placeholder="Please describe any other health conditions..."
                  rows={2}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
            )}
          </div>

          {/* Dislikes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Dislikes / Won't Eat
            </label>
            <p className="text-sm text-gray-500 mb-2">
              Add any foods they don't like (separate with commas) - no limit!
            </p>
            <TokenInput
              tokens={formData.dislikes || []}
              onTokensChange={(dislikes) =>
                setFormData({ ...formData, dislikes })
              }
              label=""
              placeholder="e.g., eggs, fish, mushrooms, Brussels sprouts..."
            />
          </div>

          {/* Favorites */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Favorites / Loves
            </label>
            <p className="text-sm text-gray-500 mb-2">
              Add their favorite foods (separate with commas) - we'll learn more over time!
            </p>
            <TokenInput
              tokens={formData.favorites || []}
              onTokensChange={(favorites) =>
                setFormData({ ...formData, favorites })
              }
              label=""
              placeholder="e.g., pasta, chicken, broccoli..."
            />
          </div>

          {/* Spice Tolerance */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Spice Tolerance 🌶️
            </label>
            <div className="grid grid-cols-4 gap-2">
              {['none', 'mild', 'medium', 'spicy'].map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() =>
                    setFormData({
                      ...formData,
                      spice_tolerance: level as any,
                    })
                  }
                  className={`
                    p-3 rounded-lg border-2 transition-all capitalize
                    ${formData.spice_tolerance === level
                      ? 'border-orange-500 bg-orange-50'
                      : 'border-gray-200 hover:border-gray-300'
                    }
                  `}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>

          {/* Picky Eater Options */}
          <div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.is_picky_eater || false}
                onChange={(e) =>
                  setFormData({ ...formData, is_picky_eater: e.target.checked })
                }
                className="w-4 h-4"
              />
              <span className="text-sm font-medium text-gray-700">
                Picky eater (has texture sensitivities or limited food
                preferences)
              </span>
            </label>

            {formData.is_picky_eater && (
              <div className="mt-3 pl-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Texture Sensitivities
                </label>
                <div className="flex flex-wrap gap-2">
                  {['crunchy', 'mushy', 'slimy', 'chewy', 'squishy'].map(
                    (texture) => (
                      <button
                        key={texture}
                        type="button"
                        onClick={() => toggleTexture(texture)}
                        className={`
                          px-3 py-1 rounded-full text-sm capitalize
                          ${(formData.texture_sensitivities || []).includes(
                            texture
                          )
                            ? 'bg-orange-500 text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                          }
                        `}
                      >
                        {texture}
                      </button>
                    )
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Additional Notes (Optional) 📝
            </label>
            <p className="text-sm text-gray-500 mb-2">
              Any other important information about this household member
            </p>
            <p className="text-xs text-green-600 mb-2 bg-green-50 p-2 rounded">
              💡 This information will be used by our smart AI to tailor personalized meal planning and recipe suggestions.
            </p>
            <textarea
              value={formData.notes || ''}
              onChange={(e) =>
                setFormData({ ...formData, notes: e.target.value })
              }
              placeholder="e.g., prefers organic food, avoids processed foods, etc."
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 mt-6 pt-6 border-t border-gray-200">
          <button
            onClick={onCancel}
            className="flex-1 px-4 py-3 border-2 border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!formData.name.trim()}
            className="flex-1 px-4 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            {member ? 'Update' : 'Add'} Member
          </button>
        </div>
      </div>
    </Modal>
  );
}

