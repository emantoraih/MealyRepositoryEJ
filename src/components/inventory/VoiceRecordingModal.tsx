import { useState, useEffect, useRef } from 'react';
import { Mic, MicOff } from 'lucide-react';
import Modal from '../Modal';
import { VoiceRecorder, parseInventoryItems, ParsedItem } from '../../lib/voiceProcessing';

interface VoiceRecordingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: (items: ParsedItem[]) => void;
}

export default function VoiceRecordingModal({
  isOpen,
  onClose,
  onComplete,
}: VoiceRecordingModalProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [timer, setTimer] = useState(0);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [recorder] = useState<VoiceRecorder | null>(() => {
    try {
      return new VoiceRecorder();
    } catch (err: any) {
      return null;
    }
  });
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const autoStopTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
      if (autoStopTimeoutRef.current) {
        clearTimeout(autoStopTimeoutRef.current);
      }
      if (recorder?.isActive()) {
        recorder.stop();
      }
    };
  }, [recorder]);

  // Timer effect
  useEffect(() => {
    if (!isRecording) {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
        timerIntervalRef.current = null;
      }
      return;
    }

    timerIntervalRef.current = setInterval(() => {
      setTimer(t => t + 1);
    }, 1000);

    return () => {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
    };
  }, [isRecording]);

  // Check browser support
  useEffect(() => {
    if (isOpen && !recorder) {
      setError('Voice input is not supported in this browser. Please use manual input.');
    }
  }, [isOpen, recorder]);

  const startRecording = () => {
    if (!recorder) {
      setError('Voice recorder not available');
      return;
    }

    setError(null);
    setTranscript('');
    setTimer(0);
    setIsRecording(true);

    try {
      recorder.start((text: string) => {
        setTranscript(text);
      });

      // Auto-stop after 30 seconds
      autoStopTimeoutRef.current = setTimeout(() => {
        if (isRecording) {
          stopRecording();
        }
      }, 30000);
    } catch (err: any) {
      setError(err.message || 'Failed to start recording');
      setIsRecording(false);
    }
  };

  const stopRecording = () => {
    if (!recorder) return;

    try {
      const finalTranscript = recorder.stop();
      setTranscript(finalTranscript);
      setIsRecording(false);

      if (autoStopTimeoutRef.current) {
        clearTimeout(autoStopTimeoutRef.current);
        autoStopTimeoutRef.current = null;
      }

      // Don't automatically process - let user review and press "Process" button
      // Clear any previous errors
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to stop recording');
      setIsRecording(false);
    }
  };

  const handleProcess = () => {
    if (!transcript.trim()) {
      setError('No speech detected. Please record again.');
      return;
    }

    const items = parseInventoryItems(transcript);
    if (items.length === 0) {
      setError('Could not parse items from your speech. Please try again or use manual input.');
      return;
    }

    // Clear error and complete
    setError(null);
    onComplete(items);
  };

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleClose = () => {
    if (isRecording) {
      stopRecording();
    }
    setTimer(0);
    setTranscript('');
    setError(null);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Voice Input" size="lg">
      <div className="space-y-6">
        <p className="text-center text-gray-600 text-base">
          Click the microphone button and speak your inventory items
        </p>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        {/* Recording Area */}
        <div className="flex flex-col items-center gap-4 py-6">
          <button
            onClick={isRecording ? stopRecording : startRecording}
            disabled={!recorder}
            className={`w-32 h-32 rounded-full flex flex-col items-center justify-center transition-all duration-300 ${
              isRecording
                ? 'bg-red-500 hover:bg-red-600 animate-pulse'
                : 'bg-[#10B981] hover:bg-[#059669]'
            } text-white shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {isRecording ? (
              <MicOff size={48} className="text-white" />
            ) : (
              <Mic size={48} className="text-white" />
            )}
            {isRecording && (
              <span className="text-white text-lg font-semibold mt-2">
                {formatTime(timer)}
              </span>
            )}
          </button>

          {isRecording && (
            <p className="text-[#10B981] font-semibold text-lg animate-pulse">
              Recording...
            </p>
          )}
          {!isRecording && transcript && (
            <p className="text-gray-600 font-medium text-base">
              Recording stopped. Review transcript below and click "Process" to continue.
            </p>
          )}
        </div>

        {/* Example Text */}
        <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
          <p className="text-sm font-semibold text-gray-700 mb-2">Example:</p>
          <p className="text-sm text-gray-600 italic">
            "I have 3 apples, 2 liters of milk, and a loaf of bread"
          </p>
        </div>

        {/* Transcript Preview */}
        {transcript && (
          <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
            <p className="text-sm font-semibold text-blue-700 mb-2">Heard:</p>
            <p className="text-sm text-blue-900">{transcript}</p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-3 pt-4">
          <button
            onClick={handleClose}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors font-medium"
          >
            Cancel
          </button>
          <button
            onClick={handleProcess}
            disabled={!transcript.trim() || isRecording}
            className="flex-1 px-4 py-2 bg-[var(--accent)] text-white rounded-lg hover:opacity-90 transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {transcript.trim() ? 'Process & Add Items' : 'Process'}
          </button>
        </div>

        {/* Info message when transcript is ready */}
        {transcript.trim() && !isRecording && (
          <p className="text-xs text-center text-gray-500">
            💡 Review the transcript above. Click "Process & Add Items" to parse and add items to your inventory.
          </p>
        )}
      </div>
    </Modal>
  );
}

