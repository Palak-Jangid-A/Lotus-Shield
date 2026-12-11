export function NavIcon({ name, className = 'h-4 w-4' }) {
  const props = {
    className,
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.6,
    viewBox: '0 0 24 24',
  }

  switch (name) {
    case 'pulse':
      return (
        <svg {...props}>
          <path d="M3 12h4l2-6 4 12 2-6h6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )
    case 'cube':
      return (
        <svg {...props}>
          <path d="M12 3 4 7.5v9L12 21l8-4.5v-9L12 3Z" />
          <path d="M12 12 4 7.5M12 12v9M12 12l8-4.5" />
        </svg>
      )
    case 'chart':
      return (
        <svg {...props}>
          <path d="M4 19h16M7 16V9m5 7V5m5 11v-6" strokeLinecap="round" />
        </svg>
      )
    case 'scan':
      return (
        <svg {...props}>
          <path d="M4 8V5h3M20 8V5h-3M4 16v3h3M20 16v3h-3M8 12h8" strokeLinecap="round" />
        </svg>
      )
    case 'drop':
      return (
        <svg {...props}>
          <path d="M12 3s6 7 6 11a6 6 0 1 1-12 0c0-4 6-11 6-11Z" strokeLinejoin="round" />
        </svg>
      )
    case 'alert':
      return (
        <svg {...props}>
          <path d="M12 9v4m0 4h.01M10.3 4.8 2.6 18a2 2 0 0 0 1.7 3h15.4a2 2 0 0 0 1.7-3L13.7 4.8a2 2 0 0 0-3.4 0Z" strokeLinecap="round" />
        </svg>
      )
    case 'grid':
      return (
        <svg {...props}>
          <rect x="4" y="4" width="6" height="6" rx="1" />
          <rect x="14" y="4" width="6" height="6" rx="1" />
          <rect x="4" y="14" width="6" height="6" rx="1" />
          <rect x="14" y="14" width="6" height="6" rx="1" />
        </svg>
      )
    case 'leaf':
      return (
        <svg {...props}>
          <path d="M5 19c8-1 13-8 14-14-6 1-13 6-14 14Z" />
          <path d="M5 19c3-6 8-10 14-12" />
        </svg>
      )
    default:
      return null
  }
}
