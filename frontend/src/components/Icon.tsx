import type { SVGProps } from 'react'

type IconName =
  | 'search'
  | 'user'
  | 'cart'
  | 'arrow-right'
  | 'arrow-up-right'
  | 'sparkle'
  | 'tag'
  | 'instagram'
  | 'close'
  | 'chevron-right'
  | 'minus'
  | 'plus'
  | 'zoom-in'
  | 'check'
  | 'map-pin'

type Props = SVGProps<SVGSVGElement> & { name: IconName; size?: number }

export function Icon({ name, size = 20, ...props }: Props) {
  const shared = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true as const,
    ...props,
  }

  switch (name) {
    case 'search':
      return <svg {...shared}><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.4 4.4" /></svg>
    case 'user':
      return <svg {...shared}><circle cx="12" cy="8" r="3.5" /><path d="M5.3 20c.3-3.6 2.6-5.6 6.7-5.6s6.4 2 6.7 5.6" /></svg>
    case 'cart':
      return <svg {...shared}><path d="M2.5 4.5H5l2.2 10.2h11.3L21.2 8H6" /><circle cx="9.2" cy="19.5" r="1.2" /><circle cx="17.7" cy="19.5" r="1.2" /></svg>
    case 'arrow-right':
      return <svg {...shared}><path d="M4 12h15m-6-6 6 6-6 6" /></svg>
    case 'arrow-up-right':
      return <svg {...shared}><path d="M6 18 18 6M8 6h10v10" /></svg>
    case 'sparkle':
      return <svg {...shared}><path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5L12 2Z" /></svg>
    case 'tag':
      return <svg {...shared}><path d="M3 11V4h7l11 11-6 6L3 11Z" /><circle cx="7" cy="7.5" r="1" /></svg>
    case 'instagram':
      return <svg {...shared}><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.6" cy="6.5" r=".8" fill="currentColor" stroke="none" /></svg>
    case 'close':
      return <svg {...shared}><path d="M5 5 19 19M19 5 5 19" /></svg>
    case 'chevron-right':
      return <svg {...shared}><path d="m9 6 6 6-6 6" /></svg>
    case 'minus':
      return <svg {...shared}><path d="M5 12h14" /></svg>
    case 'plus':
      return <svg {...shared}><path d="M12 5v14M5 12h14" /></svg>
    case 'zoom-in':
      return <svg {...shared}><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4.4 4.4M10.8 7.8v6M7.8 10.8h6" /></svg>
    case 'check':
      return <svg {...shared}><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
    case 'map-pin':
      return <svg {...shared}><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 1 1 13 0c0 5.4-6.5 11-6.5 11Z" /><circle cx="12" cy="10" r="2.3" /></svg>
  }
}
