import { useState } from 'react';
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
  { value: 'kosher', label: 'Kosher', icon: '✡️' },
  { value: 'gluten-free', label: 'Gluten-Free', icon: '🌾' },
  { value: 'no-restrictions', label: 'No Restrictions', icon: '🍽️' },
];

const commonAllergies = [
  'Peanuts',
  'Tree Nuts',
  'Shellfish',
  'Dairy',
  'Eggs',
  'Soy',
  'Wheat',
  'Fish',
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
      diet_type: undefined,
      allergies: [],
      dislikes: [],
      favorites: [],
      spice_tolerance: 'medium',
      is_picky_eater: false,
      texture_sensitivities: [],
    }
  );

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
              Diet Type (Optional)
            </label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {dietOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() =>
                    setFormData({ ...formData, diet_type: option.value })
                  }
                  className={`
                    p-3 rounded-lg border-2 transition-all
                    ${formData.diet_type === option.value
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

          {/* Allergies */}
          <div>
            <TokenInput
              tokens={formData.allergies || []}
              onTokensChange={(allergies) =>
                setFormData({ ...formData, allergies })
              }
              suggestions={commonAllergies}
              label="Allergies"
              placeholder="Add allergies..."
            />
          </div>

          {/* Dislikes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Dislikes / Won't Eat
            </label>
            <p className="text-sm text-gray-500 mb-2">
              Add any foods they don't like - no limit!
            </p>
            <TokenInput
              tokens={formData.dislikes || []}
              onTokensChange={(dislikes) =>
                setFormData({ ...formData, dislikes })
              }
              label=""
              placeholder="e.g., mushrooms, Brussels sprouts..."
            />
          </div>

          {/* Favorites */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Favorites / Loves
            </label>
            <p className="text-sm text-gray-500 mb-2">
              Add their favorite foods - we'll learn more over time!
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

