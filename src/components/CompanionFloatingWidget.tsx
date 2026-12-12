import React, { useEffect, useMemo, useState } from 'react';
import { ChevronDown, Flame, Shirt } from 'lucide-react';
import { User } from '../types';
import {
  evaluateCompanionMood,
  getCompanionPetSpec,
  normalizeUserCompanionData,
  pickRandomVoiceLine,
} from '../utils/companionSystem';
import { useCompanionVoiceControls } from '../utils/companionAudio';
import { CompanionStage } from './CompanionStage';

interface CompanionFloatingWidgetProps {
  currentUser: User;
  activeTab: string;
  onOpenWardrobe: () => void;
}

export const CompanionFloatingWidget: React.FC<CompanionFloatingWidgetProps> = ({
  currentUser,
  activeTab,
  onOpenWardrobe,
}) => {
  const companion = useMemo(() => normalizeUserCompanionData(currentUser), [currentUser]);
  const petSpec = getCompanionPetSpec(companion.petId);
  const mood = useMemo(() => evaluateCompanionMood(currentUser), [currentUser]);

  const [isMinimized, setIsMinimized] = useState(false);
  const { speechText, setSpeechText, soundEnabled, isSpeaking, toggleSound, triggerSpeech } =
    useCompanionVoiceControls(mood.isTired);

  // Silently refresh short quote when navigating between allowed pages
  useEffect(() => {
    setSpeechText((prev) => pickRandomVoiceLine(mood.isTired, prev).text);
  }, [activeTab, mood.isTired, setSpeechText]);

  if (!companion.petLocked || !petSpec) {
    return null;
  }

  if (isMinimized) {
    return (
      <div className="fixed bottom-4 right-4 z-30">
        <button
          type="button"
          onClick={() => setIsMinimized(false)}
          className="min-h-[44px] px-3.5 py-2 rounded-2xl bg-white/95 backdrop-blur-sm border border-[#BFDBFE] shadow-lg flex items-center gap-2 text-xs font-extrabold text-[#1E293B] hover:bg-[#EFF6FF] transition-colors cursor-pointer"
          title={`Mở ${petSpec.name}`}
        >
          <Flame className="w-4 h-4 text-[#F97316]" />
          <span>{petSpec.name}</span>
        </button>
      </div>
    );
  }

  return (
    <aside
      aria-label="Linh thú đồng hành"
      className="fixed bottom-3 right-3 sm:bottom-5 sm:right-5 z-30 flex flex-col items-end pointer-events-none"
    >
      <div className="pointer-events-auto flex flex-col items-center">
        <CompanionStage
          companion={companion}
          isTired={mood.isTired}
          isSpeaking={isSpeaking}
          soundEnabled={soundEnabled}
          onToggleSound={toggleSound}
          speechText={speechText}
          onPetClick={triggerSpeech}
          size="sm"
        />

        <div className="mt-1 flex items-center gap-1.5 bg-white/95 backdrop-blur-sm px-2 py-1 rounded-xl border border-[#E2E8F0] shadow-md">
          <button
            type="button"
            onClick={onOpenWardrobe}
            className="min-h-[32px] px-2.5 py-1 rounded-lg bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1D4ED8] text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
            title="Mở Tủ đồ linh thú"
          >
            <Shirt className="w-3 h-3" />
            <span>Tủ đồ</span>
          </button>
          <button
            type="button"
            onClick={() => setIsMinimized(true)}
            aria-label="Thu gọn linh thú"
            className="min-w-[32px] min-h-[32px] rounded-lg text-[#64748B] hover:bg-slate-100 hover:text-[#1E293B] flex items-center justify-center cursor-pointer"
            title="Thu gọn"
          >
            <ChevronDown className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
};
