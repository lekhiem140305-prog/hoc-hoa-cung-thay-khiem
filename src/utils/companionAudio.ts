import { useCallback, useEffect, useRef, useState } from 'react';
import { CompanionVoiceLine, pickRandomVoiceLine } from './companionSystem';

interface VoiceSnapshot {
  isSpeaking: boolean;
  lastLineId: string | null;
  seq: number;
}

type VoiceListener = (snapshot: VoiceSnapshot) => void;

let activeAudio: HTMLAudioElement | null = null;
let isSpeakingState = false;
let triggerSeq = 0;
let lastLineIdState: string | null = null;
const listeners = new Set<VoiceListener>();

function emitSnapshot(): void {
  const snap: VoiceSnapshot = {
    isSpeaking: isSpeakingState,
    lastLineId: lastLineIdState,
    seq: triggerSeq,
  };
  listeners.forEach((fn) => fn(snap));
}

export function stopCompanionVoice(): void {
  if (activeAudio) {
    try {
      activeAudio.onended = null;
      activeAudio.onerror = null;
      activeAudio.onpause = null;
      activeAudio.pause();
      activeAudio.currentTime = 0;
    } catch {
      // Ignore cleanup errors
    }
    activeAudio = null;
  }
  if (isSpeakingState) {
    isSpeakingState = false;
    emitSnapshot();
  }
}

export function speakCompanionLine(line: CompanionVoiceLine): void {
  // Always interrupt previous playback so rapid consecutive taps never overlap audio
  stopCompanionVoice();

  triggerSeq += 1;
  lastLineIdState = line.id;
  emitSnapshot();

  if (typeof Audio === 'undefined') {
    return;
  }

  try {
    const audio = new Audio(line.audioUrl);
    audio.preload = 'auto';
    activeAudio = audio;
    isSpeakingState = true;
    emitSnapshot();

    const finish = () => {
      if (activeAudio === audio) {
        activeAudio = null;
        isSpeakingState = false;
        emitSnapshot();
      }
    };

    audio.onended = finish;
    audio.onerror = finish;

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        finish();
      });
    }
  } catch {
    isSpeakingState = false;
    activeAudio = null;
    emitSnapshot();
  }
}

export function useCompanionVoiceControls(isTired: boolean) {
  const [isSpeaking, setIsSpeaking] = useState<boolean>(isSpeakingState);
  const lastTextRef = useRef<string | undefined>(undefined);

  useEffect(() => {
    const handleSnap = (snap: VoiceSnapshot) => {
      setIsSpeaking(snap.isSpeaking);
    };
    listeners.add(handleSnap);
    return () => {
      listeners.delete(handleSnap);
    };
  }, []);

  const triggerSpeech = useCallback(() => {
    const chosen = pickRandomVoiceLine(isTired, lastTextRef.current);
    lastTextRef.current = chosen.text;
    speakCompanionLine(chosen);
  }, [isTired]);

  return {
    isSpeaking,
    triggerSpeech,
  };
}
