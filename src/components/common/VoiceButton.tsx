import React, { useState } from 'react';
import { Volume2, VolumeX, Mic, MicOff } from 'lucide-react';
import { speechService } from '../../services/speech';
import { useI18n } from '../../services/i18n';
import { Button } from './Button';

export interface VoiceButtonProps {
  textToSpeak?: string;
  mode?: 'tts' | 'stt';
  onTranscript?: (text: string) => void;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export const VoiceButton: React.FC<VoiceButtonProps> = ({
  textToSpeak,
  mode = 'tts',
  onTranscript,
  size = 'md',
  className = '',
}) => {
  const { language, t } = useI18n();
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isListening, setIsListening] = useState<boolean>(false);

  const handleToggleTTS = () => {
    if (isPlaying) {
      speechService.stopSpeaking();
      setIsPlaying(false);
    } else if (textToSpeak) {
      setIsPlaying(true);
      speechService.speak(textToSpeak, language, () => {
        setIsPlaying(false);
      });
    }
  };

  const handleToggleSTT = () => {
    if (isListening) {
      speechService.stopListening();
      setIsListening(false);
    } else {
      setIsListening(true);
      speechService.startListening(
        language,
        (transcript) => {
          setIsListening(false);
          if (onTranscript) onTranscript(transcript);
        },
        (err) => {
          console.warn('Speech recognition error:', err);
          setIsListening(false);
        },
        () => {
          setIsListening(false);
        }
      );
    }
  };

  if (mode === 'stt') {
    return (
      <Button
        variant={isListening ? 'danger' : 'voice'}
        size={size}
        onClick={handleToggleSTT}
        icon={isListening ? <MicOff size={18} /> : <Mic size={18} />}
        className={className}
        style={{
          boxShadow: isListening ? '0 0 16px rgba(239, 68, 68, 0.6)' : undefined,
        }}
      >
        {isListening ? 'Listening...' : 'Voice Input'}
      </Button>
    );
  }

  return (
    <Button
      variant={isPlaying ? 'secondary' : 'voice'}
      size={size}
      onClick={handleToggleTTS}
      icon={isPlaying ? <VolumeX size={18} /> : <Volume2 size={18} />}
      className={className}
    >
      {isPlaying ? t('stop_audio') : t('listen_audio')}
    </Button>
  );
};
