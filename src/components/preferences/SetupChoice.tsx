import Modal from '../Modal';

interface SetupChoiceProps {
  isOpen: boolean;
  onSelect: (type: 'quick' | 'detailed') => void;
  quickCompleted?: boolean;
}

export default function SetupChoice({ isOpen, onSelect, quickCompleted = false }: SetupChoiceProps) {
  if (!isOpen) return null;

  return (
    <Modal isOpen={isOpen} onClose={() => {}} title="" size="lg" showCloseButton={false}>
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-3">
          Welcome to Mealy! 👋
        </h2>
        <p className="text-lg text-gray-600">
          Let's personalize your meal planning experience
        </p>
      </div>
      
      <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
        {/* Quick Setup Card */}
        <button
          onClick={() => onSelect('quick')}
          className="group p-8 border-2 border-gray-200 rounded-2xl hover:border-green-500 hover:shadow-xl transition-all text-left cursor-pointer w-full"
          type="button"
        >
          <div className="text-5xl mb-4">⚡</div>
          <h3 className="text-2xl font-bold mb-2">Quick Setup</h3>
          <div className="text-green-600 font-semibold mb-4">~2 minutes</div>
          
          <div className="text-left space-y-2 mb-6">
            <p className="text-gray-700 font-medium">Includes:</p>
            <ul className="space-y-1 text-gray-600">
              <li className="flex items-center gap-2">
                <span className="text-green-500">✓</span> Essential info (location, diet, allergies)
              </li>
              <li className="flex items-center gap-2">
                <span className="text-green-500">✓</span> Cuisine preferences
              </li>
              <li className="flex items-center gap-2">
                <span className="text-green-500">✓</span> Why joining Mealy
              </li>
              <li className="flex items-center gap-2">
                <span className="text-green-500">✓</span> Notification settings
              </li>
            </ul>
          </div>
          
          <div className="text-sm text-gray-500">
            💡 You can add more details later
          </div>
        </button>
        
        {/* Detailed Setup Card */}
        <button
          onClick={() => {
            if (!quickCompleted) {
              // If Quick not completed, force Quick setup first
              onSelect('quick');
            } else {
              onSelect('detailed');
            }
          }}
          disabled={!quickCompleted}
          className={`
            group relative p-8 border-2 rounded-2xl transition-all text-left w-full
            ${quickCompleted
              ? 'border-green-500 bg-green-50 hover:shadow-xl cursor-pointer'
              : 'border-gray-300 bg-gray-100 cursor-not-allowed opacity-60'
            }
          `}
          type="button"
          title={!quickCompleted ? 'Complete Quick Setup first' : ''}
        >
          {quickCompleted ? (
            <div className="absolute -top-3 -right-3 bg-green-500 text-white px-4 py-1 rounded-full text-sm font-semibold">
              Recommended
            </div>
          ) : (
            <div className="absolute -top-3 -right-3 bg-gray-400 text-white px-4 py-1 rounded-full text-sm font-semibold">
              Locked
            </div>
          )}
          
          <div className="text-5xl mb-4">🎯</div>
          <h3 className="text-2xl font-bold mb-2">Detailed Setup</h3>
          {quickCompleted ? (
            <div className="text-green-600 font-semibold mb-4">~5 minutes</div>
          ) : (
            <div className="text-gray-500 font-semibold mb-4">Complete Quick Setup first</div>
          )}
          
          <div className="text-left space-y-2 mb-6">
            <p className="text-gray-700 font-medium">
              {quickCompleted ? 'Additional details (after Quick Setup):' : 'Additional details (available after Quick Setup):'}
            </p>
            <ul className="space-y-1 text-gray-600">
              <li className="flex items-center gap-2">
                <span className="text-green-500">✓</span> Household members (with health conditions)
              </li>
              <li className="flex items-center gap-2">
                <span className="text-green-500">✓</span> Time & budget preferences
              </li>
              <li className="flex items-center gap-2">
                <span className="text-green-500">✓</span> Kitchen equipment
              </li>
            </ul>
          </div>
          
          <div className="bg-white rounded-lg p-3 mt-4">
            <div className="text-sm font-semibold text-gray-900 mb-1">
              🎁 Bonus Reward:
            </div>
            <div className="text-sm text-gray-600">
              Unlock 50 bonus points + 3 premium recipes
            </div>
          </div>
        </button>
      </div>
      
      <div className="mt-6 text-center">
        <p className="text-sm text-gray-500">
          🔒 Your data is private and secure • ⏱️ Save and resume anytime
        </p>
      </div>
    </Modal>
  );
}

