type P = { size?: number; className?: string }

const base = (size: number) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2.2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
})

export function IconToday({ size = 24, className }: P) {
  return (
    <svg {...base(size)} className={className}>
      <circle cx="12" cy="12" r="4.2" />
      <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.2 5.2l1.6 1.6M17.2 17.2l1.6 1.6M18.8 5.2l-1.6 1.6M6.8 17.2l-1.6 1.6" />
    </svg>
  )
}

export function IconCamera({ size = 24, className }: P) {
  return (
    <svg {...base(size)} className={className}>
      <path d="M4 8.5h2.6l1.5-2.2h7.8l1.5 2.2H20a1.6 1.6 0 0 1 1.6 1.6v7.3A1.6 1.6 0 0 1 20 19H4a1.6 1.6 0 0 1-1.6-1.6V10.1A1.6 1.6 0 0 1 4 8.5Z" />
      <circle cx="12" cy="13.6" r="3.4" />
    </svg>
  )
}

export function IconBook({ size = 24, className }: P) {
  return (
    <svg {...base(size)} className={className}>
      <path d="M4 5.2A1.7 1.7 0 0 1 5.7 3.5H19v13.8H5.7A1.7 1.7 0 0 0 4 19V5.2Z" />
      <path d="M4 19a1.7 1.7 0 0 1 1.7-1.7H19v3.2H5.7A1.7 1.7 0 0 1 4 19Z" />
      <path d="M8.4 8h6.6" />
    </svg>
  )
}

export function IconChart({ size = 24, className }: P) {
  return (
    <svg {...base(size)} className={className}>
      <path d="M4 20V9.5M10 20V4.5M16 20v-6.5M21 20H3" />
    </svg>
  )
}

export function IconPrint({ size = 24, className }: P) {
  return (
    <svg {...base(size)} className={className}>
      <path d="M7 9V3.5h10V9" />
      <path d="M5 9h14a2 2 0 0 1 2 2v6h-4v4H7v-4H3v-6a2 2 0 0 1 2-2Z" />
      <path d="M7 17h10" />
    </svg>
  )
}

export function IconClose({ size = 24, className }: P) {
  return (
    <svg {...base(size)} className={className}>
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  )
}

export function IconCheck({ size = 24, className }: P) {
  return (
    <svg {...base(size)} className={className}>
      <path d="M4.5 12.5l5 5 10-11" />
    </svg>
  )
}

export function IconBack({ size = 24, className }: P) {
  return (
    <svg {...base(size)} className={className}>
      <path d="M15 5l-7 7 7 7" />
    </svg>
  )
}

export function IconTrash({ size = 24, className }: P) {
  return (
    <svg {...base(size)} className={className}>
      <path d="M4 6.5h16M9.5 6.5V4h5v2.5M6.5 6.5l1 13h9l1-13" />
    </svg>
  )
}

export function IconPlus({ size = 24, className }: P) {
  return (
    <svg {...base(size)} className={className}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  )
}
