import { useMemo } from 'react';

interface QrCodeSvgProps {
  value: string;
  size?: number;
  className?: string;
}

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function isFinderModule(r: number, c: number, gridSize: number): { inFinder: boolean; filled: boolean } {
  const inTopLeft = r < 7 && c < 7;
  const inTopRight = r < 7 && c >= gridSize - 7;
  const inBottomLeft = r >= gridSize - 7 && c < 7;

  if (!inTopLeft && !inTopRight && !inBottomLeft) {
    return { inFinder: false, filled: false };
  }

  const lr = r >= gridSize - 7 ? r - (gridSize - 7) : r;
  const lc = c >= gridSize - 7 ? c - (gridSize - 7) : c;

  const isOuter = lr === 0 || lr === 6 || lc === 0 || lc === 6;
  const isInner = lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4;
  return { inFinder: true, filled: isOuter || isInner };
}

function isSeparator(r: number, c: number, gridSize: number): boolean {
  if (r === 7 && c <= 7) return true;
  if (c === 7 && r <= 7) return true;
  if (r === 7 && c >= gridSize - 8) return true;
  if (c === gridSize - 8 && r <= 7) return true;
  if (r === gridSize - 8 && c <= 7) return true;
  if (c === 7 && r >= gridSize - 8) return true;
  return false;
}

export function QrCodeSvg({ value, size = 144, className = '' }: QrCodeSvgProps) {
  const gridSize = 21;

  const modules = useMemo(() => {
    const seed = hashString(value || 'LOKA-PUSTAKA');
    const matrix: boolean[][] = [];

    for (let r = 0; r < gridSize; r++) {
      const row: boolean[] = [];
      for (let c = 0; c < gridSize; c++) {
        const finder = isFinderModule(r, c, gridSize);
        if (finder.inFinder) {
          row.push(finder.filled);
          continue;
        }
        if (isSeparator(r, c, gridSize)) {
          row.push(false);
          continue;
        }
        // Timing patterns
        if (r === 6 || c === 6) {
          row.push((r + c) % 2 === 0);
          continue;
        }
        // Deterministic pseudo-random module from seed and coordinates
        const bitHash = hashString(`${seed}:${r}:${c}:${value}`);
        row.push((bitHash & 1) === 1 || ((r * 7 + c * 13 + seed) % 5 === 0));
      }
      matrix.push(row);
    }
    return matrix;
  }, [value]);

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${gridSize + 2} ${gridSize + 2}`}
      role="img"
      aria-label={`Kode QR untuk ${value}`}
      className={`rounded-lg bg-white p-1.5 ${className}`}
    >
      <rect x={0} y={0} width={gridSize + 2} height={gridSize + 2} fill="#FFFFFF" />
      {modules.map((row, r) =>
        row.map((filled, c) =>
          filled ? (
            <rect
              key={`${r}-${c}`}
              x={c + 1}
              y={r + 1}
              width={0.96}
              height={0.96}
              rx={0.12}
              fill="#1E3F32"
            />
          ) : null
        )
      )}
    </svg>
  );
}
