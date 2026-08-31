/**
 * Web Speech API helper for J.A.R.V.I.S.
 * Handles Speech-to-Text (SpeechRecognition) & Text-to-Speech (speechSynthesis)
 */

export interface SpeechRecognitionWrapper {
  isSupported: () => boolean;
  startListening: (
    onResult: (transcript: string, isFinal: boolean) => void,
    onError: (error: string) => void,
    onEnd: () => void
  ) => void;
  stop: () => void;
  abort: () => void;
}

export function createSpeechRecognition(): SpeechRecognitionWrapper {
  const SpeechRecognition =
    (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

  let recognitionInstance: any = null;

  return {
    isSupported: () => Boolean(SpeechRecognition),
    startListening: (onResult, onError, onEnd) => {
      if (!SpeechRecognition) {
        onError('Speech recognition not supported in this environment.');
        return;
      }

      try {
        if (recognitionInstance) {
          recognitionInstance.abort();
        }

        const recognition = new SpeechRecognition();
        recognitionInstance = recognition;
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onresult = (event: any) => {
          let currentInterim = '';
          let finalTranscript = '';

          for (let i = event.resultIndex; i < event.results.length; ++i) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
              finalTranscript += transcript;
            } else {
              currentInterim += transcript;
            }
          }

          if (finalTranscript) {
            onResult(finalTranscript.trim(), true);
          } else if (currentInterim) {
            onResult(currentInterim.trim(), false);
          }
        };

        recognition.onerror = (event: any) => {
          onError(event.error || 'Speech recognition error');
        };

        recognition.onend = () => {
          onEnd();
        };

        recognition.start();
      } catch (err: any) {
        onError(err.message || 'Failed to start speech recognition');
      }
    },
    stop: () => {
      if (recognitionInstance) {
        try {
          recognitionInstance.stop();
        } catch (e) {
          // ignore
        }
      }
    },
    abort: () => {
      if (recognitionInstance) {
        try {
          recognitionInstance.abort();
        } catch (e) {
          // ignore
        }
      }
    },
  };
}

export interface SpeakOptions {
  text: string;
  rate?: number;
  pitch?: number;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (err: any) => void;
}

export function speakWithJarvisVoice(options: SpeakOptions) {
  if (!('speechSynthesis' in window)) {
    options.onError?.('Speech synthesis not supported');
    return;
  }

  // Cancel any ongoing utterance
  window.speechSynthesis.cancel();

  // Strip markdown formatting symbols for natural vocal reading
  const cleanText = options.text
    .replace(/\*\*/g, '')
    .replace(/\*/g, '')
    .replace(/`/g, '')
    .replace(/#/g, '')
    .trim();

  if (!cleanText) return;

  const utterance = new SpeechSynthesisUtterance(cleanText);
  utterance.rate = options.rate ?? 1.05;
  utterance.pitch = options.pitch ?? 0.95;

  // Attempt to select a clear British or neutral English voice if available
  const voices = window.speechSynthesis.getVoices();
  const jarvisVoice = voices.find(
    (v) =>
      v.lang.includes('en-GB') ||
      v.name.includes('Daniel') ||
      v.name.includes('George') ||
      v.name.includes('Oliver') ||
      v.name.includes('Google UK English Male') ||
      v.name.includes('Natural') ||
      v.lang.startsWith('en')
  );

  if (jarvisVoice) {
    utterance.voice = jarvisVoice;
  }

  utterance.onstart = () => {
    options.onStart?.();
  };

  utterance.onend = () => {
    options.onEnd?.();
  };

  utterance.onerror = (err) => {
    options.onError?.(err);
  };

  window.speechSynthesis.speak(utterance);
}

export function stopSpeaking() {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}
