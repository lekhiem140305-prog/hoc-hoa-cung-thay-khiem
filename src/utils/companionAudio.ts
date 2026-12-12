import { useCallback, useEffect, useState } from 'react';
import { CompanionVoiceLine, pickRandomVoiceLine } from './companionSystem';

const SOUND_ENABLED_STORAGE_KEY = 'chem_companion_sound_enabled_v1';

interface VoiceSnapshot {
  soundEnabled: boolean;
  isSpeaking: boolean;
  lastTriggered: { text: string; seq: number } | null;
}

type VoiceListener = (snapshot: VoiceSnapshot) => void;

let activeAudio: HTMLAudioElement | null = null;
let isSpeakingState = false;
let triggerSeq = 0;
let lastTriggeredState: { text: string; seq: number } | null = null;
const listeners = new Set<VoiceListener>();

function readInitialSoundEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const raw = localStorage.getItem(SOUND_ENABLED_STORAGE_KEY);
    if (raw === null) return true;
    return raw !== 'false';
  } catch {
    return true;
  }
}

let soundEnabledState = readInitialSoundEnabled();

function emitSnapshot(): void {
  const snap: VoiceSnapshot = {
    soundEnabled: soundEnabledState,
    isSpeaking: isSpeakingState,
    lastTriggered: lastTriggeredState,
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

export function isCompanionSoundEnabled(): boolean {
  return soundEnabledState;
}

export function setCompanionSoundEnabled(enabled: boolean): void {
  soundEnabledState = enabled;
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(SOUND_ENABLED_STORAGE_KEY, String(enabled));
    } catch {
      // Ignore storage errors
    }
  }
  if (!enabled) {
    stopCompanionVoice();
  }
  emitSnapshot();
}

export function toggleCompanionSound(): boolean {
  const next = !soundEnabledState;
  setCompanionSoundEnabled(next);
  return next;
}

export function speakCompanionLine(line: CompanionVoiceLine): void {
  // Always interrupt previous playback so rapid taps never overlap audio
  stopCompanionVoice();

  triggerSeq += 1;
  lastTriggeredState = { text: line.text, seq: triggerSeq };
  emitSnapshot();

  if (!soundEnabledState || typeof Audio === 'undefined') {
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
        // Browser may block autoplay outside direct user gesture; reset speaking cleanly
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
  const [speechText, setSpeechText] = useState<string>(
    () => pickRandomVoiceLine(isTired).text
  );
  const [soundEnabled, setSoundEnabled] = useState<boolean>(soundEnabledState);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(isSpeakingState);

  useEffect(() => {
    const handleSnap = (snap: VoiceSnapshot) => {
      setSoundEnabled(snap.soundEnabled);
      setIsSpeaking(snap.isSpeaking);
      if (snap.lastTriggered) {
        setSpeechText(snap.lastTriggered.text);
      }
    };
    listeners.add(handleSnap);
    return () => {
      listeners.delete(handleSnap);
    };
  }, []);

  // Silently sync displayed quote if mood flips (without auto-playing sound)
  useEffect(() => {
    setSpeechText((prev) => pickRandomVoiceLine(isTired, prev).text);
  }, [isTired]);

  const triggerSpeech = useCallback(() => {
    setSpeechText((prev) => {
      const chosen = pickRandomVoiceLine(isTired, prev);
      speakCompanionLine(chosen);
      return chosen.text;
    });
  }, [isTired]);

  const toggleSound = useCallback(() => {
    toggleCompanionSound();
  }, []);

  return {
    speechText,
    setSpeechText,
    soundEnabled,
    isSpeaking,
    toggleSound,
    triggerSpeech,
  };
}
