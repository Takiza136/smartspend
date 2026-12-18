/**
 * Bespoke SmartSpend Brand Logo & Friendly Companion Mascot ("Spen")
 */

export function SmartSpendLogo({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="smartspend-logo-grad" x1="2" y1="2" x2="34" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="32" height="32" rx="10" fill="url(#smartspend-logo-grad)" />
      <rect x="2.75" y="2.75" width="30.5" height="30.5" rx="9.25" stroke="#047857" strokeWidth="1.5" />
      <circle cx="18" cy="18.5" r="9.5" fill="#FFFFFF" fillOpacity="0.18" />
      <path
        d="M22.2 13.4C21.2 12.1 19.7 11.4 17.9 11.4C15.4 11.4 13.6 12.8 13.6 14.8C13.6 16.9 15.3 17.8 18.1 18.4C20.9 19 22.6 20 22.6 22.2C22.6 24.4 20.6 26 17.8 26C15.6 26 13.9 25.1 12.8 23.6"
        stroke="#FFFFFF"
        strokeWidth="2.9"
        strokeLinecap="round"
      />
      <path d="M18 9.2V11.2M18 26V28" stroke="#FDE047" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="26.5" cy="9.5" r="2.6" fill="#FBBF24" />
    </svg>
  );
}

export type MascotMood = 'happy' | 'excited' | 'alert';

/**
 * "Spen" — Minimalist Duolingo-inspired emerald coin-sprout companion with dynamic mood.
 */
export function SmartSpendMascot({
  mood = 'happy',
  className = 'h-16 w-16',
}: {
  mood?: MascotMood;
  className?: string;
}) {
  const bodyFill =
    mood === 'alert' ? '#FB7185' : mood === 'excited' ? '#10B981' : '#22C55E';
  const bodyStroke =
    mood === 'alert' ? '#E11D48' : mood === 'excited' ? '#047857' : '#15803D';
  const bellyFill =
    mood === 'alert' ? '#FFE4E6' : mood === 'excited' ? '#D1FAE5' : '#DCFCE7';

  return (
    <svg viewBox="0 0 80 80" fill="none" className={className} aria-hidden="true">
      {/* Sprout leaf on top (representing growing savings) */}
      <path d="M40 18V10" stroke="#15803D" strokeWidth="3" strokeLinecap="round" />
      <path
        d="M40 13C40 7 47 5 52 8C49 13 44 15 40 13Z"
        fill="#4ADE80"
        stroke="#15803D"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M40 14C37 9 31 8 28 11C31 15 36 16 40 14Z"
        fill="#86EFAC"
        stroke="#15803D"
        strokeWidth="2"
        strokeLinejoin="round"
      />

      {/* Excited golden sparkle */}
      {mood === 'excited' && (
        <path
          d="M65 16L67 21L72 23L67 25L65 30L63 25L58 23L63 21L65 16Z"
          fill="#FBBF24"
        />
      )}

      {/* Cute little feet */}
      <ellipse cx="30" cy="69" rx="7" ry="4" fill="#F59E0B" />
      <ellipse cx="50" cy="69" rx="7" ry="4" fill="#F59E0B" />

      {/* Plump round body */}
      <rect
        x="14"
        y="18"
        width="52"
        height="50"
        rx="24"
        fill={bodyFill}
        stroke={bodyStroke}
        strokeWidth="2.5"
      />

      {/* Soft light belly */}
      <ellipse cx="40" cy="52" rx="17" ry="11" fill={bellyFill} />

      {/* Coin slot badge on belly */}
      <rect x="33" y="49" width="14" height="3.5" rx="1.75" fill={bodyStroke} opacity="0.55" />

      {/* Rosy cheeks */}
      <ellipse cx="24" cy="41" rx="4.2" ry="2.6" fill="#FDA4AF" opacity="0.75" />
      <ellipse cx="56" cy="41" rx="4.2" ry="2.6" fill="#FDA4AF" opacity="0.75" />

      {/* Expressive eyes & mouth */}
      {mood === 'excited' ? (
        <>
          <path
            d="M27 35C29 31 33 31 35 35"
            stroke="#0F172A"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M45 35C47 31 51 31 53 35"
            stroke="#0F172A"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M34 40C36 45 44 45 46 40Z"
            fill="#0F172A"
          />
        </>
      ) : mood === 'alert' ? (
        <>
          <circle cx="31" cy="35" r="4" fill="#0F172A" />
          <circle cx="32.4" cy="33.5" r="1.3" fill="#FFFFFF" />
          <circle cx="49" cy="35" r="4" fill="#0F172A" />
          <circle cx="50.4" cy="33.5" r="1.3" fill="#FFFFFF" />
          <path
            d="M35 44C37.5 41.5 42.5 41.5 45 44"
            stroke="#0F172A"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          {/* Cute blue sweat drop */}
          <path
            d="M62 24C62 24 66 29 66 31.5C66 33.7 64.2 35.5 62 35.5C59.8 35.5 58 33.7 58 31.5C58 29 62 24 62 24Z"
            fill="#38BDF8"
          />
        </>
      ) : (
        <>
          <circle cx="31" cy="35" r="4.2" fill="#0F172A" />
          <circle cx="32.5" cy="33.4" r="1.4" fill="#FFFFFF" />
          <circle cx="49" cy="35" r="4.2" fill="#0F172A" />
          <circle cx="50.5" cy="33.4" r="1.4" fill="#FFFFFF" />
          <path
            d="M34.5 41C37 44.5 43 44.5 45.5 41"
            stroke="#0F172A"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </>
      )}
    </svg>
  );
}
