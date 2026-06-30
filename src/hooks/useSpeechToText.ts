import { useState, useEffect, useRef } from 'react';

export function useSpeechToText(onTranscript: (text: string) => void) {
  const [isListening, setIsListening] = useState(false);
  const [lang, setLang] = useState('en-IN');
  const [supported, setSupported] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      setSupported(true);
      // Auto-detect from browser locale, falling back to en-IN (Indian English, which handles bilingual English/Hindi very well)
      const browserLang = window.navigator.language || 'en-IN';
      setLang(browserLang);
    }
  }, []);

  const startListening = (selectedLang = lang) => {
    setError(null);
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError("Speech recognition is not supported in this browser.");
      return;
    }

    try {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }

      const rec = new SpeechRecognition();
      // Ensure continuous listening so the user has to explicitly press the stop button
      rec.continuous = true;
      rec.interimResults = false; // Only send finalized blocks to prevent intermediate duplicates
      
      // Auto-configure the language based on detection or browser environment
      rec.lang = selectedLang;

      rec.onstart = () => {
        setIsListening(true);
      };

      rec.onresult = (event: any) => {
        let resultText = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            resultText += event.results[i][0].transcript + ' ';
          }
        }
        if (resultText.trim()) {
          onTranscript(resultText.trim());
        }
      };

      rec.onerror = (event: any) => {
        console.error("Speech recognition error:", event);
        if (event.error === 'not-allowed') {
          setError("Microphone permission was denied.");
        } else if (event.error === 'no-speech') {
          // Silent or ignored, non-fatal for continuous mode
          console.warn("No speech detected.");
        } else {
          setError(`Voice input error: ${event.error}`);
        }
        setIsListening(false);
      };

      rec.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = rec;
      rec.start();
    } catch (err: any) {
      console.error("Failed to start speech recognition:", err);
      setError(err.message || "Failed to start voice input.");
      setIsListening(false);
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (err) {
        console.warn("Error stopping recognition:", err);
      }
    }
    setIsListening(false);
  };

  const changeLanguage = (newLang: string) => {
    setLang(newLang);
    if (isListening) {
      // Restart with the new language automatically
      stopListening();
      setTimeout(() => {
        startListening(newLang);
      }, 200);
    }
  };

  // Ensure clean up on component unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch (err) {
          // ignore
        }
      }
    };
  }, []);

  return {
    isListening,
    supported,
    lang,
    changeLanguage,
    error,
    startListening,
    stopListening,
    toggleListening: () => {
      if (isListening) {
        stopListening();
      } else {
        startListening();
      }
    }
  };
}
