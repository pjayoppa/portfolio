const paths = {
  search: 'M18 10.5A7.5 7.5 0 1 1 3 10.5a7.5 7.5 0 1 1 15 0ZM16 16l5 5',
  pulse: 'M2 12h5l3-9 4 18 3-9h5',
  code: 'M7 6l-6 6 6 6m10-12 6 6-6 6M14 3l-4 18',
  globe:
    'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM2 12h20M12 2a16 16 0 0 0 0 20 16 16 0 0 0 0-20Z',
  branch:
    'M8 5a2 2 0 1 1-4 0 2 2 0 1 1 4 0ZM6 7v10m2 2a2 2 0 1 1-4 0 2 2 0 1 1 4 0ZM20 5a2 2 0 1 1-4 0 2 2 0 1 1 4 0Zm-2 2q0 7-6 7t-6 3',
  nodes: 'M9 2h6v6H9zM2 16h6v6H2zm14 0h6v6h-6zM12 8v4m-7 4v-4h14v4',
  calendar: 'M3 5h18v16H3zM7 3v4m10-4v4M3 10h18',
  book: 'M2 4q5-2 10 1 5-3 10-1v15q-5-2-10 1-5-3-10-1zM12 5v15',
  alert: 'M12 2 1 21h22L12 2zm0 7v5m0 3v.5',

  moon: 'M20.8 13.3A9 9 0 0 1 10.7 3.2a9 9 0 1 0 10.1 10.1Z',
  sun: 'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
  camera: 'M3 6h12v12H3zM15 10l6-3v10l-6-3',
  reset: 'M3 10a9 9 0 1 1 2 8M3 4v6h6',
  cube: 'm12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5m-9 5v10',
  cash: 'M2 5h20v14H2zM5 9v6m14-6v6m-4-3a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  form: 'M5 2h10l4 4v16H5zM14 2v6h5M9 12h6m-6 4h4',
  back: 'M19 12H5m6-6-6 6 6 6',
  next: 'M5 12H19M13 6l6 6-6 6',
  down: 'M12 4v16m-6-6 6 6 6-6',
  up: 'M12 20V4m-6 6 6-6 6 6',
  link: 'M5 19 19 5M5 5h14v14',
  file: 'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
  close: 'M5 5l14 14M5 19 19 5',
  menu: 'M3 8h18M3 16h18',
  pin: 'M20 10c0 5-8 12-8 12s-8-7-8-12a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  play: 'M6 4v16l13-8z',
  pause: 'M8 5v14m8-14v14',
  plus: 'M4 12h16M12 4v16',
  copy: 'M8 8h13v13H8zM4 15H3V3h12v1',
  check: 'm4 12 5 5L20 6',
  shield: 'M12 2 3 6v5c0 5 3 8 9 11 6-3 9-6 9-11V6zM8 12l3 3 5-6',
  phone: 'M7 2h10q2 0 2 2v16q0 2-2 2H7q-2 0-2-2V4q0-2 2-2ZM10 18h4',
  cpu: 'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3M19 9h3m-3 6h3',
  cloud: 'M6 19a5 5 0 1 1 .4-10 6.5 6.5 0 0 1 12.8 1.5A4.3 4.3 0 0 1 18 19Z',
  sensor: 'M14 13.6V5a3 3 0 0 0-6 0v8.6a5 5 0 1 0 6 0ZM11 9v8m7-12h3m-3 5h2',
  server: 'M3 4h18v6H3zM3 14h18v6H3zM7 7h1m-1 10h1',
  signal: 'M3 19v-2m6 2v-6m6 6V9m6 10V5',
  mail: 'M2 5h20v14H2zM2 5l10 8L22 5',
  award: 'M19 9a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM8 15l-1 7 5-3 5 3-1-7',
  time: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 6v6l4 2',
  github:
    'M9 21v-3c0-1 .2-1.5.7-2-3.7-.4-6.2-1.7-6.2-6.1 0-1.3.5-2.5 1.6-3.5-.4-1-.5-2.2 0-3.5 1.2 0 2.6.5 4 1.4a14 14 0 0 1 5.8 0c1.4-.9 2.8-1.4 4-1.4.5 1.3.4 2.5 0 3.5 1.1 1 1.6 2.2 1.6 3.5 0 4.4-2.5 5.7-6.2 6.1.5.5.7 1 .7 2v3M9 19c-5 1-4-3-7-3',
  linkedin: 'M3 3h18v18H3zM7.5 10v7m0-10v.1M11.5 17v-7m0 3.2c0-4.4 5.5-4.5 5.5-.3V17',
}
export type SymbolName = keyof typeof paths
export default function Icon({ name, size = 20 }: { name: SymbolName; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  )
}
