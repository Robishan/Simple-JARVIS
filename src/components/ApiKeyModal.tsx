import React, { useState, useEffect } from 'react';
import { 
  Key, 
  ShieldCheck, 
  ShieldAlert, 
  Eye, 
  EyeOff, 
  Check, 
  Trash2, 
  X,
  AlertCircle,
  ExternalLink,
  Loader2
} from 'lucide-react';

interface ApiKeyModalProps {
  isOpen: boolean;
  onClose: () => void;
  apiKey: string;
  onSaveKey: (key: string) => void;
  onClearKey: () => void;
}

export const ApiKeyModal: React.FC<ApiKeyModalProps> = ({
  isOpen,
  onClose,
  apiKey,
  onSaveKey,
  onClearKey,
}) => {
  const [inputVal, setInputVal] = useState<string>(apiKey);
  const [showKey, setShowKey] = useState<boolean>(false);
  const [isValidating, setIsValidating] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);

  useEffect(() => {
    setInputVal(apiKey);
    setErrorMessage(null);
    setSaveSuccess(false);
    setIsValidating(false);
  }, [apiKey, isOpen]);

  if (!isOpen) return null;

  const handleValidateAndSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const enteredKey = inputVal.trim();
    
    if (!enteredKey) {
      setErrorMessage('Please enter an API Key before saving.');
      return;
    }

    setIsValidating(true);
    setErrorMessage(null);

    try {
      // Validation Call: test fetch to https://generativelanguage.googleapis.com/v1beta/models?key=ENTERED_KEY
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(enteredKey)}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      if (response.ok) {
        // HTTP 200: save in localStorage, close modal, and update status
        onSaveKey(enteredKey);
        setSaveSuccess(true);
        setIsValidating(false);
        setTimeout(() => {
          setSaveSuccess(false);
          onClose();
        }, 500);
      } else {
        // HTTP 400/403 or other error
        const errorData = await response.json().catch(() => ({}));
        const rawMessage = errorData?.error?.message;
        setIsValidating(false);
        if (response.status === 400 || response.status === 403 || response.status === 401) {
          setErrorMessage('Invalid API Key. Please check permissions.');
        } else {
          setErrorMessage(rawMessage || `Validation failed (${response.status}: ${response.statusText}).`);
        }
      }
    } catch (err: any) {
      setIsValidating(false);
      setErrorMessage(err?.message || 'Network error occurred while validating API Key.');
    }
  };

  const handleClear = () => {
    setInputVal('');
    setErrorMessage(null);
    onClearKey();
  };

  const isConfigured = Boolean(apiKey && apiKey.trim().length > 5);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn">
      <div 
        className="relative w-full max-w-md surface-card shadow-2xl overflow-hidden rounded-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.08] bg-[#161a22]">
          <div className="flex items-center space-x-2.5">
            <div className="p-1.5 rounded-lg bg-[#00f3ff]/10 text-[#00f3ff]">
              <Key className="w-4 h-4" />
            </div>
            <h3 className="text-sm font-bold text-white">
              Gemini API Key Settings
            </h3>
          </div>
          <button
            id="close-api-key-modal"
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-md hover:bg-white/[0.06] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4 text-sm">
          {/* Status Badge */}
          <div className="flex items-center justify-between p-3 rounded-lg bg-[#0d0f12] border border-white/[0.08]">
            <div className="flex items-center space-x-2.5">
              {isConfigured ? (
                <ShieldCheck className="w-5 h-5 text-[#00f3ff]" />
              ) : (
                <ShieldAlert className="w-5 h-5 text-amber-400" />
              )}
              <div>
                <div className="text-xs font-bold text-slate-200">
                  {isConfigured ? 'J.A.R.V.I.S. ONLINE' : 'SETUP REQUIRED'}
                </div>
                <div className="text-[11px] font-light text-slate-400">
                  {isConfigured 
                    ? 'Neural link active and validated.' 
                    : 'Enter your Gemini API key to activate voice and intelligence.'}
                </div>
              </div>
            </div>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
              isConfigured 
                ? 'bg-[#00f3ff]/10 text-[#00f3ff] border border-[#00f3ff]/30' 
                : 'bg-amber-950/60 text-amber-300 border border-amber-800/40'
            }`}>
              {isConfigured ? 'ONLINE' : 'REQUIRED'}
            </span>
          </div>

          <form onSubmit={handleValidateAndSave} className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label 
                  htmlFor="gemini-api-key-input"
                  className="block text-xs font-bold text-slate-300"
                >
                  API Key
                </label>
                {/* Link to Get a Free Key at Google AI Studio */}
                <a
                  href="https://aistudio.google.com/app/apikey"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] font-medium text-[#00f3ff] hover:underline inline-flex items-center gap-1"
                >
                  <span>Get a Free Key at Google AI Studio</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>

              <div className="relative flex items-center">
                <input
                  id="gemini-api-key-input"
                  type={showKey ? 'text' : 'password'}
                  value={inputVal}
                  onChange={(e) => {
                    setInputVal(e.target.value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  placeholder="AIzaSy..."
                  autoComplete="off"
                  spellCheck="false"
                  disabled={isValidating}
                  className="w-full bg-[#0d0f12] border border-white/[0.08] focus:border-[#00f3ff]/50 rounded-lg px-3 py-2 pr-10 text-xs font-medium text-slate-100 placeholder:text-slate-600 focus:outline-none focus:ring-1 focus:ring-[#00f3ff]/30 transition-colors disabled:opacity-50"
                />
                <button
                  type="button"
                  onClick={() => setShowKey(!showKey)}
                  title={showKey ? 'Hide key' : 'Show key'}
                  className="absolute right-2.5 text-slate-400 hover:text-white transition-colors p-1 cursor-pointer"
                >
                  {showKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
              <p className="text-[11px] font-light text-slate-400 mt-1.5">
                Saved securely in browser <span className="text-[#00f3ff] bg-white/[0.04] px-1 py-0.5 rounded font-medium">localStorage</span> and persists across sessions.
              </p>
            </div>

            {/* Error Message (Red Alert) */}
            {errorMessage && (
              <div 
                id="api-key-error-alert"
                className="p-3 rounded-lg bg-rose-950/50 border border-rose-500/50 text-rose-300 text-xs flex items-start space-x-2 animate-fadeIn"
              >
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <span className="font-bold block text-rose-200">Validation Error</span>
                  <span className="text-[11px] font-medium leading-relaxed">{errorMessage}</span>
                </div>
              </div>
            )}

            {/* Modal Actions */}
            <div className="flex items-center justify-between pt-2 border-t border-white/[0.08]">
              <div>
                {inputVal && (
                  <button
                    type="button"
                    id="clear-api-key-btn"
                    onClick={handleClear}
                    disabled={isValidating}
                    className="px-2.5 py-1.5 rounded-lg border border-rose-500/30 hover:bg-rose-950/30 text-rose-400 text-xs font-medium transition-colors cursor-pointer flex items-center space-x-1 disabled:opacity-40"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Clear</span>
                  </button>
                )}
              </div>

              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={isValidating}
                  className="px-3 py-1.5 rounded-lg border border-white/[0.08] text-slate-400 hover:text-white hover:bg-white/[0.04] text-xs font-medium transition-colors cursor-pointer disabled:opacity-40"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  id="save-api-key-btn"
                  disabled={!inputVal.trim() || isValidating}
                  className="px-4 py-1.5 rounded-lg bg-[#00f3ff] hover:bg-[#00f3ff]/90 text-[#0d0f12] text-xs font-bold transition-all shadow-sm disabled:opacity-40 cursor-pointer flex items-center space-x-1.5"
                >
                  {isValidating ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Validating...</span>
                    </>
                  ) : saveSuccess ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Verified & Saved!</span>
                    </>
                  ) : (
                    <span>Save Key</span>
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

