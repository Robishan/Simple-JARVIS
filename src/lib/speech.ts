/**
 * Speech Recognition and Synthesis manager for J.A.R.V.I.S.
 */

// Define SpeechRecognition types for browsers
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

export interface SpeechRecognitionManager {
  startListening: (
    onResult: (transcript: string, isFinal: boolean) => void,
    onError: (error: string) => void,
    onEnd: () => void
  ) => void;
  stopListening: () => void;
  isSupported: boolean;
}

export function createSpeechRecognition(): SpeechRecognitionManager {
  const SpeechRecognitionClass =
    typeof window !== 'undefined'
      ? window.SpeechRecognition || window.webkitSpeechRecognition
      : null;

  let recognitionInstance: any = null;

  return {
    isSupported: !!SpeechRecognitionClass,
    startListening: (onResult, onError, onEnd) => {
      if (!SpeechRecognitionClass) {
        onError('Web Speech API is not supported in this browser environment. Please use keyboard input.');
        return;
      }

      try {
        if (recognitionInstance) {
          recognitionInstance.abort();
        }

        recognitionInstance = new SpeechRecognitionClass();
        recognitionInstance.continuous = false;
        recognitionInstance.interimResults = true;
        recognitionInstance.lang = 'en-US';

        recognitionInstance.onresult = (event: any) => {
          let interimTranscript = '';
          let finalTranscript = '';

          for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
              finalTranscript += event.results[i][0].transcript;
            } else {
              interimTranscript += event.results[i][0].transcript;
            }
          }

          if (finalTranscript) {
            onResult(finalTranscript, true);
          } else if (interimTranscript) {
            onResult(interimTranscript, false);
          }
        };

        recognitionInstance.onerror = (event: any) => {
          console.warn('SpeechRecognition error:', event.error);
          onError(event.error === 'not-allowed' ? 'Microphone permission denied.' : `Speech error: ${event.error}`);
        };

        recognitionInstance.onend = () => {
          onEnd();
        };

        recognitionInstance.start();
      } catch (err: any) {
        onError(err.message || 'Failed to start speech recognition.');
        onEnd();
      }
    },
    stopListening: () => {
      if (recognitionInstance) {
        try {
          recognitionInstance.stop();
        } catch {
          // Ignore
        }
      }
    },
  };
}

/**
 * Text-To-Speech Synthesis helper
 */
export function speakText(
  text: string,
  options: {
    muted?: boolean;
    rate?: number;
    pitch?: number;
    onStart?: () => void;
    onEnd?: () => void;
    onError?: () => void;
  } = {}
) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return;
  }

  if (options.muted) {
    return;
  }

  // Cancel any currently playing speech to prevent overlap
  window.speechSynthesis.cancel();

  // Strip complex markdown tokens for cleaner spoken output
  const cleanSpokenText = text
    .replace(/[*_#`~[\]()]/g, '')
    .replace(/https?:\/\/\S+/g, 'link')
    .trim();

  if (!cleanSpokenText) {
    return;
  }

  const utterance = new SpeechSynthesisUtterance(cleanSpokenText);
  utterance.rate = options.rate ?? 1.0;
  utterance.pitch = options.pitch ?? 0.95;

  // Attempt to select a formal British/refined voice for J.A.R.V.I.S.
  const voices = window.speechSynthesis.getVoices();
  const preferredVoice = voices.find(
    (v) =>
      (v.name.includes('UK') || v.name.includes('British') || v.name.includes('English United Kingdom') || v.name.includes('Daniel') || v.name.includes('Oliver') || v.name.includes('George')) &&
      v.lang.startsWith('en')
  ) || voices.find((v) => v.name.includes('Male') && v.lang.startsWith('en')) || voices.find((v) => v.lang.startsWith('en'));

  if (preferredVoice) {
    utterance.voice = preferredVoice;
  }

  utterance.onstart = () => {
    options.onStart?.();
  };

  utterance.onend = () => {
    options.onEnd?.();
  };

  utterance.onerror = () => {
    options.onError?.();
    options.onEnd?.();
  };

  window.speechSynthesis.speak(utterance);
}

export function stopSpeaking() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}
