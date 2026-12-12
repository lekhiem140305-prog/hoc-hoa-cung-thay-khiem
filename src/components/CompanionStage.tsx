import React from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { CompanionAccessoryPlacement, CompanionDanceStyle, UserCompanionData } from '../types';
import {
  COMPANION_DANCE_OPTIONS,
  COMPANION_ITEM_MAP,
  DEFAULT_LAYER_TRANSFORMS,
  getCompanionPetSpec,
} from '../utils/companionSystem';
import { useProcessedCompanionAssets } from '../utils/companionCanvasProcessor';

interface CompanionStageProps {
  companion: UserCompanionData;
  isTired?: boolean;
  isSpeaking?: boolean;
  soundEnabled?: boolean;
  onToggleSound?: () => void;
  speechText?: string | null;
  onPetClick?: () => void;
  size?: 'sm' | 'md' | 'lg';
  showAura?: boolean;
  className?: string;
}

const STAGE_SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'w-28 h-28',
  md: 'w-44 h-44',
  lg: 'w-52 h-52 md:w-44 md:h-44 xl:w-56 xl:h-56 2xl:w-60 2xl:h-60',
};

const OFFSET_SCALE_BY_SIZE: Record<'sm' | 'md' | 'lg', number> = {
  sm: 0.48,
  md: 0.78,
  lg: 1,
};

function getDanceAnimClass(danceStyle?: CompanionDanceStyle, isTired?: boolean): string {
  if (isTired) return 'companion-anim-droop';
  const found = COMPANION_DANCE_OPTIONS.find((opt) => opt.id === danceStyle);
  return found ? found.animationClass : 'companion-anim-bounce';
}

export const CompanionStage: React.FC<CompanionStageProps> = ({
  companion,
  isTired = false,
  isSpeaking = false,
  soundEnabled = true,
  onToggleSound,
  speechText,
  onPetClick,
  size = 'lg',
  showAura = true,
  className = '',
}) => {
  const assets = useProcessedCompanionAssets();
  const petSpec = getCompanionPetSpec(companion.petId);

  if (!petSpec) return null;

  const petSrc = assets.pets[petSpec.id] || petSpec.assetUrl;
  const outfitId = companion.equipped?.outfitId || null;
  const hatId = companion.equipped?.hatId || null;
  const accessoryId = companion.equipped?.accessoryId || null;

  const outfitSrc = outfitId ? assets.items[outfitId] : undefined;
  const hatSrc = hatId ? assets.items[hatId] : undefined;
  const accessorySrc = accessoryId ? assets.items[accessoryId] : undefined;
  const accPlacement: CompanionAccessoryPlacement =
    (accessoryId && COMPANION_ITEM_MAP[accessoryId]?.placement) || 'hand';

  const transforms = companion.transforms || DEFAULT_LAYER_TRANSFORMS;
  const offsetFactor = OFFSET_SCALE_BY_SIZE[size];
  const animClass = isSpeaking
    ? 'companion-anim-talking'
    : getDanceAnimClass(companion.danceStyle, isTired);

  const outfitT = transforms.outfit || DEFAULT_LAYER_TRANSFORMS.outfit;
  const hatT = transforms.hat || DEFAULT_LAYER_TRANSFORMS.hat;
  const accT = transforms.accessory || DEFAULT_LAYER_TRANSFORMS.accessory;

  const accDx = Math.round(accT.offsetX * offsetFactor);
  const accDy = Math.round(accT.offsetY * offsetFactor);

  const accessoryStyleByPlacement = (() => {
    switch (accPlacement) {
      case 'eyes':
        return {
          className: 'absolute top-[36%] left-1/2 w-[58%] h-[29%] object-contain pointer-events-none z-[5] drop-shadow-xs',
          transform: `translate(calc(-50% + ${accDx}px), ${accDy}px) scale(${accT.scale})`,
        };
      case 'cheek':
        return {
          className: 'absolute top-[50%] left-[63%] w-[13%] h-[13%] object-contain pointer-events-none z-[3] drop-shadow-xs',
          transform: `translate(${accDx}px, ${accDy}px) scale(${accT.scale})`,
        };
      case 'neck':
        return {
          className: 'absolute top-[63%] left-1/2 w-[34%] h-[16%] object-contain pointer-events-none z-[3] drop-shadow-xs',
          transform: `translate(calc(-50% + ${accDx}px), ${accDy}px) scale(${accT.scale})`,
        };
      case 'badge':
        return {
          className: 'absolute top-[68%] left-[33%] w-[14%] h-[14%] object-contain pointer-events-none z-[3] drop-shadow-xs',
          transform: `translate(${accDx}px, ${accDy}px) scale(${accT.scale})`,
        };
      case 'hand':
      default:
        return {
          className: 'absolute top-[58%] right-[4%] w-[30%] h-[30%] object-contain pointer-events-none z-[3] drop-shadow-xs',
          transform: `translate(${accDx}px, ${accDy}px) rotate(10deg) scale(${accT.scale})`,
        };
    }
  })();

  return (
    <div className={`relative inline-flex flex-col items-center select-none ${className}`}>
      {speechText && (
        <div
          key={speechText}
          className={`${
            isSpeaking ? 'companion-bubble-speaking' : 'companion-bubble-pop'
          } mb-2 relative max-w-[230px] px-3.5 py-2 rounded-2xl border shadow-sm text-center font-bold leading-snug ${
            size === 'sm' ? 'text-[11px]' : 'text-xs'
          } ${
            isTired
              ? 'bg-slate-100 border-slate-300 text-slate-700'
              : 'bg-white border-[#BFDBFE] text-[#1E293B]'
          }`}
        >
          <span>{speechText}</span>
          <span
            className={`absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rotate-45 border-r border-b ${
              isTired ? 'bg-slate-100 border-slate-300' : 'bg-white border-[#BFDBFE]'
            }`}
          />
        </div>
      )}

      <div className="relative inline-flex items-center justify-center">
        {onToggleSound && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleSound();
            }}
            aria-label={soundEnabled ? 'Tắt âm thanh linh thú' : 'Bật âm thanh linh thú'}
            title={soundEnabled ? 'Tắt tiếng linh thú' : 'Bật tiếng linh thú'}
            className={`absolute top-0 right-0 z-20 rounded-full border shadow-sm flex items-center justify-center transition-colors cursor-pointer ${
              size === 'sm' ? 'w-7 h-7' : 'w-9 h-9'
            } ${
              soundEnabled
                ? 'bg-white/95 border-[#BFDBFE] text-[#2563EB] hover:bg-[#EFF6FF]'
                : 'bg-slate-100/95 border-slate-300 text-slate-500 hover:bg-slate-200'
            }`}
          >
            {soundEnabled ? (
              <Volume2 className={size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
            ) : (
              <VolumeX className={size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
            )}
          </button>
        )}

        <button
          type="button"
          onClick={onPetClick}
          aria-label={`Tương tác với ${petSpec.name}`}
          className={`relative ${STAGE_SIZE_CLASSES[size]} flex items-center justify-center focus:outline-none ${
            onPetClick ? 'cursor-pointer' : 'cursor-default'
          }`}
        >
        {/* Soft glowing flame aura behind the companion */}
        {showAura && !isTired && (
          <div
            className="companion-aura-pulse absolute inset-2 rounded-full pointer-events-none"
            style={{ background: petSpec.auraGradient }}
          />
        )}

        {/* Ground shadow */}
        <div
          className={`absolute bottom-1.5 left-1/2 -translate-x-1/2 rounded-full pointer-events-none ${
            size === 'sm' ? 'w-14 h-2.5' : 'w-28 h-4'
          } ${isTired ? 'bg-slate-400/25' : 'bg-slate-900/10'} blur-[2px]`}
        />

        {/* Animated character + layered wardrobe container */}
        <div
          className={`relative w-full h-full flex items-center justify-center transition-[filter] duration-300 ${animClass}`}
          style={isTired ? { filter: 'grayscale(60%) brightness(0.96)' } : undefined}
        >
          {/* Base Pet Layer (z-index: 1) */}
          <img
            src={petSrc}
            alt={petSpec.name}
            draggable={false}
            className="absolute bottom-[2%] left-1/2 -translate-x-1/2 w-[84%] h-[84%] object-contain object-bottom pointer-events-none z-[1] drop-shadow-[0_6px_12px_rgba(15,23,42,0.12)]"
          />

          {/* Layer 1: Curved Waistband hugging lower torso below mouth and above feet (z-index: 2) */}
          {outfitSrc && (
            <img
              src={outfitSrc}
              alt="Đai thắt lưng đang đeo"
              draggable={false}
              className="absolute top-[66%] left-1/2 w-[66%] h-[25%] object-contain object-top pointer-events-none z-[2] drop-shadow-xs"
              style={{
                transform: `translate(calc(-50% + ${Math.round(
                  outfitT.offsetX * offsetFactor
                )}px), ${Math.round(outfitT.offsetY * offsetFactor)}px) scale(${outfitT.scale})`,
              }}
            />
          )}

          {/* Layer 2: Accessory placed by anchor (eyes/cheek/neck/badge/hand) */}
          {accessorySrc && (
            <img
              src={accessorySrc}
              alt="Phụ kiện đang đeo"
              draggable={false}
              className={accessoryStyleByPlacement.className}
              style={{
                transform: accessoryStyleByPlacement.transform,
              }}
            />
          )}

          {/* Layer 3: Knitted Bear-Ear Headband hugging forehead & crown (z-index: 4) */}
          {hatSrc && (
            <img
              src={hatSrc}
              alt="Băng đô đang đội"
              draggable={false}
              className="absolute top-[10%] left-[47%] w-[56%] h-auto object-contain pointer-events-none z-[4] drop-shadow-xs"
              style={{
                transform: `translate(calc(-50% + ${Math.round(
                  hatT.offsetX * offsetFactor
                )}px), ${Math.round(hatT.offsetY * offsetFactor)}px) scale(${hatT.scale})`,
              }}
            />
          )}

          {/* Subtle loading shimmer only while canvas processor runs on first mount */}
          {!assets.ready && (
            <span className="sr-only">Đang chuẩn bị hình ảnh linh thú...</span>
          )}
        </div>
        </button>
      </div>
    </div>
  );
};
