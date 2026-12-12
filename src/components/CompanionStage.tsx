import React from 'react';
import { CompanionAccessoryPlacement, CompanionDanceStyle, UserCompanionData } from '../types';
import {
  COMPANION_DANCE_OPTIONS,
  COMPANION_ITEM_MAP,
  DEFAULT_LAYER_TRANSFORMS,
  getCompanionPetSpec,
} from '../utils/companionSystem';
import { useProcessedCompanionAssets } from '../utils/companionCanvasProcessor';

export type CompanionStageSize = 'sm' | 'md' | 'lg' | 'mobile' | 'studio' | 'floating';

interface CompanionStageProps {
  companion: UserCompanionData;
  isTired?: boolean;
  isSpeaking?: boolean;
  onPetClick?: () => void;
  size?: CompanionStageSize;
  showAura?: boolean;
  hideGroundShadow?: boolean;
  className?: string;
}

const STAGE_SIZE_CLASSES: Record<CompanionStageSize, string> = {
  sm: 'w-24 h-24',
  md: 'w-40 h-40',
  mobile: 'w-32 h-32 min-[380px]:w-36 min-[380px]:h-36',
  lg: 'w-48 h-48 xl:w-56 xl:h-56',
  studio: 'w-[58%] h-[58%]',
  floating: 'w-[70px] h-[70px] md:w-[92px] md:h-[92px]',
};

const OFFSET_SCALE_BY_SIZE: Record<CompanionStageSize, number> = {
  sm: 0.45,
  md: 0.72,
  mobile: 0.64,
  lg: 0.95,
  studio: 0.95,
  floating: 0.36,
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
  onPetClick,
  size = 'lg',
  showAura = false,
  hideGroundShadow = false,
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

  // Accessories calibrated to ~62-68% size so handheld/wearable items fit neatly without obscuring the character
  const accessoryStyleByPlacement = (() => {
    switch (accPlacement) {
      case 'eyes':
        return {
          className:
            'absolute top-[40%] left-1/2 w-[39%] h-[20%] object-contain pointer-events-none z-[5] drop-shadow-xs',
          transform: `translate(calc(-50% + ${accDx}px), ${accDy}px) scale(${accT.scale})`,
        };
      case 'cheek':
        return {
          className:
            'absolute top-[52%] left-[61%] w-[9%] h-[9%] object-contain pointer-events-none z-[3] drop-shadow-xs',
          transform: `translate(${accDx}px, ${accDy}px) scale(${accT.scale})`,
        };
      case 'neck':
        return {
          className:
            'absolute top-[64%] left-1/2 w-[23%] h-[11%] object-contain pointer-events-none z-[3] drop-shadow-xs',
          transform: `translate(calc(-50% + ${accDx}px), ${accDy}px) scale(${accT.scale})`,
        };
      case 'badge':
        return {
          className:
            'absolute top-[68%] left-[35%] w-[10%] h-[10%] object-contain pointer-events-none z-[3] drop-shadow-xs',
          transform: `translate(${accDx}px, ${accDy}px) scale(${accT.scale})`,
        };
      case 'hand':
      default:
        return {
          className:
            'absolute top-[61%] right-[10%] w-[19%] h-[19%] object-contain pointer-events-none z-[3] drop-shadow-xs',
          transform: `translate(${accDx}px, ${accDy}px) rotate(10deg) scale(${accT.scale})`,
        };
    }
  })();

  const isFillStage = size === 'studio';

  return (
    <div
      className={`relative inline-flex flex-col items-center justify-end select-none ${
        isFillStage ? 'w-full h-full' : ''
      } ${className}`}
    >
      <button
        type="button"
        onClick={onPetClick}
        aria-label={petSpec.name}
        className={`relative ${STAGE_SIZE_CLASSES[size]} flex items-end justify-center focus:outline-none ${
          onPetClick ? 'cursor-pointer' : 'cursor-default'
        }`}
      >
        {showAura && !isTired && (
          <div
            className="companion-aura-pulse absolute inset-2 rounded-full pointer-events-none"
            style={{ background: petSpec.auraGradient }}
          />
        )}

        {/* Subtle soundwave rings only while voice is actively playing */}
        {isSpeaking && (
          <>
            <span
              aria-hidden="true"
              className="companion-soundwave-ring absolute inset-1.5 rounded-full border-2 border-white/75 pointer-events-none z-[6]"
            />
            <span
              aria-hidden="true"
              className="companion-soundwave-ring-delayed absolute inset-1.5 rounded-full border-2 border-[#93C5FD]/80 pointer-events-none z-[6]"
            />
          </>
        )}

        {/* Ground contact shadow when standing on 3D scene floor */}
        {!hideGroundShadow && (
          <div
            aria-hidden="true"
            className={`absolute bottom-0.5 left-1/2 -translate-x-1/2 rounded-full pointer-events-none ${
              size === 'sm' || size === 'floating'
                ? 'w-14 h-2'
                : size === 'mobile'
                ? 'w-20 h-3'
                : 'w-28 h-3.5'
            } ${isTired ? 'bg-slate-900/18' : 'bg-slate-950/25'} blur-[3px]`}
          />
        )}

        {/* Animated Character + Layered Transparent Wardrobe */}
        <div
          className={`relative w-full h-full flex items-end justify-center transition-[filter] duration-300 ${animClass}`}
          style={isTired ? { filter: 'grayscale(55%) brightness(0.95)' } : undefined}
        >
          {/* Base Pet Layer */}
          <img
            src={petSrc}
            alt={petSpec.name}
            draggable={false}
            className={`absolute bottom-[1%] left-1/2 -translate-x-1/2 w-[84%] h-[84%] object-contain object-bottom pointer-events-none z-[1] ${
              hideGroundShadow
                ? 'drop-shadow-[0_6px_12px_rgba(15,23,42,0.24)]'
                : 'drop-shadow-[0_6px_12px_rgba(15,23,42,0.22)]'
            }`}
          />

          {/* Layer 1: Curved Waistband (balanced trim fit) */}
          {outfitSrc && (
            <img
              src={outfitSrc}
              alt="Trang phục đang mặc"
              draggable={false}
              className="absolute top-[67%] left-1/2 w-[56%] h-[21%] object-contain object-top pointer-events-none z-[2] drop-shadow-xs"
              style={{
                transform: `translate(calc(-50% + ${Math.round(
                  outfitT.offsetX * offsetFactor
                )}px), ${Math.round(outfitT.offsetY * offsetFactor)}px) scale(${outfitT.scale})`,
              }}
            />
          )}

          {/* Layer 2: Accessory (compact 62-68% scale) */}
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

          {/* Layer 3: Knitted Bear-Ear Headband (balanced fit) */}
          {hatSrc && (
            <img
              src={hatSrc}
              alt="Mũ đang đội"
              draggable={false}
              className="absolute top-[13%] left-[49%] w-[46%] h-auto object-contain pointer-events-none z-[4] drop-shadow-xs"
              style={{
                transform: `translate(calc(-50% + ${Math.round(
                  hatT.offsetX * offsetFactor
                )}px), ${Math.round(hatT.offsetY * offsetFactor)}px) scale(${hatT.scale})`,
              }}
            />
          )}

          {!assets.ready && (
            <span className="sr-only">Đang chuẩn bị hình ảnh linh thú...</span>
          )}
        </div>
      </button>
    </div>
  );
};
