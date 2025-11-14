import { useNavigate } from 'react-router-dom';
import { Mic, ArrowRight } from 'lucide-react';

export default function CaptureIntro() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-teal-50 flex items-center justify-center px-4 py-12">
      <div className="max-w-2xl w-full text-center">
        <div className="mb-8">
          <div className="inline-flex items-center justify-center w-24 h-24 bg-[var(--accent)] rounded-full mb-6">
            <Mic className="text-white" size={48} />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Add Food Items with Your Voice
          </h1>
          <p className="text-xl text-gray-700 mb-2">
            Simply speak what you have, and we'll add it to your inventory!
          </p>
          <p className="text-gray-600">
            Say things like "3 apples, 2 liters of milk, and a loaf of bread"
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-xl p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">How It Works</h2>
          <div className="grid md:grid-cols-3 gap-6 text-left">
            <div>
              <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-full mb-3">
                <span className="text-blue-600 font-bold text-lg">1</span>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Click Voice Button</h3>
              <p className="text-sm text-gray-600">
                Tap the microphone icon to start recording your food items
              </p>
            </div>
            <div>
              <div className="flex items-center justify-center w-12 h-12 bg-purple-100 rounded-full mb-3">
                <span className="text-purple-600 font-bold text-lg">2</span>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Speak Naturally</h3>
              <p className="text-sm text-gray-600">
                List your items clearly - quantities, names, and descriptions
              </p>
            </div>
            <div>
              <div className="flex items-center justify-center w-12 h-12 bg-green-100 rounded-full mb-3">
                <span className="text-green-600 font-bold text-lg">3</span>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Review & Add</h3>
              <p className="text-sm text-gray-600">
                Check the parsed items and add them to your inventory
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={() => navigate('/capture')}
            className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-[var(--accent)] text-white rounded-lg hover:opacity-90 transition-all font-semibold text-lg shadow-lg hover:shadow-xl"
          >
            Start Voice Capture
            <ArrowRight size={24} />
          </button>
          <button
            onClick={() => navigate('/dashboard')}
            className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white text-gray-700 rounded-lg hover:bg-gray-50 transition-all font-semibold text-lg border-2 border-gray-200"
          >
            I'll do this later
          </button>
        </div>
      </div>
    </div>
  );
}
