/** Hand-drawn 16px line icons — no icon font dependency, inherit currentColor. */

const PATHS = {
  plus: 'M8 3.25v9.5M3.25 8h9.5',
  close: 'M4 4l8 8M12 4l-8 8',
  'chevron-down': 'M4 6.5l4 4 4-4',
  'chevron-up': 'M4 9.5l4-4 4 4',
  'chevron-left': 'M9.5 4l-4 4 4 4',
  'chevron-right': 'M6.5 4l4 4-4 4',
  maximize: 'M6 2.75H2.75V6M10 2.75h3.25V6M6 13.25H2.75V10M10 13.25h3.25V10',
  minimize: 'M2.75 6H6V2.75M13.25 6H10V2.75M2.75 10H6v3.25M13.25 10H10v3.25',
  'arrow-up': 'M8 13V3M3.75 7.25L8 3l4.25 4.25',
  stop: 'M4.25 4.25h7.5v7.5h-7.5z',
  external: 'M9.5 3h3.5v3.5M13 3L7.5 8.5M11.5 9.75v2.5a1 1 0 01-1 1h-7a1 1 0 01-1-1v-7a1 1 0 011-1h2.5',
  terminal: 'M3 4.25l3.5 3.5L3 11.25M8.5 11.75h4.5',
  file: 'M9 2.75H4.5a1 1 0 00-1 1v8.5a1 1 0 001 1h7a1 1 0 001-1V6.25L9 2.75zM9 2.75v3.5h3.5',
  folder: 'M2.5 4.5a1 1 0 011-1h3l1.5 1.5h5a1 1 0 011 1v6.5a1 1 0 01-1 1h-9a1 1 0 01-1-1z',
  pencil: 'M11.4 2.9l1.7 1.7-7.6 7.6-2.2.5.5-2.2 7.6-7.6zM10 4.3l1.7 1.7',
  globe: 'M8 14A6 6 0 108 2a6 6 0 000 12zM2.4 6h11.2M2.4 10h11.2M8 2c1.8 1.7 2.7 3.8 2.7 6S9.8 12.3 8 14C6.2 12.3 5.3 10.2 5.3 8S6.2 3.7 8 2z',
  search: 'M7.1 12.2a5.1 5.1 0 100-10.2 5.1 5.1 0 000 10.2zM10.9 10.9l2.6 2.6',
  checklist: 'M2.75 4.25l1.5 1.5 2.5-2.5M2.75 10.75l1.5 1.5 2.5-2.5M9.5 5h3.75M9.5 11.5h3.75',
  check: 'M3 8.5l3.25 3.25L13 5',
  sparkles: 'M8 2.5l1.1 3.1 3.1 1.1-3.1 1.1L8 11l-1.1-3.2L3.8 6.7l3.1-1.1L8 2.5zM12.5 10.25l.55 1.45 1.45.55-1.45.55-.55 1.45-.55-1.45L10.5 12.25l1.45-.55.55-1.45z',
  clock: 'M8 14A6 6 0 108 2a6 6 0 000 12zM8 4.75V8l2.25 1.5',
  alert: 'M8 5.5v3.25M8 11.4v.1M7.1 2.9L1.9 12a1 1 0 00.9 1.5h10.4a1 1 0 00.9-1.5L8.9 2.9a1 1 0 00-1.8 0z',
  pause: 'M5.5 3.5v9M10.5 3.5v9',
  dots: 'M3.5 8h.01M8 8h.01M12.5 8h.01',
  pin: 'M9.75 2.5l3.75 3.75-1.5 1.5-.25 2.5-2.5-2.5-4.5 4.5-.75-.75 4.5-4.5-2.5-2.5 2.5-.25 1.25-1.75z',
  image: 'M2.75 4.25a1 1 0 011-1h8.5a1 1 0 011 1v7.5a1 1 0 01-1 1h-8.5a1 1 0 01-1-1v-7.5zM2.75 10l3-3 2.25 2.25 2-2 3.25 3.25M6 6.3h.01',
  message: 'M2.75 4.4c0-.9.7-1.65 1.6-1.65h7.3c.9 0 1.6.74 1.6 1.65v4.8c0 .9-.7 1.65-1.6 1.65H7.4L3.9 13.4v-2.55h-.55c-.33 0-.6-.27-.6-.6V4.4z',
  monitor: 'M2.5 3.25h11v7.5h-11zM6 13.25h4M8 10.75v2.5',
  pip: 'M2.5 3.75h11v8.5h-11zM8.75 8.5h3.75v2.75H8.75z',
  video: 'M2.5 4.25a1 1 0 011-1h6.5a1 1 0 011 1v7.5a1 1 0 01-1 1h-6.5a1 1 0 01-1-1zM11 6.5l2.5-1.5v6L11 9.5',
  refresh: 'M13 8a5 5 0 11-1.45-3.5M13 2.6v3.1H9.9',
  copy: 'M5.75 5.75h6.5a1 1 0 011 1v6.5a1 1 0 01-1 1h-6.5a1 1 0 01-1-1v-6.5a1 1 0 011-1zM3.75 10.25h-.5a1 1 0 01-1-1v-6a1 1 0 011-1h6a1 1 0 011 1v.5'
}

export function Icon({ name, size = 16, className, style }) {
  const d = PATHS[name] || PATHS.dots
  const filled = name === 'stop' || name === 'dots'

  return (
    <svg
      aria-hidden="true"
      className={className}
      fill={filled ? 'currentColor' : 'none'}
      height={size}
      style={style}
      viewBox="0 0 16 16"
      width={size}
    >
      <path
        d={d}
        stroke={filled ? 'none' : 'currentColor'}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={name === 'dots' ? 2.4 : 1.4}
      />
    </svg>
  )
}

/** A tiny three-bar equalizer that only animates while the bot is working. */
export function Wave({ active = true, className }) {
  return (
    <span className={className} data-active={active ? 'true' : 'false'} data-halo="wave">
      <i />
      <i />
      <i />
      <i />
    </span>
  )
}
