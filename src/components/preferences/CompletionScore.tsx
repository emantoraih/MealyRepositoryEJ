import {
  calculateCompletionScore,
  calculateBonusPoints,
  getScoreColor,
  getScoreLabel,
  getScoreMessage,
  type UserPreferences,
  type HouseholdMember,
} from '../../lib/preferences/scoring';

interface CompletionScoreProps {
  formData: UserPreferences;
  householdMembers: HouseholdMember[];
  completedSections: string[];
}

export default function CompletionScore({
  formData,
  householdMembers,
  completedSections,
}: CompletionScoreProps) {
  const score = calculateCompletionScore(formData, householdMembers);
  const bonusPoints = calculateBonusPoints(
    formData,
    householdMembers,
    completedSections
  );
  const scoreColor = getScoreColor(score);
  const scoreLabel = getScoreLabel(score);
  const scoreMessage = getScoreMessage(score);

  const circumference = 2 * Math.PI * 56;
  const offset = circumference * (1 - score / 100);

  return (
    <div className="bg-white border-2 border-gray-200 rounded-xl p-6 sticky top-4">
      <h4 className="text-lg font-semibold text-gray-900 mb-4">
        Profile Strength
      </h4>

      {/* Circular Progress */}
      <div className="flex items-center gap-6 mb-6">
        <div className="relative w-32 h-32">
          <svg className="transform -rotate-90 w-32 h-32">
            <circle
              cx="64"
              cy="64"
              r="56"
              stroke="currentColor"
              strokeWidth="8"
              fill="none"
              className="text-gray-200"
            />
            <circle
              cx="64"
              cy="64"
              r="56"
              stroke="currentColor"
              strokeWidth="8"
              fill="none"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              className={scoreColor}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center flex-col">
            <span className={`text-3xl font-bold ${scoreColor}`}>{score}%</span>
            <span className="text-xs text-gray-500">complete</span>
          </div>
        </div>

        <div className="flex-1">
          <h5 className="font-semibold text-gray-900 mb-2">{scoreLabel}</h5>
          <p className="text-sm text-gray-600">{scoreMessage}</p>
        </div>
      </div>

      {/* Bonus Points */}
      <div className="mb-6 p-4 bg-gradient-to-r from-yellow-50 to-orange-50 border border-yellow-200 rounded-lg">
        <div className="flex items-center gap-3">
          <div className="text-3xl">⭐</div>
          <div>
            <div className="font-bold text-gray-900">{bonusPoints} Bonus Points</div>
            <div className="text-sm text-gray-600">
              {bonusPoints < 100 && 'Complete sections to earn more!'}
              {bonusPoints >= 100 && bonusPoints < 200 && 'Keep it up! Unlock rewards at 200 points.'}
              {bonusPoints >= 200 && "Wow! You've unlocked premium recipes!"}
            </div>
          </div>
        </div>
      </div>

      {/* Completion Reward */}
      {score === 100 && (
        <div className="mt-6 p-4 bg-gradient-to-r from-green-50 to-blue-50 border-2 border-green-500 rounded-lg animate-pulse">
          <div className="text-center">
            <div className="text-4xl mb-2">🎉</div>
            <div className="font-bold text-gray-900 mb-1">Achievement Unlocked!</div>
            <div className="text-sm text-gray-600 mb-3">
              Profile Master - You've completed everything!
            </div>
            <div className="text-sm font-semibold text-green-600">
              +50 Bonus Points • 3 Premium Recipes Unlocked
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

