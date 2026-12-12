import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { User } from '../types';
import {
  evaluateCompanionMood,
  getCompanionPetSpec,
  normalizeUserCompanionData,
} from '../utils/companionSystem';
import { useCompanionVoiceControls } from '../utils/companionAudio';
import { CompanionStage } from './CompanionStage';

interface CompanionFloatingWidgetProps {
  currentUser: User;
}

interface FloatingPos {
  left: number;
  top: number;
}

const FLOAT_POS_STORAGE_PREFIX = 'chem_companion_float_pos_v1_';

function clampPosition(left: number, top: number, boxW: number, boxH: number): FloatingPos {
  if (typeof window === 'undefined') return { left, top };
  const margin = 8;
  const maxLeft = Math.max(margin, window.innerWidth - boxW - margin);
  const maxTop = Math.max(margin, window.innerHeight - boxH - margin);
  return {
    left: Math.min(maxLeft, Math.max(margin, Math.round(left))),
    top: Math.min(maxTop, Math.max(margin, Math.round(top))),
  };
}

export const CompanionFloatingWidget: React.FC<CompanionFloatingWidgetProps> = ({
  currentUser,
}) => {
  const companion = useMemo(() => normalizeUserCompanionData(currentUser), [currentUser]);
  const petSpec = getCompanionPetSpec(companion.petId);
  const mood = useMemo(() => evaluateCompanionMood(currentUser), [currentUser]);
  const { isSpeaking, triggerSpeech } = useCompanionVoiceControls(mood.isTired);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const suppressClickRef = useRef(false);
  const dragStateRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originLeft: number;
    originTop: number;
    boxW: number;
    boxH: number;
    moved: boolean;
  } | null>(null);

  const [dragPos, setDragPos] = useState<FloatingPos | null>(() => {
    if (typeof window === 'undefined' || !currentUser?.id) return null;
    try {
      const raw = sessionStorage.getItem(`${FLOAT_POS_STORAGE_PREFIX}${currentUser.id}`);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as Partial<FloatingPos>;
      if (typeof parsed.left === 'number' && typeof parsed.top === 'number') {
        const approxSize = window.innerWidth >= 768 ? 92 : 70;
        return clampPosition(parsed.left, parsed.top, approxSize, approxSize);
      }
    } catch {
      // Ignore storage read errors
    }
    return null;
  });
  const [isDragging, setIsDragging] = useState(false);

  // Re-clamp dragged position when viewport resizes
  useEffect(() => {
    const handleResize = () => {
      setDragPos((prev) => {
        if (!prev) return null;
        const rect = containerRef.current?.getBoundingClientRect();
        const boxW = rect?.width || (window.innerWidth >= 768 ? 92 : 70);
        const boxH = rect?.height || (window.innerWidth >= 768 ? 92 : 70);
        return clampPosition(prev.left, prev.top, boxW, boxH);
      });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const persistPos = useCallback(
    (pos: FloatingPos) => {
      if (typeof window === 'undefined' || !currentUser?.id) return;
      try {
        sessionStorage.setItem(`${FLOAT_POS_STORAGE_PREFIX}${currentUser.id}`, JSON.stringify(pos));
      } catch {
        // Ignore storage errors
      }
    },
    [currentUser?.id]
  );

  if (!companion.petLocked || !petSpec) {
    return null;
  }

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    dragStateRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originLeft: rect.left,
      originTop: rect.top,
      boxW: rect.width,
      boxH: rect.height,
      moved: false,
    };
    try {
      el.setPointerCapture(e.pointerId);
    } catch {
      // Ignore capture issues
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = dragStateRef.current;
    if (!state || state.pointerId !== e.pointerId) return;
    const dx = e.clientX - state.startX;
    const dy = e.clientY - state.startY;
    if (!state.moved && Math.hypot(dx, dy) > 6) {
      state.moved = true;
      suppressClickRef.current = true;
      setIsDragging(true);
    }
    if (state.moved) {
      const next = clampPosition(
        state.originLeft + dx,
        state.originTop + dy,
        state.boxW,
        state.boxH
      );
      setDragPos(next);
    }
  };

  const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = dragStateRef.current;
    if (!state || state.pointerId !== e.pointerId) return;
    dragStateRef.current = null;
    setIsDragging(false);

    try {
      containerRef.current?.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore release issues
    }

    if (state.moved) {
      const dx = e.clientX - state.startX;
      const dy = e.clientY - state.startY;
      const finalPos = clampPosition(
        state.originLeft + dx,
        state.originTop + dy,
        state.boxW,
        state.boxH
      );
      setDragPos(finalPos);
      persistPos(finalPos);
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 60);
    } else {
      suppressClickRef.current = false;
    }
  };

  const handlePetClick = () => {
    if (suppressClickRef.current) return;
    triggerSpeech();
  };

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label={petSpec.name}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      style={
        dragPos
          ? { left: `${dragPos.left}px`, top: `${dragPos.top}px` }
          : undefined
      }
      className={`fixed z-30 bg-transparent touch-none select-none ${
        dragPos ? '' : 'bottom-[80px] right-[12px] md:bottom-[20px] md:right-[20px]'
      } ${isDragging ? 'cursor-grabbing scale-105' : 'cursor-grab'} transition-transform duration-150`}
    >
      <CompanionStage
        companion={companion}
        isTired={mood.isTired}
        isSpeaking={isSpeaking}
        onPetClick={handlePetClick}
        size="floating"
        hideGroundShadow
      />
    </div>
  );
};
