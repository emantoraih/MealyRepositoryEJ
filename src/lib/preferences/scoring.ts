/**
 * Profile completion score calculation and bonus points
 */

export interface UserPreferences {
  country?: string;
  country_live?: string;
  diet_types?: string[];
  diet_other?: string;
  diet_type?: string; // Legacy support
  allergies?: string[];
  allergies_other?: string;
  health_conditions?: string[]; // Primary user's health conditions
  health_conditions_other?: string;
  favorite_cuisines?: string[];
  goals?: string[];
  typical_cooking_time?: string;
  budget_range?: string;
  kitchen_equipment?: string[];
  notification_method?: string;
  notification_times?: string[];
  phone_number?: string;
}

export interface HouseholdMember {
  id?: string;
  name: string;
  type: 'adult' | 'child' | 'teen';
  diet_type?: string; // Legacy: single diet type (kept for backward compatibility)
  diet_types?: string[]; // New: multiple diet types (array)
  diet_other?: string; // Custom diet requirements
  allergies?: string[];
  allergies_other?: string; // Custom allergies text
  health_conditions?: string[];
  health_conditions_other?: string; // Custom health conditions text
  dislikes?: string[];
  favorites?: string[];
  spice_tolerance?: string;
  is_picky_eater?: boolean;
  texture_sensitivities?: string[];
  health_conditions?: string[]; // Health conditions per member
  notes?: string;
}

/**
 * Calculate profile completion score (0-100)
 */
export function calculateCompletionScore(
  formData: UserPreferences,
  householdMembers: HouseholdMember[] = []
): number {
  let score = 0;

  // Essential Info (45 points total)
  if (formData.country) score += 2;
  if (formData.country_live) score += 3;
  // Support both old diet_type (single) and new diet_types (array)
  if ((formData.diet_types && formData.diet_types.length > 0) || formData.diet_type) {
    score += 15;
  }
  if (formData.allergies && Array.isArray(formData.allergies)) {
    score += 10; // Count even if empty (confirmed no allergies)
  }
  // Health conditions (optional but adds to completion)
  if (formData.health_conditions && Array.isArray(formData.health_conditions)) {
    score += 5; // Count even if empty (confirmed no health conditions)
  }
  if (formData.favorite_cuisines && formData.favorite_cuisines.length >= 2) {
    score += 10;
  }

  // Goals & Preferences (10 points)
  if (formData.goals && formData.goals.length > 0) {
    score += 10;
  }

  // Household (20 points)
  if (householdMembers.length > 0) {
    score += 10; // Base for adding members
    // +2 per detailed member profile
    householdMembers.forEach((member) => {
      let memberScore = 0;
      if (member.diet_type) memberScore++;
      if (member.allergies && member.allergies.length > 0) memberScore++;
      if (member.dislikes && member.dislikes.length > 0) memberScore++;
      if (member.favorites && member.favorites.length > 0) memberScore++;
      if (member.spice_tolerance) memberScore++;

      if (memberScore >= 3) score += 2; // Well-detailed member
    });
  }

  // Time & Budget (10 points)
  if (formData.typical_cooking_time) score += 5;
  if (formData.budget_range) score += 5;

  // Kitchen Equipment (10 points)
  if (formData.kitchen_equipment && formData.kitchen_equipment.length >= 3) {
    score += 10;
  }

  // Notifications (10 points)
  if (formData.notification_method) score += 5;
  if (formData.notification_times && formData.notification_times.length > 0) {
    score += 5;
  }

  return Math.min(score, 100); // Cap at 100
}

/**
 * Calculate bonus points
 */
export function calculateBonusPoints(
  formData: UserPreferences,
  householdMembers: HouseholdMember[] = [],
  completedSections: string[] = []
): number {
  let points = 0;

  // Section completion bonuses
  completedSections.forEach(() => {
    points += 10; // +10 per completed section
  });

  // Household member bonuses
  householdMembers.forEach(() => {
    points += 15; // +15 per member added
  });

  // 100% completion bonus
  const completionScore = calculateCompletionScore(formData, householdMembers);
  if (completionScore === 100) {
    points += 50; // Big bonus for completion
  }

  return points;
}

/**
 * Get score color class
 */
export function getScoreColor(score: number): string {
  if (score < 40) return 'text-red-600';
  if (score < 70) return 'text-yellow-600';
  return 'text-green-600';
}

/**
 * Get score label
 */
export function getScoreLabel(score: number): string {
  if (score < 40) return 'Getting Started';
  if (score < 70) return 'Good Progress';
  if (score < 90) return 'Almost There';
  return 'Profile Master!';
}

/**
 * Get score message
 */
export function getScoreMessage(score: number): string {
  if (score < 40) {
    return 'Keep going! Fill out more sections for better recommendations.';
  }
  if (score < 70) {
    return 'Great progress! A few more details will unlock premium features.';
  }
  if (score < 90) {
    return "You're almost there! Complete your profile for the best experience.";
  }
  return "🌟 Amazing! You'll get the most personalized meal plans.";
}

