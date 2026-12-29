// Pixelarticons, MIT. See /assets/pixelarticons-LICENSE.txt.
const speaker = 'M2 8h4V6h2V4h2V2h2v20h-2v-2H8v-2H6v-2H2Z';
const paths = {
  download: 'M10 2h4v9h3V9h3v4h-3v3h-3v2h-4v-2H7v-3H4V9h3v2h3zM2 17h3v3h14v-3h3v6H2z',
  volume: speaker + 'M14 8h2v2h2v4h-2v2h-2v-2h2v-4h-2ZM16 4h2v2h2v2h2v8h-2v2h-2v2h-2v-2h2v-2h2V8h-2V6h-2Z',
  muted: speaker + 'M14 8h2v2h-2ZM20 8h2v2h-2ZM16 10h4v4h-4ZM14 14h2v2h-2ZM20 14h2v2h-2Z',
  discord: 'M9 5h6V3h4v2h2v2h2v10h-2v2h-2v2h-4v-2h-2v-2h4v-2H7v2h4v2H9v2H5v-2H3v-2H1V7h2V5h2V3h4v2Zm4 8h3v-3h-3v3Zm-5 0h3v-3H8v3Z',
  github: 'M19 14h-2v2h-2v2h2v4H7v-4H3v-2H1v-2h2v2h4v-2H5v-2H3V6h2V2h4v2h6V2h4v4h2v6h-2v2ZM7 18h2v-2H7v2Z',
  hand: 'M21 7h2v5h-2zm-4-2h2v7h-2zm-4-2h2v8h-2zM9 3h2v8H9zM5 5h2v8H5zm14 0h2v2h-2zm-4-2h2v2h-2zm-4-2h2v2h-2zM7 3h2v2H7zm-4 8h2v2H3zm-2 2h2v2H1zm0 2h2v2H1zm2 2h2v2H3zm2 2h2v2H5zm2 2h12v2H7zm12-2h2v2h-2zm2-7h2v7h-2zM5 13h2v2H5zm2 2h2v2H7z',
  menu: 'M20 18H4v-2h16v2Zm0-5H4v-2h16v2Zm0-5H4V6h16v2Z',
  moon: 'M18 22H8v-2h10v2ZM8 20H6v-2h2v2Zm12 0h-2v-2h2v2ZM6 18H4v-2h2v2Zm16 0h-2v-4h-2v-2h2v-2h2v8ZM4 16H2V6h2v10Zm14 0h-6v-2h6v2Zm-6-2h-2v-2h2v2Zm-2-2H8V6h2v6ZM6 6H4V4h2v2Zm8-2h-2v2h-2V4H6V2h8v2Z',
  sun: 'M13 22h-2v-3h2v3Zm-6-3H5v-2h2v2Zm12 0h-2v-2h2v2Zm-4-2H9v-2h6v2Zm-6-2H7V9h2v6Zm8 0h-2V9h2v6ZM5 13H2v-2h3v2Zm17 0h-3v-2h3v2Zm-7-4H9V7h6v2ZM7 7H5V5h2v2Zm12 0h-2V5h2v2Zm-6-2h-2V2h2v3Z',
  x: 'M6 20H4v-2h2v2ZM8 6h2v2h2v2h2v2h2v2h2v2h2v2h2v2h-6v-2h-2v-2h-2v-2h-2v-2H8v-2H6V8H4V6H2V4h6v2Zm0 12H6v-2h2v2Zm2-2H8v-2h2v2Zm6-6h-2V8h2v2Zm2-2h-2V6h2v2Zm2-2h-2V4h2v2Z',
};

export default function Icon({ name, className }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d={paths[name]} />
    </svg>
  );
}
