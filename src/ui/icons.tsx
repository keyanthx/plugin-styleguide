/**
 * Inline SVG icons — line style, matching the existing toolbar Icon.
 * All use currentColor so they follow the host theme automatically.
 */

export type IconName =
  | 'compass'
  | 'square-stack'
  | 'layers'
  | 'shield'
  | 'tray-up'
  | 'scan'
  | 'grid'
  | 'download'
  | 'cube'
  | 'undo'
  | 'clipboard'
  | 'disk'
  | 'check-circle'
  | 'alert-triangle'
  | 'dot'
  | 'chevron'
  | 'building'
  | 'ticket'
  | 'dots'
  | 'chart'
  | 'file'
  | 'code'
  | 'case-sentence'
  | 'case-title'
  | 'banned'
  | 'check-text'
  | 'x-mark'
  | 'ruler'
  | 'gap'
  | 'radius-corner'
  | 'arrows-v';

const paths: Record<IconName, string[]> = {
  compass: [
    'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z',
    'M17.5 6.5l-3.2 8.4a.5.5 0 0 1-.3.3l-8.4 3.2 3.2-8.4a.5.5 0 0 1 .3-.3z',
  ],
  'square-stack': [
    'M4 4h6v6H4z',
    'M10 4h6v6h-6z',
    'M16 10h4v4h-4z',
    'M10 10h6v4h-6z',
    'M6 14h4v6H6z',
    'M12 16h4v4h-4z',
  ],
  layers: [
    'M4 10h16v4H4z',
    'M7 14h10v4H7z',
    'M10 18h4v2h-4z',
  ],
  shield: [
    'M12 2l8 4v6c0 5.5-4.5 9.5-8 10-3.5-.5-8-4.5-8-10V6z',
    'M9 12l2 2 4-4',
  ],
  'tray-up': [
    'M5 20h14',
    'M12 4v12',
    'M8 9l4-4 4 4',
  ],
  scan: [
    'M3 7V5a2 2 0 0 1 2-2h2',
    'M17 3h2a2 2 0 0 1 2 2v2',
    'M21 17v2a2 2 0 0 1-2 2h-2',
    'M7 21H5a2 2 0 0 1-2-2v-2',
    'M3 12h18',
  ],
  grid: ['M4 4h4v4H4z', 'M10 4h4v4h-4z', 'M16 4h4v4h-4z', 'M4 10h4v4H4z', 'M10 10h4v4h-4z', 'M16 10h4v4h-4z'],
  download: ['M6 20h12', 'M12 4v12', 'M8 12l4 4 4-4'],
  cube: ['M3 8l9-4 9 4v8l-9 4-9-4z', 'M3 8l9 4', 'M21 8l-9 4', 'M12 12v8'],
  undo: ['M3 8a7 7 0 0 1 7-7 7 7 0 0 1 7 7v2', 'M17 6l-4 4 4 4'],
  clipboard: ['M8 3h3a2 2 0 0 1 2 0h3v2H8z', 'M6 5v15h12V5', 'M9 9h6', 'M9 13h6', 'M9 17h4'],
  disk: ['M4 4h12l4 4v14H4z', 'M7 4v4h6V4', 'M6 18h12', 'M12 13a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'],
  'check-circle': ['M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z', 'M8 12l3 3 5-5'],
  'alert-triangle': [
    'M12 3l10 17H2z',
    'M12 10v4',
    'M12 16.5',
  ],
  dot: ['M12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4z'],
  chevron: ['M9 6l6 6-6 6'],
  building: [
    'M3 21V7l6-4v4h3V3l9 4v14',
    'M8 14v4',
    'M8 10v2',
    'M15 14v4',
    'M15 10v2',
    'M18 10v2',
  ],
  ticket: ['M2 6l2-2h16l2 2v4l-2 2 2 2v4l-2 2H4l-2-2v-4l2-2-2-2z', 'M10 9h4', 'M10 13h4'],
  dots: ['M6 12a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z', 'M12 12a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z', 'M18 12a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z'],
  chart: ['M3 20h18', 'M6 16l4-6 4 4 5-8'],
  file: ['M5 3h10l5 5v13H5z', 'M14 3v6h6'],
  code: [
    'M7 8l-4 4 4 4',
    'M17 8l4 4-4 4',
    'M14 3l-4 18',
  ],
  'case-sentence': [
    'M4 18V8h2.5v3.7h.2l2.2-3.7h2.8l-2.7 4.3L12 18H9.1l-2-3.5h-.6V18z',
    'M16 8h6',
    'M16 12h5',
    'M16 16h4',
  ],
  'case-title': [
    'M3 18V8h2.5v3.7H6l2.2-3.7h2.8l-2.7 4.3L11 18H8.1l-2-3.5H5.5V18z',
    'M16 8h6',
    'M16 12h5',
    'M14 16h8',
    'M14 16h8',
  ],
  banned: ['M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z', 'M5 5l14 14'],
  'check-text': ['M5 12l4 4L19 6'],
  'x-mark': ['M6 6l12 12', 'M18 6L6 18'],
  ruler: ['M3 5v14h4v-4h2v4h2v-4h2v4h2v-4h2v4h4V5z', 'M7 8h2', 'M11 8h2', 'M15 8h2'],
  gap: ['M4 8h6M4 16h6M14 8h6M14 16h6'],
  'radius-corner': ['M4 4h12v12'],
  'arrows-v': ['M12 3v18', 'M8 7l4-4 4 4', 'M8 17l4 4 4-4'],
};

export function Icon({
  name,
  size = 16,
}: {
  name: IconName;
  size?: number;
}) {
  const d = paths[name];
  if (!d) return null;
  const isFilled = ['dot'].includes(name);
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={isFilled ? 'currentColor' : 'none'}
      stroke={isFilled ? 'none' : 'currentColor'}
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {d.map((path, i) => (
        <path key={i} d={path} />
      ))}
    </svg>
  );
}
