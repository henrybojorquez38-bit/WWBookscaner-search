import React from 'react';

/**
 * Custom SVG: Brown-skinned detective emoji (🥸) wearing a detective fedora hat
 * for "Nueva pestaña de incógnito".
 */
export const IncognitoDetectiveIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
    {/* Detective Fedora Hat Crown */}
    <path
      d="M10.5 11.5L13 5.2C13.4 4.2 14.5 3.8 15.5 4.2L18 5.2L20.5 4.2C21.5 3.8 22.6 4.2 23 5.2L25.5 11.5H10.5Z"
      fill="#262626"
      stroke="#111111"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
    {/* Hat Band */}
    <path d="M11 10H25V11.8H11V10Z" fill="#D97706" />
    {/* Detective Hat Brim */}
    <ellipse cx="18" cy="12" rx="12.5" ry="2.6" fill="#1C1917" stroke="#09090B" strokeWidth="1" />

    {/* Brown-skinned face (piel moreno) */}
    <circle cx="18" cy="22.5" r="10.2" fill="#8D5524" stroke="#5C3310" strokeWidth="1.2" />
    {/* Subtle warm cheek highlight */}
    <ellipse cx="13" cy="24.5" rx="2.1" ry="1.2" fill="#A5693D" opacity="0.55" />
    <ellipse cx="23" cy="24.5" rx="2.1" ry="1.2" fill="#A5693D" opacity="0.55" />

    {/* Thick eyebrows */}
    <path d="M10.8 17.6C12 16.7 13.7 16.7 14.8 17.4" stroke="#1C1917" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M21.2 17.4C22.3 16.7 24 16.7 25.2 17.6" stroke="#1C1917" strokeWidth="1.5" strokeLinecap="round" />

    {/* Detective disguise glasses */}
    <circle cx="13.5" cy="20.6" r="3.1" fill="#FEF3C7" fillOpacity="0.22" stroke="#1C1917" strokeWidth="1.5" />
    <circle cx="22.5" cy="20.6" r="3.1" fill="#FEF3C7" fillOpacity="0.22" stroke="#1C1917" strokeWidth="1.5" />
    <path d="M16.6 20.6H19.4" stroke="#1C1917" strokeWidth="1.5" strokeLinecap="round" />

    {/* Eyes */}
    <circle cx="13.5" cy="20.7" r="1.05" fill="#111111" />
    <circle cx="22.5" cy="20.7" r="1.05" fill="#111111" />

    {/* Disguise nose */}
    <ellipse cx="18" cy="23.2" rx="2.1" ry="2.4" fill="#754318" stroke="#4A270B" strokeWidth="0.9" />

    {/* Classic disguise mustache */}
    <path
      d="M11.6 26.8C13.2 25.2 15.8 25.2 18 26.4C20.2 25.2 22.8 25.2 24.4 26.8C22.7 28.4 19.8 28.3 18 27.3C16.2 28.3 13.3 28.4 11.6 26.8Z"
      fill="#1C1917"
    />
  </svg>
);

/**
 * Custom SVG: Paper sheet (hoja) with an hourglass (reloj de arena) inside
 * and a circular arrow wrapping around the hourglass for "Historial".
 */
export const HistorySheetHourglassIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
    {/* Sheet of paper with folded corner */}
    <path
      d="M6.5 3.5H17.2L22 8.3V23.2C22 24.1 21.3 24.8 20.4 24.8H6.5C5.6 24.8 4.9 24.1 4.9 23.2V5.1C4.9 4.2 5.6 3.5 6.5 3.5Z"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinejoin="round"
    />
    <path d="M17 3.7V8.4H21.7" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />

    {/* Circular arrow wrapping around the hourglass inside the sheet */}
    <path
      d="M18.6 15.8A5.2 5.2 0 1 1 16.5 11.6"
      stroke="currentColor"
      strokeWidth="1.45"
      strokeLinecap="round"
    />
    <path
      d="M16.9 9.5L17.2 12.2L14.5 11.9"
      stroke="currentColor"
      strokeWidth="1.45"
      strokeLinecap="round"
      strokeLinejoin="round"
    />

    {/* Hourglass inside the circular arrow */}
    <path
      d="M11.4 12.8H15.6M11.4 19H15.6M11.9 12.8L13.5 15.9L15.1 12.8M11.9 19L13.5 15.9L15.1 19"
      stroke="currentColor"
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * Custom SVG: Globe (globo terráqueo) with a smartphone + arrow inside it
 * for "Controles de sitio".
 */
export const SiteControlsGlobePhoneIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
    {/* Outer Globe */}
    <circle cx="14" cy="14" r="10.8" stroke="currentColor" strokeWidth="1.7" />
    {/* Latitude arcs */}
    <path d="M4.2 10.2H23.8M4.2 17.8H23.8" stroke="currentColor" strokeWidth="1.15" opacity="0.45" />
    {/* Outer longitude curves */}
    <path d="M10 3.7C7.5 7 7.5 21 10 24.3" stroke="currentColor" strokeWidth="1.15" opacity="0.45" />
    <path d="M18 3.7C20.5 7 20.5 21 18 24.3" stroke="currentColor" strokeWidth="1.15" opacity="0.45" />

    {/* Smartphone centered inside the globe */}
    <rect
      x="10.3"
      y="7.8"
      width="7.4"
      height="12.4"
      rx="1.6"
      fill="currentColor"
      fillOpacity="0.14"
      stroke="currentColor"
      strokeWidth="1.55"
    />
    <circle cx="14" cy="18.3" r="0.65" fill="currentColor" />

    {/* Arrow pointing into/out of the smartphone */}
    <path
      d="M12.3 13.8H16.2M14.7 12.1L16.4 13.8L14.7 15.5"
      stroke="currentColor"
      strokeWidth="1.45"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * Custom SVG: Smartphone with upward arrow (celular con flecha para arriba)
 * for opening Certificate Details inside Controles de sitio.
 */
export const PhoneUpArrowIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
    <rect x="6" y="2.5" width="12" height="19" rx="2.4" stroke="currentColor" strokeWidth="1.75" />
    <circle cx="12" cy="18.6" r="0.85" fill="currentColor" />
    <path
      d="M12 14.8V7.6M9.3 10.3L12 7.5L14.7 10.3"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
