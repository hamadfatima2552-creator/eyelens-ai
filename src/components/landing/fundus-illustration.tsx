import { cn } from "@/lib/utils";

/**
 * Original, stylised illustration of a retinal fundus (not a real patient image).
 * Drawn as inline SVG so it needs no external license.
 */
export function FundusIllustration({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 400 400"
      role="img"
      aria-label="Stylised illustration of a retinal fundus with optic disc and blood vessels"
      className={cn("h-full w-full", className)}
    >
      <defs>
        <radialGradient id="fg-retina" cx="45%" cy="50%" r="60%">
          <stop offset="0%" stopColor="#f59e5b" />
          <stop offset="55%" stopColor="#d9622b" />
          <stop offset="100%" stopColor="#7a2410" />
        </radialGradient>
        <radialGradient id="fg-disc" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff3b0" />
          <stop offset="100%" stopColor="#f5c04a" />
        </radialGradient>
        <radialGradient id="fg-macula" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#8f2c10" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#8f2c10" stopOpacity="0" />
        </radialGradient>
        <clipPath id="fg-clip">
          <circle cx="200" cy="200" r="190" />
        </clipPath>
      </defs>
      <circle cx="200" cy="200" r="196" fill="#050d1f" />
      <g clipPath="url(#fg-clip)">
        <circle cx="200" cy="200" r="190" fill="url(#fg-retina)" />
        <g fill="none" stroke="#7b1308" strokeLinecap="round" strokeWidth="5" opacity="0.9">
          <path d="M290 195 C250 170 220 120 160 70" />
          <path d="M290 195 C240 190 190 160 120 140" strokeWidth="4" />
          <path d="M290 195 C250 215 220 270 160 330" />
          <path d="M290 195 C240 210 190 240 120 262" strokeWidth="4" />
          <path d="M290 195 C230 195 170 198 90 200" strokeWidth="3" />
          <path d="M250 175 C240 140 250 110 270 80" strokeWidth="3" />
          <path d="M250 215 C240 250 250 285 270 320" strokeWidth="3" />
          <path d="M200 150 C180 135 160 125 140 100" strokeWidth="2.5" />
          <path d="M200 250 C180 265 160 275 140 300" strokeWidth="2.5" />
        </g>
        <circle cx="170" cy="205" r="42" fill="url(#fg-macula)" />
        <circle cx="290" cy="195" r="30" fill="url(#fg-disc)" />
        <circle cx="290" cy="195" r="12" fill="#fff9dc" opacity="0.9" />
        <ellipse cx="120" cy="120" rx="80" ry="40" fill="#fff" opacity="0.07" transform="rotate(-35 120 120)" />
      </g>
    </svg>
  );
}
