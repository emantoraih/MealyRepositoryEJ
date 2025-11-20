import { Mic, Keyboard } from 'lucide-react';
import Modal from '../Modal';

interface AddItemChoiceProps {
  isOpen: boolean;
  onClose: () => void;
  onVoiceSelect: () => void;
  onManualSelect: () => void;
}

export default function AddItemChoice({
  isOpen,
  onClose,
  onVoiceSelect,
  onManualSelect,
}: AddItemChoiceProps) {
  if (!isOpen) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add Item" size="md">
      <div className="space-y-6">
        <p className="text-center text-gray-600 text-base">
          Choose how you want to add items
        </p>

        <div className="space-y-4">
          {/* Voice Input Card */}
          <button
            onClick={onVoiceSelect}
            className="w-full p-6 border-2 border-gray-200 rounded-xl hover:border-[#10B981] transition-all duration-300 hover:shadow-lg group"
          >
            <div className="flex flex-col items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-green-50 flex items-center justify-center group-hover:bg-[#10B981] transition-colors duration-300">
                <Mic 
                  size={32} 
                  className="text-[#10B981] group-hover:text-white transition-colors duration-300"
                />
              </div>
              <div className="text-center">
                <h3 className="text-lg font-semibold text-gray-900 mb-1">
                  Voice Input
                </h3>
                <p className="text-sm text-gray-600">
                  Speak your items
                </p>
              </div>
            </div>
          </button>

          {/* Manual Input Card */}
          <button
            onClick={onManualSelect}
            className="w-full p-6 border-2 border-gray-200 rounded-xl hover:border-[#3B82F6] transition-all duration-300 hover:shadow-lg group"
          >
            <div className="flex flex-col items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-blue-50 flex items-center justify-center group-hover:bg-[#3B82F6] transition-colors duration-300">
                <Keyboard 
                  size={32} 
                  className="text-[#3B82F6] group-hover:text-white transition-colors duration-300"
                />
              </div>
              <div className="text-center">
                <h3 className="text-lg font-semibold text-gray-900 mb-1">
                  Manual Input
                </h3>
                <p className="text-sm text-gray-600">
                  Type item details
                </p>
              </div>
            </div>
          </button>
        </div>
      </div>
    </Modal>
  );
}

