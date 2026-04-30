import { useCallback, useState } from 'react';
import type { FidquestQuestionView } from '../types';

const narrationPitch = 0.95;
const narrationRate = 0.9;

type VoiceGender = 'male' | 'female';

function getPreferredVoiceName(gender: VoiceGender): string {
  return gender === 'male'
    ? "Microsoft Pablo - Spanish (Spain)"
    : 'Microsoft Elvira Online (Natural) - Spanish (Spain)';
}

function speakAsync(text: string, voiceGender: VoiceGender) {
  return new Promise<void>((resolve) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      resolve();
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'es-ES';
    utterance.pitch = narrationPitch;
    utterance.rate = narrationRate;
    const voices = window.speechSynthesis.getVoices();
    const preferredVoiceName = getPreferredVoiceName(voiceGender);
    const preferredVoice = voices.find(v => v.name === preferredVoiceName);
    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }
    utterance.onend = () => resolve();
    utterance.onerror = () => resolve();
    window.speechSynthesis.speak(utterance);
  });
}


export default function useQuestionNarration(enabled: boolean) {
  // Cargar preferencia de voz de localStorage de forma síncrona
  const getInitialVoiceGender = (): VoiceGender => {
    try {
      const saved = localStorage.getItem('fidquest-voice') as VoiceGender | null;
      if (saved && (saved === 'male' || saved === 'female')) {
        return saved;
      }
    } catch (error) {
      console.error('Error al cargar la preferencia de voz', error);
    }
    return 'female'; 
  };

  const [voiceGender, setVoiceGender] = useState<VoiceGender>(getInitialVoiceGender);

  // Guardar preferencia de voz en localStorage
  const handleSetVoiceGender = useCallback((gender: VoiceGender) => {
    setVoiceGender(gender);
    try {
      localStorage.setItem('fidquest-voice', gender);
    } catch (error) {
      console.error('Error al guardar la preferencia de voz', error);
    }
  }, []);

  const narrateQuestion = useCallback(async (question: FidquestQuestionView | null) => {
    if (!enabled || !question) return;
    await speakAsync(question.pregunta, voiceGender);
    await speakAsync('Opciones disponibles', voiceGender);
    for (const option of question.opciones) {
      await speakAsync(`Opción ${option.etiqueta}. ${option.texto}`, voiceGender);
    }
  }, [enabled, voiceGender]);

  return { narrateQuestion, voiceGender, setVoiceGender: handleSetVoiceGender };
}
