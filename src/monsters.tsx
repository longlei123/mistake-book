import type { ErrorType } from './types'

const BODY =
  'M50 5 C68 3 84 13 89 29 C95 45 93 62 85 74 C76 88 62 96 48 95 C33 94 17 86 11 71 C5 56 6 37 15 24 C24 11 35 7 50 5 Z'

const COLORS: Record<ErrorType, string> = {
  careless: '#FFC93C',
  concept: '#A78BFA',
  misread: '#5BA8FF',
  clueless: '#FF7BAC',
}

const DARKS: Record<ErrorType, string> = {
  careless: '#E0A200',
  concept: '#7C5CE0',
  misread: '#2E7BE0',
  clueless: '#E0507F',
}

const INK = '#2B2B3D'

function Eye({ cx, cy, r, pupil = 0.42, dx = 0, dy = 0 }: { cx: number; cy: number; r: number; pupil?: number; dx?: number; dy?: number }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="#fff" stroke={INK} strokeWidth={2.6} />
      <circle cx={cx + dx} cy={cy + dy} r={r * pupil} fill={INK} />
      <circle cx={cx + dx - r * 0.16} cy={cy + dy - r * 0.2} r={r * 0.14} fill="#fff" />
    </g>
  )
}

export function Monster({
  type,
  size = 48,
  defeated = false,
  className = '',
}: {
  type: ErrorType
  size?: number
  defeated?: boolean
  className?: string
}) {
  const color = COLORS[type]
  const dark = DARKS[type]

  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={className}
      aria-hidden="true"
      style={{ display: 'block', flex: 'none' }}
    >
      <path d="M27 18 L21 2 L40 13 Z" fill={dark} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      <path d="M73 18 L79 2 L60 13 Z" fill={dark} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      <path d={BODY} fill={color} stroke={INK} strokeWidth={3.4} strokeLinejoin="round" />
      <ellipse cx={34} cy={26} rx={12} ry={7} fill="#fff" opacity={0.32} transform="rotate(-28 34 26)" />

      {defeated ? (
        <g stroke={INK} strokeWidth={3.4} strokeLinecap="round">
          <path d="M29 42 L41 54 M41 42 L29 54" />
          <path d="M59 42 L71 54 M71 42 L59 54" />
          <path d="M42 76 Q50 70 58 76" fill="none" />
        </g>
      ) : type === 'careless' ? (
        <g>
          <Eye cx={36} cy={48} r={10} dx={3.4} dy={1} />
          <Eye cx={65} cy={48} r={10} dx={3.4} dy={1} />
          <path d="M44 72 Q50 78 56 72" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />
        </g>
      ) : type === 'concept' ? (
        <g>
          <Eye cx={31} cy={50} r={8} />
          <Eye cx={69} cy={50} r={8} />
          <Eye cx={50} cy={31} r={6.6} />
          <path d="M43 73 Q50 79 57 73" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />
        </g>
      ) : type === 'misread' ? (
        <g>
          <Eye cx={50} cy={47} r={15} dx={-3} dy={1} />
          <path d="M42 74 Q50 80 58 74" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />
        </g>
      ) : (
        <g>
          <Eye cx={38} cy={48} r={9} />
          <Eye cx={63} cy={48} r={9} />
          <path d="M44 76 Q50 69 56 76" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />
        </g>
      )}

      {!defeated && (
        <g fill="#fff" opacity={0.5}>
          <circle cx={24} cy={62} r={4} />
          <circle cx={77} cy={64} r={3.4} />
        </g>
      )}
    </svg>
  )
}

/** 空白状态用的大怪兽 */
export function Mascot({ size = 120 }: { size?: number }) {
  return <Monster type="concept" size={size} />
}
