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
          className="group relative p-8 bg-gradient-to-br from-white to-green-50 border-2 border-green-200 rounded-2xl hover:border-green-500 hover:shadow-2xl hover:shadow-green-200/50 hover:scale-105 transition-all duration-300 text-left cursor-pointer w-full overflow-hidden"
          type="button"
        >
          {/* Animated background effect */}
          <div className="absolute inset-0 bg-gradient-to-r from-green-100/0 to-green-100/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          
          <div className="relative z-10">
            <div className="text-5xl mb-4 transform group-hover:scale-110 transition-transform duration-300">⚡</div>
            <h3 className="text-2xl font-bold mb-2 text-gray-900 group-hover:text-green-700 transition-colors">Quick Setup</h3>
            <div className="inline-block bg-green-100 text-green-700 font-semibold px-3 py-1 rounded-full mb-4 text-sm">~2 minutes</div>
            
            <div className="text-left space-y-2 mb-6">
              <p className="text-gray-700 font-semibold">Includes:</p>
              <ul className="space-y-1.5 text-gray-600">
                <li className="flex items-start gap-2">
                  <span className="text-green-500 font-bold flex-shrink-0 mt-0.5">✓</span> 
                  <span className="flex-1">Essential info (location, diet, allergies)</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-500 font-bold flex-shrink-0 mt-0.5">✓</span> 
                  <span className="flex-1">Cuisine preferences</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-500 font-bold flex-shrink-0 mt-0.5">✓</span> 
                  <span className="flex-1">Why joining Mealy</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-500 font-bold flex-shrink-0 mt-0.5">✓</span> 
                  <span className="flex-1">Notification settings</span>
                </li>
              </ul>
            </div>
            
            <div className="text-sm text-gray-600 bg-white/60 rounded-lg p-2 inline-block">
              💡 You can add more details later
            </div>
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
            group relative p-8 border-2 rounded-2xl transition-all duration-300 text-left w-full overflow-visible
            ${quickCompleted
              ? 'bg-gradient-to-br from-white via-blue-50 to-purple-50 border-blue-300 hover:border-blue-500 hover:shadow-2xl hover:shadow-blue-200/50 hover:scale-105 cursor-pointer'
              : 'bg-gradient-to-br from-gray-100 to-gray-200 border-gray-300 cursor-not-allowed opacity-60'
            }
          `}
          type="button"
          title={!quickCompleted ? 'Complete Quick Setup first' : ''}
        >
          {/* Animated background effect for unlocked state */}
          {quickCompleted && (
            <div className="absolute inset-0 bg-gradient-to-r from-blue-100/0 to-purple-100/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl"></div>
          )}
          
          {quickCompleted ? (
            <div className="absolute -top-2.5 -right-2.5 bg-gradient-to-r from-green-500 to-emerald-500 text-white px-3.5 py-1.5 rounded-full text-xs font-semibold shadow-lg animate-pulse whitespace-nowrap z-20">
              Recommended
            </div>
          ) : (
            <div className="absolute -top-2.5 -right-2.5 bg-gray-400 text-white px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap z-20">
              Locked
            </div>
          )}
          
          <div className="relative z-10">
            <div className={`text-5xl mb-4 transform transition-transform duration-300 ${quickCompleted ? 'group-hover:scale-110' : ''}`}>🎯</div>
            <h3 className={`text-2xl font-bold mb-2 transition-colors ${quickCompleted ? 'text-gray-900 group-hover:text-blue-700' : 'text-gray-600'}`}>
              Detailed Setup
            </h3>
            {quickCompleted ? (
              <div className="inline-block bg-blue-100 text-blue-700 font-semibold px-3 py-1 rounded-full mb-4 text-sm">~3 minutes</div>
            ) : (
              <div className="text-gray-500 font-semibold mb-4 text-sm">Complete Quick Setup first</div>
            )}
            
            <div className="text-left space-y-2 mb-6">
              <p className={`font-semibold ${quickCompleted ? 'text-gray-700' : 'text-gray-500'}`}>
                {quickCompleted ? 'Additional details (after Quick Setup):' : 'Additional details (available after Quick Setup):'}
              </p>
              <ul className={`space-y-1.5 ${quickCompleted ? 'text-gray-600' : 'text-gray-500'}`}>
                <li className="flex items-start gap-2">
                  <span className={`font-bold flex-shrink-0 mt-0.5 ${quickCompleted ? 'text-green-500' : 'text-gray-400'}`}>✓</span> 
                  <span className="flex-1">Household members</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className={`font-bold flex-shrink-0 mt-0.5 ${quickCompleted ? 'text-green-500' : 'text-gray-400'}`}>✓</span> 
                  <span className="flex-1">Time & budget preferences</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className={`font-bold flex-shrink-0 mt-0.5 ${quickCompleted ? 'text-green-500' : 'text-gray-400'}`}>✓</span> 
                  <span className="flex-1">Kitchen equipment</span>
                </li>
              </ul>
            </div>
            
            <div className={`rounded-lg p-3 mt-4 border ${quickCompleted ? 'bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-200' : 'bg-gray-200 border-gray-300'}`}>
              <div className={`text-sm font-semibold mb-1 ${quickCompleted ? 'text-gray-900' : 'text-gray-600'}`}>
                🎁 Bonus Reward:
              </div>
              <div className={`text-sm ${quickCompleted ? 'text-gray-700' : 'text-gray-500'}`}>
                Unlock 50 bonus points + 3 premium recipes
              </div>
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

