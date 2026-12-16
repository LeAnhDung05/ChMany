"use client";

import { Play } from "lucide-react";
import type { LanguageCode } from "@/types";

interface LessonSceneIllustrationProps {
  language: LanguageCode;
  className?: string;
}

/**
 * Warm, editorial anime-inspired café conversation illustration for the
 * "Bài học hôm nay" card thumbnail (zero external network dependency, razor-sharp SVG).
 */
export function LessonSceneIllustration({
  language,
  className = "",
}: LessonSceneIllustrationProps) {
  const isGerman = language === "de";

  return (
    <div
      className={`relative overflow-hidden rounded-[18px] bg-gradient-to-br from-[#FDE7D2] via-[#F7D7C4] to-[#E6D6F9] select-none ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 320 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full object-cover"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id="cafeWall" x1="0" y1="0" x2="320" y2="200" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={isGerman ? "#F9E7D6" : "#FCE6D4"} />
            <stop offset="55%" stopColor="#F5D7C8" />
            <stop offset="100%" stopColor="#E4D7FA" />
          </linearGradient>
          <linearGradient id="sunbeam" x1="160" y1="0" x2="115" y2="180" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFDF7" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#FFF7E6" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="tableWood" x1="0" y1="150" x2="320" y2="200" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#D9AD8B" />
            <stop offset="100%" stopColor="#BD8D6A" />
          </linearGradient>
          <linearGradient id="windowSky" x1="115" y1="12" x2="215" y2="115" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#DCE6FF" />
            <stop offset="55%" stopColor="#F7E5F5" />
            <stop offset="100%" stopColor="#FFE8D6" />
          </linearGradient>
        </defs>

        {/* Warm cafe interior wall */}
        <rect width="320" height="200" fill="url(#cafeWall)" />

        {/* Arched sunlit window */}
        <path
          d="M110 120V54C110 27.49 131.49 6 158 6H164C190.51 6 212 27.49 212 54V120H110Z"
          fill="url(#windowSky)"
          stroke="#FFF5EB"
          strokeWidth="4"
        />
        <line x1="161" y1="6" x2="161" y2="120" stroke="#FFF5EB" strokeWidth="3" />
        <line x1="110" y1="66" x2="212" y2="66" stroke="#FFF5EB" strokeWidth="3" />

        {/* Soft distant silhouette outside window */}
        <path
          d="M114 118C128 102 146 98 164 106C182 96 198 99 208 118H114Z"
          fill="#CBBDF0"
          fillOpacity="0.65"
        />

        {/* Sunbeam diagonal */}
        <polygon points="118,16 206,16 146,188 52,188" fill="url(#sunbeam)" />

        {/* Hanging pendant lamp */}
        <line x1="56" y1="0" x2="56" y2="34" stroke="#7E6B88" strokeWidth="2" />
        <path d="M40 44C40 35 47 30 56 30C65 30 72 35 72 44H40Z" fill="#FFF4DC" stroke="#D2B49A" strokeWidth="1.5" />
        <ellipse cx="56" cy="45" rx="12" ry="3.5" fill="#FFE7A8" />

        {/* Cozy indoor potted plant (right) */}
        <path d="M276 116C268 94 272 74 286 64C284 82 286 98 282 116Z" fill="#77B08A" />
        <path d="M286 116C296 96 308 82 314 68C302 74 290 92 284 116Z" fill="#5D9A73" />
        <path d="M278 116C264 102 252 94 246 84C260 88 272 100 280 116Z" fill="#8CC19B" />
        <rect x="266" y="114" width="32" height="26" rx="6" fill="#D59A84" />

        {/* Left character (friendly young man leaning in conversation) */}
        {/* Torso / sweater */}
        <path
          d="M36 164C40 130 62 118 86 118C108 118 124 132 128 164H36Z"
          fill={isGerman ? "#5B77B8" : "#6D62A8"}
        />
        <path d="M74 118L84 134L94 118" fill="#F8EEE6" />
        {/* Neck & Head */}
        <rect x="78" y="102" width="12" height="18" rx="6" fill="#F7CDB4" />
        <circle cx="84" cy="84" r="24" fill="#FAD4BC" />
        {/* Hair */}
        <path
          d="M59 83C59 64 71 54 88 55C103 56 110 67 109 81C103 73 95 69 83 70C74 71 67 76 64 85L59 83Z"
          fill="#372B47"
        />
        {/* Smile & Eyes */}
        <circle cx="92" cy="84" r="2.2" fill="#372B47" />
        <circle cx="78" cy="84" r="2.2" fill="#372B47" />
        <path d="M82 94C85 97 90 97 93 94" stroke="#B66F5A" strokeWidth="2" strokeLinecap="round" />

        {/* Right character (friendly young woman smiling across table) */}
        {/* Long hair back */}
        <path
          d="M198 76C198 56 214 48 232 49C250 50 264 64 264 90V136H198V76Z"
          fill="#4A3554"
        />
        {/* Torso / warm cream sweater */}
        <path
          d="M184 164C188 130 206 118 230 118C254 118 272 132 276 164H184Z"
          fill="#FFF4EB"
        />
        <path d="M214 120C220 132 238 132 244 120" stroke="#E5C8B5" strokeWidth="2" />
        {/* Neck & Head */}
        <rect x="223" y="102" width="12" height="18" rx="6" fill="#F7CDB4" />
        <circle cx="228" cy="84" r="23" fill="#FAD8C3" />
        {/* Bangs */}
        <path
          d="M204 82C206 63 218 55 232 56C245 57 253 67 253 82C246 73 238 70 227 71C218 72 211 76 204 82Z"
          fill="#4A3554"
        />
        {/* Smile & Eyes */}
        <circle cx="220" cy="84" r="2.2" fill="#372B47" />
        <circle cx="234" cy="84" r="2.2" fill="#372B47" />
        <path d="M222 94C225 97 230 97 233 94" stroke="#B66F5A" strokeWidth="2" strokeLinecap="round" />
        {/* Subtle blush */}
        <ellipse cx="215" cy="90" rx="4" ry="2.2" fill="#F4A5AE" fillOpacity="0.5" />
        <ellipse cx="238" cy="90" rx="4" ry="2.2" fill="#F4A5AE" fillOpacity="0.5" />

        {/* Cafe wooden table foreground */}
        <path d="M0 156H320V200H0V156Z" fill="url(#tableWood)" />
        <rect x="0" y="154" width="320" height="5" fill="#E8C2A2" />

        {/* Two cozy cafe drinks on table */}
        <rect x="116" y="138" width="22" height="24" rx="5" fill="#FFFDF9" stroke="#E2D6EE" strokeWidth="1.5" />
        <path d="M138 144H143C145.5 144 147 146 147 148.5C147 151 145.5 153 143 153H138" stroke="#FFFDF9" strokeWidth="2.5" />
        <path d="M123 132C123 128 127 128 127 124" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeOpacity="0.8" />

        <rect x="174" y="132" width="20" height="30" rx="5" fill="#FCE5C4" stroke="#FFF9F0" strokeWidth="1.5" />
        <rect x="176" y="143" width="16" height="17" rx="3" fill="#D59A6B" fillOpacity="0.7" />
        <line x1="184" y1="120" x2="188" y2="146" stroke="#7848FB" strokeWidth="2.2" strokeLinecap="round" />

        {/* Small floating conversation motif */}
        <rect x="136" y="64" width="46" height="22" rx="11" fill="#FFFFFF" fillOpacity="0.86" />
        <circle cx="151" cy="75" r="2.6" fill="#7848FB" />
        <circle cx="159" cy="75" r="2.6" fill="#9D75FF" />
        <circle cx="167" cy="75" r="2.6" fill="#C4ADFF" />
      </svg>

      {/* Center subtle play indicator + corner frosted play button */}
      <span className="absolute bottom-2.5 right-2.5 flex h-9 w-9 items-center justify-center rounded-full bg-card/90 text-primary shadow-md backdrop-blur-sm transition-transform group-hover:scale-110">
        <Play className="h-4 w-4 fill-primary ml-0.5" />
      </span>
    </div>
  );
}
