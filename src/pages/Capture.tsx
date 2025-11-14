import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import PrivateNav from '../components/PrivateNav';
import Toast from '../components/Toast';
import { Mic, Type, Camera, Check, Square } from 'lucide-react';

interface ParsedItem {
  name: string;
  quantity: number;
  unit: string;
}

export default function Capture() {
  const [mealyUserId, setMealyUserId] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [transcript, setTranscript] = useState('');
  const [parsedItems, setParsedItems] = useState<ParsedItem[]>([]);
  const [manualInput, setManualInput] = useState('');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    loadUser();
  }, [navigate]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRecording) {
      interval = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  const loadUser = async () => {
    const { data: { session } } = await supabase.auth.getSession();

    if (!session) {
      navigate('/login');
      return;
    }

    const { data: userData } = await supabase
      .from('mealy_users')
      .select('id')
      .eq('auth_user_id', session.user.id)
      .maybeSingle();

    if (userData) {
      setMealyUserId(userData.id);
    }
  };

  const simulateVoiceCapture = () => {
    if (isRecording) {
      setIsRecording(false);
      const mockTranscript = 'I have 3 apples, 2 liters of milk, a loaf of whole wheat bread, 5 eggs, and 500 grams of chicken breast.';
      setTranscript(mockTranscript);

      const mockParsedItems: ParsedItem[] = [
        { name: 'Apples', quantity: 3, unit: 'pieces' },
        { name: 'Milk', quantity: 2, unit: 'liters' },
        { name: 'Whole Wheat Bread', quantity: 1, unit: 'loaf' },
        { name: 'Eggs', quantity: 5, unit: 'pieces' },
        { name: 'Chicken Breast', quantity: 500, unit: 'grams' },
      ];
      setParsedItems(mockParsedItems);
    } else {
      setIsRecording(true);
      setRecordingTime(0);
      setTranscript('');
      setParsedItems([]);
    }
  };

  const parseManualInput = () => {
    if (!manualInput.trim()) {
      setToast({ message: 'Please enter some items', type: 'error' });
      return;
    }

    const items = manualInput.split(',').map((item) => item.trim()).filter((item) => item);
    const parsed: ParsedItem[] = items.map((item) => {
      const quantityMatch = item.match(/^(\d+)\s*(.+)/);
      if (quantityMatch) {
        return {
          name: quantityMatch[2].charAt(0).toUpperCase() + quantityMatch[2].slice(1),
          quantity: parseInt(quantityMatch[1]),
          unit: 'pieces',
        };
      }
      return {
        name: item.charAt(0).toUpperCase() + item.slice(1),
        quantity: 1,
        unit: 'piece',
      };
    });

    setParsedItems(parsed);
    setToast({ message: `Parsed ${parsed.length} items`, type: 'success' });
  };

  const addToInventory = async () => {
    if (!mealyUserId || parsedItems.length === 0) return;

    const itemsToInsert = parsedItems.map((item) => ({
      mealy_user_id: mealyUserId,
      name: item.name,
      quantity: item.quantity,
      unit: item.unit,
      source: transcript ? 'voice' : 'manual',
      category: 'General',
    }));

    const { error } = await supabase.from('inventory_items').insert(itemsToInsert);

    if (error) {
      console.error('Error adding items:', error);
      setToast({ message: 'Failed to add items to inventory', type: 'error' });
    } else {
      setToast({ message: `Added ${parsedItems.length} items to inventory!`, type: 'success' });
      setParsedItems([]);
      setTranscript('');
      setManualInput('');
      setTimeout(() => navigate('/inventory'), 1500);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <PrivateNav />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Capture Food Items</h1>
          <p className="mt-2 text-gray-600">Add items to your inventory using voice or manual entry</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-6">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Mic className="text-blue-600" size={24} />
              </div>
              <h2 className="text-xl font-semibold text-gray-900">Voice Capture</h2>
            </div>

            <div className="mb-6">
              <button
                onClick={simulateVoiceCapture}
                className={`w-full flex items-center justify-center gap-3 px-6 py-4 rounded-lg font-semibold text-lg transition-all ${
                  isRecording
                    ? 'bg-red-500 text-white hover:bg-red-600'
                    : 'bg-[var(--accent)] text-white hover:opacity-90'
                }`}
              >
                {isRecording ? (
                  <>
                    <Square size={24} />
                    Stop Recording ({recordingTime}s)
                  </>
                ) : (
                  <>
                    <Mic size={24} />
                    Start Recording
                  </>
                )}
              </button>
              <p className="text-sm text-gray-500 mt-2 text-center">
                Click to {isRecording ? 'stop' : 'start'} voice recording
              </p>
            </div>

            {transcript && (
              <div className="mb-4">
                <h3 className="font-semibold text-gray-900 mb-2">Transcript:</h3>
                <div className="p-3 bg-gray-50 rounded-lg text-sm text-gray-700">
                  {transcript}
                </div>
              </div>
            )}

            {parsedItems.length > 0 && transcript && (
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Detected Items:</h3>
                <div className="space-y-2 mb-4">
                  {parsedItems.map((item, index) => (
                    <div key={index} className="flex items-center gap-2 p-2 bg-green-50 rounded-lg text-sm">
                      <Check className="text-green-600" size={16} />
                      <span className="font-medium">{item.name}</span>
                      <span className="text-gray-600">- {item.quantity} {item.unit}</span>
                    </div>
                  ))}
                </div>
                <button
                  onClick={addToInventory}
                  className="w-full py-2 px-4 bg-[var(--accent)] text-white rounded-lg hover:opacity-90 transition-all font-medium"
                >
                  Add to Inventory
                </button>
              </div>
            )}
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-purple-100 rounded-lg">
                <Type className="text-purple-600" size={24} />
              </div>
              <h2 className="text-xl font-semibold text-gray-900">Manual Entry</h2>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Enter items (comma-separated)
              </label>
              <textarea
                value={manualInput}
                onChange={(e) => setManualInput(e.target.value)}
                placeholder="e.g., 3 apples, 2 liters milk, bread, 5 eggs"
                rows={6}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--accent)] resize-none"
              />
              <p className="text-sm text-gray-500 mt-1">
                Separate items with commas. Include quantities where applicable.
              </p>
            </div>

            <button
              onClick={parseManualInput}
              className="w-full py-2 px-4 bg-purple-600 text-white rounded-lg hover:opacity-90 transition-all font-medium mb-4"
            >
              Parse Items
            </button>

            {parsedItems.length > 0 && !transcript && (
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Parsed Items:</h3>
                <div className="space-y-2 mb-4">
                  {parsedItems.map((item, index) => (
                    <div key={index} className="flex items-center gap-2 p-2 bg-purple-50 rounded-lg text-sm">
                      <Check className="text-purple-600" size={16} />
                      <span className="font-medium">{item.name}</span>
                      <span className="text-gray-600">- {item.quantity} {item.unit}</span>
                    </div>
                  ))}
                </div>
                <button
                  onClick={addToInventory}
                  className="w-full py-2 px-4 bg-[var(--accent)] text-white rounded-lg hover:opacity-90 transition-all font-medium"
                >
                  Add to Inventory
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 opacity-50">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-3 bg-gray-100 rounded-lg">
              <Camera className="text-gray-400" size={24} />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">OCR Scan</h2>
              <span className="inline-block px-2 py-1 bg-yellow-100 text-yellow-800 text-xs font-medium rounded">
                Coming Soon
              </span>
            </div>
          </div>
          <p className="text-gray-500">
            Scan receipts or product labels to automatically add items to your inventory. This feature is currently in development.
          </p>
        </div>
      </div>

      {toast && (
        <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
      )}
    </div>
  );
}
