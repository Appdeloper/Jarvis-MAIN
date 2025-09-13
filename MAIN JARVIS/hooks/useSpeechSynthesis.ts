import { useState, useEffect, useCallback, useRef } from 'react';

const isSpeechSynthesisSupported = typeof window !== 'undefined' && !!window.speechSynthesis;

export const useSpeechSynthesis = (onEndCallback: () => void) => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const synthRef = useRef<SpeechSynthesis | null>(
    isSpeechSynthesisSupported ? window.speechSynthesis : null
  );
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    if (!isSpeechSynthesisSupported) return;

    const handleVoicesChanged = () => {
      if (synthRef.current) {
        setVoices(synthRef.current.getVoices());
      }
    };
    
    handleVoicesChanged();
    
    if (synthRef.current) {
        synthRef.current.addEventListener('voiceschanged', handleVoicesChanged);
    }
    
    return () => {
        if (synthRef.current) {
            synthRef.current.removeEventListener('voiceschanged', handleVoicesChanged);
            synthRef.current.cancel();
        }
    };
  }, []);

  const speak = useCallback((text: string, rate = 1, pitch = 1) => {
    if (!synthRef.current || isSpeaking || !isSpeechSynthesisSupported) return;

    const utterance = new SpeechSynthesisUtterance(text);
    
    if (voices.length > 0) {
      const preferredVoices = [
          'Google UK English Male',
          'Microsoft David - English (United States)',
          'Daniel',
          'Alex'
      ];
      let selectedVoice = voices.find(voice => preferredVoices.includes(voice.name));
      if (!selectedVoice) {
          selectedVoice = voices.find(voice => voice.lang.startsWith('en') && voice.name.toLowerCase().includes('male'));
      }
      if (!selectedVoice) {
          selectedVoice = voices.find(voice => voice.lang === 'en-GB' || voice.lang === 'en-US');
      }
      if (selectedVoice) {
        utterance.voice = selectedVoice;
      }
    }
    
    utterance.pitch = pitch;
    utterance.rate = rate;
    utterance.volume = 1;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => {
      setIsSpeaking(false);
      onEndCallback();
    };
    utterance.onerror = (event) => {
      console.error('SpeechSynthesis Error', event);
      setIsSpeaking(false);
      onEndCallback();
    };

    synthRef.current.speak(utterance);
  }, [isSpeaking, onEndCallback, voices]);
  
  const stopSpeaking = useCallback(() => {
    if (synthRef.current) {
      synthRef.current.cancel();
      setIsSpeaking(false);
    }
  }, []);

  return { isSpeaking, speak, stopSpeaking, isSupported: isSpeechSynthesisSupported };
};