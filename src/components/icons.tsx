// Minimal inline SVG icons drawn for this app.
type P = { size?: number; className?: string };

export const IconTools = ({ size = 16 }: P) => (
  // Crossed screwdriver and wrench, drawn for this app.
  <svg width={size} height={size} viewBox="0 0 16 16" fill="currentColor" aria-hidden>
    <defs>
      <mask id="tdps-wrench-notch">
        <rect x="-4" y="-4" width="24" height="24" fill="#fff" />
        <rect x="6.75" y="-2" width="2.5" height="5.2" fill="#000" />
      </mask>
    </defs>
    <g transform="rotate(45 8 8)" mask="url(#tdps-wrench-notch)">
      <circle cx="8" cy="3.4" r="3.3" />
      <rect x="6.9" y="5" width="2.2" height="10.6" rx="1.1" />
    </g>
    <g transform="rotate(-45 8 8)">
      <path d="M7.35 0.6h1.3l.35 1.2v6.6H7V1.8z" />
      <rect x="5.9" y="8.9" width="4.2" height="6.7" rx="1.3" />
    </g>
  </svg>
);
export const IconMonitor = ({ size = 16 }: P) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="currentColor" aria-hidden>
    <path d="M1.5 2h13c.6 0 1 .4 1 1v8c0 .6-.4 1-1 1H9.6l.4 1.5h1.5v1h-7v-1H6l.4-1.5H1.5c-.6 0-1-.4-1-1V3c0-.6.4-1 1-1Zm.5 1.5v7h12v-7Z" />
  </svg>
);
export const Caret = () => (
  <svg width="9" height="9" viewBox="0 0 10 10" fill="currentColor" aria-hidden><path d="M1 3h8L5 7.5z" /></svg>
);
export const IconFlag = ({ size = 14 }: P) => (
  <svg width={size} height={size} viewBox="0 0 14 14" fill="currentColor" aria-hidden>
    <path d="M2 1h1.4v12H2z" /><path d="M3.4 1.6c2.6-1.2 4.2 1 7.6-.2v6.4c-3.4 1.2-5-1-7.6.2z" />
  </svg>
);
export const ChevLeft = () => (
  <svg width="10" height="16" viewBox="0 0 10 16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M8 2 2 8l6 6" /></svg>
);
export const ChevRight = () => (
  <svg width="10" height="16" viewBox="0 0 10 16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="m2 2 6 6-6 6" /></svg>
);
export const IconMenu = () => (
  <svg width="20" height="18" viewBox="0 0 20 18" fill="currentColor" aria-hidden>
    <rect x="1" y="2" width="18" height="2" rx="1" /><rect x="1" y="8" width="18" height="2" rx="1" /><rect x="1" y="14" width="18" height="2" rx="1" />
  </svg>
);
export const IconSignal = () => (
  <svg width="22" height="18" viewBox="0 0 22 18" fill="#2E8B2E" aria-hidden>
    <rect x="1" y="14" width="2.6" height="4" /><rect x="5" y="11" width="2.6" height="7" /><rect x="9" y="8" width="2.6" height="10" />
    <rect x="13" y="4" width="2.6" height="14" /><rect x="17" y="0" width="2.6" height="18" />
  </svg>
);
const EYE = 'M10 3.6C5.4 3.6 2.1 6.9.8 10c1.3 3.1 4.6 6.4 9.2 6.4s7.9-3.3 9.2-6.4C17.9 6.9 14.6 3.6 10 3.6Zm0 2.6a3.8 3.8 0 1 1 0 7.6 3.8 3.8 0 0 1 0-7.6Zm0 1.9a1.9 1.9 0 1 0 0 3.8 1.9 1.9 0 0 0 0-3.8Z';
export const IconEye = ({ size = 18 }: P) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="currentColor" aria-hidden>
    <path d={EYE} fillRule="evenodd" />
  </svg>
);
/** Filled eye with a slash: the driver's "hide" control. */
export const IconEyeOff = ({ size = 18 }: P) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="currentColor" aria-hidden>
    <defs>
      <mask id="tdps-eye-slash">
        <rect width="20" height="20" fill="#fff" />
        <path d="M2.2 1.2 18.8 17.8" stroke="#000" strokeWidth="4.4" />
      </mask>
    </defs>
    <path d={EYE} fillRule="evenodd" mask="url(#tdps-eye-slash)" />
    <path d="M2.6 1.6 18.4 17.4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);
/** Header wordmark (white serif "ACT" with a red accent), drawn with system fonts for this app. */
export const Wordmark = ({ color = '#fff', width = 154 }: { color?: string; width?: number }) => (
  <svg width={width} height={(width * 40) / 154} viewBox="0 0 154 40" aria-hidden>
    <text x="0" y="37" fill={color} fontFamily="Georgia, 'Times New Roman', Times, serif" fontWeight="700" fontSize="47" letterSpacing="-1.5" textLength="142" lengthAdjust="spacingAndGlyphs">ACT</text>
    <path d="M3 33.5C10 24.5 22 21.5 33 24.2 25 24.3 15.5 27 8.8 33.5Z" fill="#E1261C" />
    <text x="144" y="11" fill={color} fontFamily="Arial, sans-serif" fontSize="8.5">®</text>
  </svg>
);
export const IconFilter = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden><path d="M1 2h14L9.5 8.5V14l-3-1.5v-4z" /></svg>
);
export const IconZoom = () => (
  <svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor" aria-hidden>
    <path d="M6.5 1a5.5 5.5 0 0 1 4.4 8.8l4 4-1.2 1.2-4-4A5.5 5.5 0 1 1 6.5 1Zm0 2a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z" />
    <path d="M5.8 4.5h1.4v1.3h1.3v1.4H7.2v1.3H5.8V7.2H4.5V5.8h1.3z" />
  </svg>
);
export const IconZoomOut = () => (
  <svg width="13" height="13" viewBox="0 0 16 16" fill="currentColor" aria-hidden>
    <path d="M6.5 1a5.5 5.5 0 0 1 4.4 8.8l4 4-1.2 1.2-4-4A5.5 5.5 0 1 1 6.5 1Zm0 2a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z" /><path d="M4.5 5.8h4v1.4h-4z" />
  </svg>
);
export const IconX = ({ size = 14 }: P) => (
  <svg width={size} height={size} viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden><path d="M2 2l10 10M12 2 2 12" /></svg>
);
export const IconMinus = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden><rect x="2" y="7" width="12" height="2" /></svg>
);
export const IconGear = ({ size = 14 }: P) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="currentColor" aria-hidden>
    <path d="M9.4 1l.3 1.8 1.2.5 1.5-1 2 2-1 1.5.5 1.2 1.8.3v2.8l-1.8.3-.5 1.2 1 1.5-2 2-1.5-1-1.2.5L9.4 15H6.6l-.3-1.8-1.2-.5-1.5 1-2-2 1-1.5-.5-1.2L.3 9.4V6.6l1.8-.3.5-1.2-1-1.5 2-2 1.5 1 1.2-.5L6.6 1Zm-1.4 4.4a2.6 2.6 0 1 0 0 5.2 2.6 2.6 0 0 0 0-5.2Z" />
  </svg>
);
export const IconLaptop = () => (
  <svg width="20" height="16" viewBox="0 0 20 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
    <rect x="3" y="2" width="14" height="9" rx="1" /><path d="M1 13.5h18" />
  </svg>
);
export const IconCalendar = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="#555" aria-hidden>
    <path d="M4 1h2v2h6V1h2v2h2v14H2V3h2Zm-0 6v8h12V7Z" /><rect x="5" y="9" width="3" height="3" />
  </svg>
);
export const IconCheckCircle = ({ size = 22 }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#2E7D1F" strokeWidth="2" aria-hidden>
    <circle cx="12" cy="12" r="10" /><path d="m7 12.5 3.2 3.2L17 9" />
  </svg>
);
export const IconWarn = ({ size = 22 }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#B26A00" strokeWidth="2" aria-hidden>
    <path d="M12 3 2 21h20Z" /><path d="M12 10v5M12 17.5v.5" />
  </svg>
);
export const IconUndo = () => (
  <svg width="22" height="16" viewBox="0 0 22 16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M7 3 3 7l4 4" /><path d="M3 7h10a5 5 0 0 1 5 5v1" /></svg>
);
export const IconRedo = () => (
  <svg width="22" height="16" viewBox="0 0 22 16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="m15 3 4 4-4 4" /><path d="M19 7H9a5 5 0 0 0-5 5v1" /></svg>
);
export const IconPlus = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden><rect x="7" y="1" width="2.4" height="14" /><rect x="1" y="6.8" width="14" height="2.4" /></svg>
);
export const IconKeyboard = () => (
  <svg width="28" height="18" viewBox="0 0 28 18" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden>
    <rect x="1" y="1" width="26" height="16" rx="2" />
    <path d="M5 6h2M9 6h2M13 6h2M17 6h2M21 6h2M5 10h2M9 10h2M13 10h2M17 10h2M21 10h2M8 13.5h12" />
  </svg>
);
export const IconBookmark = ({ size = 14, filled = false }: P & { filled?: boolean }) => (
  <svg width={size} height={size} viewBox="0 0 14 14" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden>
    <path d="M3 1.2h8v11.4L7 9.6l-4 3z" />
  </svg>
);
export const IconHelpCircle = ({ size = 16 }: P) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
    <circle cx="8" cy="8" r="6.8" /><path d="M6 6.2a2 2 0 1 1 2.8 1.8c-.6.3-.8.7-.8 1.3v.4" strokeLinecap="round" /><circle cx="8" cy="11.6" r=".9" fill="currentColor" stroke="none" />
  </svg>
);
export const IconCalc = ({ size = 16 }: P) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
    <rect x="2.5" y="1.2" width="11" height="13.6" rx="1.5" /><rect x="4.6" y="3.2" width="6.8" height="2.6" rx=".5" />
    <g fill="currentColor" stroke="none"><circle cx="5.4" cy="8.6" r=".9" /><circle cx="8" cy="8.6" r=".9" /><circle cx="10.6" cy="8.6" r=".9" /><circle cx="5.4" cy="11.6" r=".9" /><circle cx="8" cy="11.6" r=".9" /><circle cx="10.6" cy="11.6" r=".9" /></g>
  </svg>
);
export const IconMarker = ({ size = 16 }: P) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden>
    <path d="M9.6 2.2l4.2 4.2-6.4 6.4H3.2V8.6z" /><path d="M2 14.6h12" strokeLinecap="round" />
  </svg>
);
export const IconEraser = ({ size = 16 }: P) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden>
    <path d="M6 13.6 1.8 9.4a1 1 0 0 1 0-1.4l6-6a1 1 0 0 1 1.4 0l4.6 4.6a1 1 0 0 1 0 1.4L7.6 13.6z" /><path d="M5 5.2l5.8 5.8M7.6 13.6h6.6" strokeLinecap="round" />
  </svg>
);
