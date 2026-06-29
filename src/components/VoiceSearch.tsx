import React, { useState, useEffect } from 'react';
import { Mic, MicOff, AlertCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { motion, AnimatePresence } from 'motion/react';

export const VoiceSearch: React.FC = () => {
  const { searchQuery, setSearchQuery, addToast, t } = useApp();
  const [isListening, setIsListening] = useState(false);
  const [recognition, setRecognition] = useState<any>(null);

  useEffect(() => {
    // Check browser compatibility
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      
      // Set language automatically based on current app language
      rec.lang = 'bn-BD,en-US'; 

      rec.onstart = () => {
        setIsListening(true);
      };

      rec.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          setSearchQuery(transcript);
          addToast(`${t('Voice Search')}: "${transcript}"`, 'success');
        }
        setIsListening(false);
      };

      rec.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
        if (event.error === 'not-allowed') {
          addToast('Microphone access denied. Please enable microphone permissions.', 'warning');
        } else {
          addToast(`Voice search error: ${event.error}`, 'error');
        }
      };

      rec.onend = () => {
        setIsListening(false);
      };

      setRecognition(rec);
    }
  }, [addToast, t, setSearchQuery]);

  const toggleListening = () => {
    if (!recognition) {
      addToast(t('Voice search not supported.'), 'warning');
      return;
    }

    if (isListening) {
      recognition.stop();
    } else {
      try {
        // Set dynamic language prior to starting
        recognition.lang = document.documentElement.lang === 'bn' ? 'bn-BD' : 'en-US';
        recognition.start();
      } catch (error) {
        console.error('Error starting recognition:', error);
        recognition.stop();
      }
    }
  };

  return (
    <div className="relative flex items-center">
      <button
        onClick={toggleListening}
        type="button"
        className={`p-2 rounded-lg transition-all relative ${
          isListening
            ? 'bg-red-500 text-white shadow-lg shadow-red-500/30'
            : 'text-gray-400 hover:text-indigo-600 hover:bg-gray-100 dark:text-zinc-500 dark:hover:text-indigo-400 dark:hover:bg-zinc-900'
        }`}
        title={t('Click to search with voice')}
        id="voice-search-btn"
      >
        {isListening ? (
          <Mic className="w-4 h-4 animate-pulse" />
        ) : (
          <Mic className="w-4 h-4" />
        )}

        {/* Pulse effect rings */}
        {isListening && (
          <span className="absolute inset-0 rounded-lg bg-red-500 animate-ping opacity-25"></span>
        )}
      </button>

      {/* Popover overlay when listening */}
      <AnimatePresence>
        {isListening && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            className="absolute right-0 top-12 z-50 w-64 p-4 rounded-2xl bg-white dark:bg-zinc-950 border border-gray-100 dark:border-zinc-850 shadow-xl"
            id="voice-search-listening-card"
          >
            <div className="flex flex-col items-center justify-center text-center gap-3">
              <div className="relative">
                <div className="p-3 bg-red-100 dark:bg-red-950/40 rounded-full text-red-500">
                  <Mic className="w-6 h-6 animate-bounce" />
                </div>
                <div className="absolute -inset-1 rounded-full border border-red-500 animate-ping opacity-40"></div>
              </div>
              <div>
                <p className="font-semibold text-zinc-900 dark:text-white text-sm">{t('Listening...')}</p>
                <p className="text-2xs text-gray-400 mt-1">{t('Speak now...')}</p>
              </div>
              <div className="w-full h-[1px] bg-gray-100 dark:bg-zinc-850 my-1"></div>
              <p className="text-3xs text-gray-500 dark:text-zinc-400 italic">
                {t('Try saying: "headphones" or "shoes"')}
              </p>
              <button
                onClick={() => recognition.stop()}
                className="mt-1 px-3 py-1.5 rounded-xl bg-gray-100 hover:bg-gray-250 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-350 text-2xs font-semibold"
                id="voice-search-cancel-btn"
              >
                Cancel
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
