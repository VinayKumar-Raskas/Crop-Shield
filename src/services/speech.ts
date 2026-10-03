import { LanguageCode } from './i18n';

// BCP 47 Language tags for regional Indian locales and international support
const SPEECH_LANG_MAP: Record<LanguageCode, string> = {
  en: 'en-US',
  te: 'te-IN',
  hi: 'hi-IN',
  ta: 'ta-IN',
  kn: 'kn-IN',
  ml: 'ml-IN',
  mr: 'mr-IN',
  pa: 'pa-IN',
  es: 'es-ES',
};

// Google TTS ISO 639-1 code map
const GOOGLE_TTS_LANG_MAP: Record<LanguageCode, string> = {
  en: 'en',
  te: 'te',
  hi: 'hi',
  ta: 'ta',
  kn: 'kn',
  ml: 'ml',
  mr: 'mr',
  pa: 'pa',
  es: 'es',
};

/**
 * Automatically detects the Indic script from text content to guarantee correct language voice
 */
export function detectLanguageFromScript(text: string, fallbackLang: LanguageCode = 'en'): LanguageCode {
  if (!text) return fallbackLang;
  if (/[\u0C00-\u0C7F]/.test(text)) return 'te'; // Telugu
  if (/[\u0B80-\u0BFF]/.test(text)) return 'ta'; // Tamil
  if (/[\u0C80-\u0CFF]/.test(text)) return 'kn'; // Kannada
  if (/[\u0D00-\u0D7F]/.test(text)) return 'ml'; // Malayalam
  if (/[\u0A00-\u0A7F]/.test(text)) return 'pa'; // Punjabi
  if (/[\u0900-\u097F]/.test(text)) {
    return fallbackLang === 'mr' ? 'mr' : 'hi'; // Devanagari (Marathi or Hindi)
  }
  return fallbackLang;
}

class SpeechService {
  private synth: SpeechSynthesis | null = typeof window !== 'undefined' ? window.speechSynthesis : null;
  private currentUtterance: SpeechSynthesisUtterance | null = null;
  private availableVoices: SpeechSynthesisVoice[] = [];
  private currentAudio: HTMLAudioElement | null = null;
  private isAudioPlaying: boolean = false;
  private isStopped: boolean = false; // Guard: prevents fallback from firing after intentional stop
  private recognition: any = null;
  private isListeningState: boolean = false;

  constructor() {
    this.initVoices();
    this.initRecognition();
  }

  private initVoices() {
    if (this.synth) {
      try {
        this.availableVoices = this.synth.getVoices();
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
          window.speechSynthesis.onvoiceschanged = () => {
            if (this.synth) {
              this.availableVoices = this.synth.getVoices();
            }
          };
        }
      } catch (e) {
        console.warn('[SpeechService] Voice initialization warning:', e);
      }
    }
  }

  private initRecognition() {
    if (typeof window !== 'undefined') {
      const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRec) {
        try {
          this.recognition = new SpeechRec();
          this.recognition.continuous = false;
          this.recognition.interimResults = false;
          this.recognition.maxAlternatives = 1;
        } catch (e) {
          console.warn('[SpeechService] SpeechRecognition init failed:', e);
        }
      }
    }
  }

  private findBestVoice(targetLangCode: string, lang: LanguageCode): SpeechSynthesisVoice | undefined {
    if (!this.availableVoices || this.availableVoices.length === 0) {
      if (this.synth) {
        try {
          this.availableVoices = this.synth.getVoices();
        } catch (_) {
          // ignore
        }
      }
    }
    const voices = this.availableVoices;
    if (!voices || voices.length === 0) return undefined;

    // 1. Exact BCP-47 match (e.g. te-IN)
    let match = voices.find((v) => v.lang.toLowerCase() === targetLangCode.toLowerCase());
    if (match) return match;

    // 2. Exact prefix match (e.g. te, hi, ta)
    const prefix = targetLangCode.split('-')[0].toLowerCase();
    match = voices.find((v) => v.lang.toLowerCase().startsWith(prefix));
    if (match) return match;

    // 3. Name-based match for regional Indian voices
    const keywordsMap: Record<LanguageCode, string[]> = {
      te: ['telugu', 'te-in', 'te_in', 'mohan', 'shruti'],
      hi: ['hindi', 'hi-in', 'hi_in', 'swara', 'hemant', 'kalpana', 'madhur'],
      ta: ['tamil', 'ta-in', 'ta_in', 'valluvar', 'pallavi'],
      kn: ['kannada', 'kn-in', 'kn_in', 'gagan', 'sapna'],
      ml: ['malayalam', 'ml-in', 'ml_in', 'midhun', 'sobhana'],
      mr: ['marathi', 'mr-in', 'mr_in', 'aarohi', 'manohar'],
      pa: ['punjabi', 'pa-in', 'pa_in'],
      en: ['en-in', 'india', 'en-us', 'natural', 'google'],
      es: ['spanish', 'es-es', 'es-mx'],
    };

    const keywords = keywordsMap[lang] || [];
    for (const kw of keywords) {
      match = voices.find((v) => v.name.toLowerCase().includes(kw));
      if (match) return match;
    }

    return undefined;
  }

  /**
   * Speak out text in the specified language using Backend High-Fidelity Audio Stream or Web Speech API
   */
  public speak(
    text: string,
    lang: LanguageCode = 'en',
    onEnd?: () => void,
    onError?: (err: string) => void
  ): boolean {
    // Cancel any currently playing speech or audio, then immediately clear the stopped flag
    // so the new speak() call can proceed normally
    this.stopSpeaking();
    this.isStopped = false;

    // Clean text: strip markdown symbols, URLs, asterisks, formatting
    const cleanText = text
      .replace(/[*#_`~>]/g, '')
      .replace(/https?:\/\/\S+/g, '')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/\n+/g, '. ')
      .replace(/\s+/g, ' ')
      .trim();

    if (!cleanText) {
      if (onEnd) onEnd();
      return false;
    }

    // Auto-detect the true language if Indic characters are detected in the message
    const effectiveLang = detectLanguageFromScript(cleanText, lang);
    const targetLangCode = SPEECH_LANG_MAP[effectiveLang] || 'en-US';

    // For Indic languages (Telugu, Hindi, Tamil, Kannada, Malayalam, Marathi, Punjabi),
    // use the backend high-fidelity native TTS audio stream first to ensure 100% authentic native accent!
    if (effectiveLang !== 'en') {
      return this.speakViaAudioStream(cleanText, effectiveLang, onEnd, () => {
        // If backend audio stream is unavailable, fallback to Web Speech
        this.speakViaWebSpeech(cleanText, targetLangCode, effectiveLang, onEnd, onError);
      });
    }

    // For English: use Web Speech Synthesis (with fallback to backend stream)
    return this.speakViaWebSpeech(cleanText, targetLangCode, effectiveLang, onEnd, () => {
      this.speakViaAudioStream(cleanText, effectiveLang, onEnd, onError);
    });
  }

  private speakViaWebSpeech(
    cleanText: string,
    targetLangCode: string,
    lang: LanguageCode,
    onEnd?: () => void,
    onError?: (err: string) => void
  ): boolean {
    if (!this.synth) {
      if (onError) onError('Speech synthesis not supported');
      return false;
    }

    try {
      const utterance = new SpeechSynthesisUtterance(cleanText);
      utterance.lang = targetLangCode;
      utterance.rate = 0.92;
      utterance.pitch = 1.0;

      const matchedVoice = this.findBestVoice(targetLangCode, lang);
      if (matchedVoice) {
        utterance.voice = matchedVoice;
      }

      utterance.onend = () => {
        this.currentUtterance = null;
        if (!this.isStopped && onEnd) onEnd();
      };

      utterance.onerror = (e) => {
        this.currentUtterance = null;
        // 'interrupted' means stopSpeaking() was called intentionally — do NOT fall back or call onEnd
        if (e.error === 'interrupted' || e.error === 'canceled' || this.isStopped) return;
        if (onError) onError(e.error || 'Speech error');
        else if (onEnd) onEnd();
      };

      this.currentUtterance = utterance;
      this.synth.speak(utterance);
      return true;
    } catch (e: any) {
      if (onError) onError(e.message || 'Web speech error');
      return false;
    }
  }

  private speakViaAudioStream(
    cleanText: string,
    lang: LanguageCode,
    onEnd?: () => void,
    onError?: (err: string) => void
  ): boolean {
    // If stop was requested before this fallback fired, abort immediately
    if (this.isStopped) return false;

    try {
      const googleLang = GOOGLE_TTS_LANG_MAP[lang] || 'en';
      const apiBase = (
        import.meta.env.VITE_API_URL !== undefined && import.meta.env.VITE_API_URL !== ''
          ? import.meta.env.VITE_API_URL
          : (import.meta.env.DEV ? 'http://localhost:5000' : '')
      );
      const audioUrl = `${apiBase}/api/assistant/tts?lang=${googleLang}&text=${encodeURIComponent(cleanText)}`;

      const audio = new Audio(audioUrl);
      this.currentAudio = audio;
      this.isAudioPlaying = true;

      audio.onended = () => {
        this.isAudioPlaying = false;
        this.currentAudio = null;
        if (!this.isStopped && onEnd) onEnd();
      };

      audio.onerror = (e) => {
        if (this.isStopped) return; // Intentionally stopped — ignore error
        console.warn('[SpeechService] Backend audio stream error, falling back:', e);
        this.isAudioPlaying = false;
        this.currentAudio = null;
        if (onError) onError('Failed to load audio stream');
        else if (onEnd) onEnd();
      };

      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.catch((err) => {
          if (this.isStopped) return; // Intentionally stopped — ignore
          console.warn('[SpeechService] Audio play was interrupted or blocked:', err);
          this.isAudioPlaying = false;
          this.currentAudio = null;
          if (onError) onError('Playback was blocked');
          else if (onEnd) onEnd();
        });
      }
      return true;
    } catch (e: any) {
      console.warn('[SpeechService] Audio stream error:', e);
      if (onError) onError(e.message || 'Audio playback error');
      return false;
    }
  }

  /**
   * Stop any playing audio or synthesis immediately
   */
  public stopSpeaking(): void {
    // Set the stopped guard FIRST so all error/end callbacks know not to fire fallbacks
    this.isStopped = true;

    if (this.synth) {
      try {
        this.synth.cancel();
      } catch (_) {
        // ignore
      }
      this.currentUtterance = null;
    }

    if (this.currentAudio) {
      try {
        this.currentAudio.pause();
        this.currentAudio.currentTime = 0;
      } catch (_) {
        // ignore
      }
      this.currentAudio = null;
      this.isAudioPlaying = false;
    }

    // Reset the stopped guard after a tick so future speak() calls work normally
    setTimeout(() => { this.isStopped = false; }, 100);
  }

  /**
   * Check if speech synthesis or audio narration is currently active
   */
  public isSpeaking(): boolean {
    const isSynthSpeaking = Boolean(this.synth && (this.synth.speaking || this.synth.pending));
    return isSynthSpeaking || this.isAudioPlaying;
  }

  /**
   * Start microphone voice recognition in the specified language
   */
  public startListening(
    lang: LanguageCode = 'en',
    onResult: (transcript: string) => void,
    onError: (err: string) => void,
    onEnd?: () => void
  ): boolean {
    if (!this.recognition) {
      this.initRecognition();
    }

    if (!this.recognition) {
      onError('Speech recognition is not supported in this browser. Please type your query.');
      return false;
    }

    if (this.isListeningState) {
      this.stopListening();
    }

    try {
      const targetLang = SPEECH_LANG_MAP[lang] || 'en-US';
      this.recognition.lang = targetLang;

      this.recognition.onresult = (event: any) => {
        if (event.results && event.results.length > 0) {
          const transcript = event.results[0][0].transcript;
          if (transcript) {
            onResult(transcript);
          }
        }
      };

      this.recognition.onerror = (event: any) => {
        this.isListeningState = false;
        const errType = event.error || 'Speech error';
        if (errType !== 'no-speech') {
          onError(`Speech recognition error: ${errType}`);
        }
        if (onEnd) onEnd();
      };

      this.recognition.onend = () => {
        this.isListeningState = false;
        if (onEnd) onEnd();
      };

      this.recognition.start();
      this.isListeningState = true;
      return true;
    } catch (e: any) {
      this.isListeningState = false;
      onError(e.message || 'Failed to initialize microphone');
      return false;
    }
  }

  /**
   * Stop microphone recognition
   */
  public stopListening(): void {
    if (this.recognition && this.isListeningState) {
      try {
        this.recognition.stop();
      } catch (_) {
        // ignore
      }
      this.isListeningState = false;
    }
  }

  /**
   * Check if speech recognition is actively listening
   */
  public isListening(): boolean {
    return this.isListeningState;
  }
}

export const speechService = new SpeechService();
