import { useEffect, useState } from 'react';
import {
  COMPANION_PETS,
  COMPANION_SHEET_SPECS,
  COMPANION_WARDROBE_ITEMS,
  CompanionSheetKey,
} from './companionSystem';

export interface ProcessedCompanionAssets {
  pets: Record<string, string>;
  items: Record<string, string>;
  ready: boolean;
}

let cachedResult: ProcessedCompanionAssets | null = null;
let processingPromise: Promise<ProcessedCompanionAssets> | null = null;

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function isNearWhite(r: number, g: number, b: number, a: number): boolean {
  if (a <= 20) return true;
  const minC = Math.min(r, g, b);
  const maxC = Math.max(r, g, b);
  // High brightness & low saturation matches studio white background
  return minC >= 238 && maxC - minC <= 22;
}

/**
 * Removes ONLY border-connected white background via BFS flood-fill so internal white areas
 * (pet eyes, teeth, white lab coat, soccer ball panels) remain completely intact,
 * then applies tight non-transparent bounding-box Auto-Trim.
 */
function stripBorderWhiteAndCrop(
  sourceCanvas: HTMLCanvasElement,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  targetSize: number
): string {
  const work = document.createElement('canvas');
  work.width = sw;
  work.height = sh;
  const ctx = work.getContext('2d', { willReadFrequently: true });
  if (!ctx) return '';

  ctx.drawImage(sourceCanvas, sx, sy, sw, sh, 0, 0, sw, sh);
  const imgData = ctx.getImageData(0, 0, sw, sh);
  const data = imgData.data;
  const total = sw * sh;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const tryEnqueue = (x: number, y: number) => {
    if (x < 0 || y < 0 || x >= sw || y >= sh) return;
    const p = y * sw + x;
    if (visited[p]) return;
    const idx = p * 4;
    if (isNearWhite(data[idx], data[idx + 1], data[idx + 2], data[idx + 3])) {
      visited[p] = 1;
      queue[tail++] = p;
    }
  };

  // Seed flood fill strictly from all 4 outer perimeter borders
  for (let x = 0; x < sw; x++) {
    tryEnqueue(x, 0);
    tryEnqueue(x, sh - 1);
  }
  for (let y = 1; y < sh - 1; y++) {
    tryEnqueue(0, y);
    tryEnqueue(sw - 1, y);
  }

  while (head < tail) {
    const p = queue[head++];
    const x = p % sw;
    const y = (p - x) / sw;
    if (x > 0) tryEnqueue(x - 1, y);
    if (x + 1 < sw) tryEnqueue(x + 1, y);
    if (y > 0) tryEnqueue(x, y - 1);
    if (y + 1 < sh) tryEnqueue(x, y + 1);
  }

  // Clear background pixels & soften adjacent anti-aliased white fringes cleanly
  for (let p = 0; p < total; p++) {
    if (visited[p]) {
      data[p * 4 + 3] = 0;
    }
  }

  const fringeAlpha = new Uint8Array(total);
  for (let y = 1; y < sh - 1; y++) {
    for (let x = 1; x < sw - 1; x++) {
      const p = y * sw + x;
      if (visited[p]) continue;
      const idx = p * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const a = data[idx + 3];
      if (a === 0) continue;
      const touchesBg =
        visited[p - 1] || visited[p + 1] || visited[p - sw] || visited[p + sw];
      if (touchesBg) {
        const minC = Math.min(r, g, b);
        const maxC = Math.max(r, g, b);
        if (minC >= 214 && maxC - minC <= 30) {
          const fade = Math.max(0, Math.min(1, (242 - minC) / 30));
          data[idx + 3] = Math.round(a * fade);
          if (data[idx + 3] < 48) {
            fringeAlpha[p] = 1;
          }
        }
      }
    }
  }

  // Second micro-pass to clean 2nd-ring bright white compression halo next to transparent edges
  for (let y = 1; y < sh - 1; y++) {
    for (let x = 1; x < sw - 1; x++) {
      const p = y * sw + x;
      if (visited[p] || fringeAlpha[p]) continue;
      const idx = p * 4;
      const a = data[idx + 3];
      if (a === 0) continue;
      const nearCleared =
        fringeAlpha[p - 1] || fringeAlpha[p + 1] || fringeAlpha[p - sw] || fringeAlpha[p + sw];
      if (nearCleared) {
        const minC = Math.min(data[idx], data[idx + 1], data[idx + 2]);
        const maxC = Math.max(data[idx], data[idx + 1], data[idx + 2]);
        if (minC >= 230 && maxC - minC <= 24) {
          const fade = Math.max(0.15, Math.min(1, (248 - minC) / 24));
          data[idx + 3] = Math.round(a * fade);
        }
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);

  // Find tight non-transparent bounding box (Auto-Trim transparent borders)
  let minX = sw;
  let minY = sh;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < sh; y++) {
    for (let x = 0; x < sw; x++) {
      if (data[(y * sw + x) * 4 + 3] > 24) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX || maxY < minY) {
    return work.toDataURL('image/png');
  }

  const cropX = Math.max(0, minX - 1);
  const cropY = Math.max(0, minY - 1);
  const cropW = Math.min(sw - cropX, maxX - minX + 3);
  const cropH = Math.min(sh - cropY, maxY - minY + 3);

  const maxSide = Math.max(cropW, cropH);
  const scale = maxSide > targetSize ? targetSize / maxSide : 1;
  const outW = Math.max(1, Math.round(cropW * scale));
  const outH = Math.max(1, Math.round(cropH * scale));

  const out = document.createElement('canvas');
  out.width = outW;
  out.height = outH;
  const octx = out.getContext('2d');
  if (!octx) return work.toDataURL('image/png');

  octx.imageSmoothingEnabled = true;
  octx.imageSmoothingQuality = 'high';
  octx.drawImage(work, cropX, cropY, cropW, cropH, 0, 0, outW, outH);

  return out.toDataURL('image/png');
}

/**
 * Automatically locates the cleanest horizontal and per-row vertical gutter cuts
 * for arbitrary cols x rows sprite sheets (5x2, 4x4, 4x3, etc.).
 */
function findGridBoundaries(
  canvas: HTMLCanvasElement,
  cols: number,
  rows: number
): {
  rowBounds: number[];
  rowColBounds: number[][];
} {
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const eqCols = Array.from({ length: cols + 1 }, (_, i) => Math.round((i * w) / cols));
  const eqRows = Array.from({ length: rows + 1 }, (_, i) => Math.round((i * h) / rows));
  if (!ctx) {
    return {
      rowBounds: eqRows,
      rowColBounds: Array.from({ length: rows }, () => eqCols),
    };
  }

  const data = ctx.getImageData(0, 0, w, h).data;

  // Locate horizontal row cuts
  const rowBounds = [0];
  const ySearchRadius = Math.max(12, Math.round((h / rows) * 0.22));
  for (let r = 1; r < rows; r++) {
    const approxY = Math.round((r * h) / rows);
    const minY = Math.max(rowBounds[rowBounds.length - 1] + 8, approxY - ySearchRadius);
    const maxY = Math.min(h - 8, approxY + ySearchRadius);
    let bestY = approxY;
    let bestHits = Infinity;
    const zeroRuns: number[] = [];
    for (let y = minY; y <= maxY; y++) {
      let hits = 0;
      for (let x = 0; x < w; x += 2) {
        const idx = (y * w + x) * 4;
        if (!isNearWhite(data[idx], data[idx + 1], data[idx + 2], data[idx + 3])) hits++;
      }
      if (hits === 0) zeroRuns.push(y);
      if (hits < bestHits) {
        bestHits = hits;
        bestY = y;
      }
    }
    if (zeroRuns.length > 0) {
      bestY = zeroRuns[Math.floor(zeroRuns.length / 2)];
    }
    rowBounds.push(bestY);
  }
  rowBounds.push(h);

  // Locate vertical column cuts within each row strip
  const xSearchRadius = Math.max(12, Math.round((w / cols) * 0.22));
  const computeRowCols = (yStart: number, yEnd: number): number[] => {
    const cuts = [0];
    for (let c = 1; c < cols; c++) {
      const approxX = Math.round((c * w) / cols);
      const minX = Math.max(cuts[cuts.length - 1] + 8, approxX - xSearchRadius);
      const maxX = Math.min(w - 8, approxX + xSearchRadius);
      let bestX = approxX;
      let bestHits = Infinity;
      const zeroRuns: number[] = [];
      for (let x = minX; x <= maxX; x++) {
        let hits = 0;
        for (let y = yStart; y < yEnd; y += 2) {
          const idx = (y * w + x) * 4;
          if (!isNearWhite(data[idx], data[idx + 1], data[idx + 2], data[idx + 3])) hits++;
        }
        if (hits === 0) zeroRuns.push(x);
        if (hits < bestHits) {
          bestHits = hits;
          bestX = x;
        }
      }
      if (zeroRuns.length > 0) {
        bestX = zeroRuns[Math.floor(zeroRuns.length / 2)];
      }
      cuts.push(bestX);
    }
    cuts.push(w);
    return cuts;
  };

  const rowColBounds = Array.from({ length: rows }, (_, r) =>
    computeRowCols(rowBounds[r], rowBounds[r + 1])
  );

  return { rowBounds, rowColBounds };
}

export async function sliceSpriteSheetGrid(
  sheetUrl: string,
  cols: number,
  rows: number,
  targetCellSize = 240
): Promise<string[]> {
  const img = await loadImageElement(sheetUrl);
  const sheetCanvas = document.createElement('canvas');
  sheetCanvas.width = img.naturalWidth || img.width;
  sheetCanvas.height = img.naturalHeight || img.height;
  const ctx = sheetCanvas.getContext('2d');
  if (!ctx) return [];
  ctx.drawImage(img, 0, 0);

  const { rowBounds, rowColBounds } = findGridBoundaries(sheetCanvas, cols, rows);
  const sliced: string[] = [];

  for (let row = 0; row < rows; row++) {
    const y0 = rowBounds[row];
    const y1 = rowBounds[row + 1];
    const colCuts = rowColBounds[row];
    for (let col = 0; col < cols; col++) {
      const x0 = colCuts[col];
      const x1 = colCuts[col + 1];
      const cellUrl = stripBorderWhiteAndCrop(
        sheetCanvas,
        x0,
        y0,
        Math.max(1, x1 - x0),
        Math.max(1, y1 - y0),
        targetCellSize
      );
      sliced.push(cellUrl);
    }
  }
  return sliced;
}

export async function processCompanionPetTransparent(
  petUrl: string,
  targetSize = 340
): Promise<string> {
  const img = await loadImageElement(petUrl);
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth || img.width;
  canvas.height = img.naturalHeight || img.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return petUrl;
  ctx.drawImage(img, 0, 0);
  return stripBorderWhiteAndCrop(canvas, 0, 0, canvas.width, canvas.height, targetSize);
}

export async function loadProcessedCompanionAssets(): Promise<ProcessedCompanionAssets> {
  if (cachedResult) return cachedResult;
  if (processingPromise) return processingPromise;

  processingPromise = (async () => {
    const pets: Record<string, string> = {};
    const items: Record<string, string> = {};

    // Process 4 pets in parallel
    await Promise.all(
      COMPANION_PETS.map(async (pet) => {
        try {
          pets[pet.id] = await processCompanionPetTransparent(pet.assetUrl, 340);
        } catch {
          pets[pet.id] = pet.assetUrl;
        }
      })
    );

    // Slice all 8 sprite sheets (5x2, 4x4, 4x3) into 88 auto-trimmed items
    const sheetEntries = Object.entries(COMPANION_SHEET_SPECS) as Array<
      [CompanionSheetKey, { url: string; cols: number; rows: number }]
    >;
    const sheetCellsByKey: Record<string, string[]> = {};

    await Promise.all(
      sheetEntries.map(async ([key, spec]) => {
        try {
          sheetCellsByKey[key] = await sliceSpriteSheetGrid(spec.url, spec.cols, spec.rows, 240);
        } catch {
          sheetCellsByKey[key] = [];
        }
      })
    );

    for (const item of COMPANION_WARDROBE_ITEMS) {
      const cells = sheetCellsByKey[item.sheetKey] || [];
      const spec = COMPANION_SHEET_SPECS[item.sheetKey];
      const flatIdx = item.row * spec.cols + item.col;
      if (cells[flatIdx]) {
        items[item.id] = cells[flatIdx];
      }
    }

    cachedResult = { pets, items, ready: true };
    return cachedResult;
  })();

  return processingPromise;
}

export function useProcessedCompanionAssets(): ProcessedCompanionAssets {
  const [assets, setAssets] = useState<ProcessedCompanionAssets>(() =>
    cachedResult || { pets: {}, items: {}, ready: false }
  );

  useEffect(() => {
    let active = true;
    if (cachedResult) {
      setAssets(cachedResult);
      return;
    }
    void loadProcessedCompanionAssets().then((res) => {
      if (active) setAssets(res);
    });
    return () => {
      active = false;
    };
  }, []);

  return assets;
}
