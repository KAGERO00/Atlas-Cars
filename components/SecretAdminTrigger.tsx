"use client";

import { useRef } from "react";
import { useRouter } from "next/navigation";

type Props = {
  name: string;
  tagline: string;
  adminPath: string;
};

function AtlasLogo() {
  return (
    <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" aria-hidden="true">
      <path
        d="M14 36V21.5C14 15.9772 18.4772 11.5 24 11.5C29.5228 11.5 34 15.9772 34 21.5V36"
        stroke="#E6B877"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path d="M10 36.5H38" stroke="#E6B877" strokeWidth="1.8" strokeLinecap="round" />
      <path
        d="M16.5 30.5H31.5L29.6 26.2C29.27 25.46 28.54 25 27.73 25H20.27C19.46 25 18.73 25.46 18.4 26.2L16.5 30.5Z"
        stroke="#FBF3EA"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <circle cx="19.5" cy="33" r="1.7" stroke="#FBF3EA" strokeWidth="1.3" />
      <circle cx="28.5" cy="33" r="1.7" stroke="#FBF3EA" strokeWidth="1.3" />
      <path d="M24 8.5V10.5" stroke="#D97745" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M20.5 9.5L21.3 11.2" stroke="#D97745" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M27.5 9.5L26.7 11.2" stroke="#D97745" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

export default function SecretAdminTrigger({ name, tagline, adminPath }: Props) {
  const router = useRouter();
  const tapsRef = useRef<number[]>([]);

  const handleTap = () => {
    const now = Date.now();
    // Keep only taps within the last 2.5 seconds
    tapsRef.current = [...tapsRef.current, now].filter((t) => now - t <= 2500);

    if (tapsRef.current.length >= 5) {
      tapsRef.current = [];
      router.push(adminPath);
    }
  };

  return (
    <div
      onClick={handleTap}
      className="flex cursor-default select-none touch-manipulation items-center gap-3"
      role="button"
      aria-label={name}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleTap();
        }
      }}
    >
      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#2A211C] text-white shadow-sm ring-1 ring-[#3B312B]">
        <AtlasLogo />
      </div>
      <div>
        <p className="text-lg font-bold tracking-tight text-[#1F1814] sm:text-xl">{name}</p>
        <p className="text-xs text-[#7A7068]">{tagline}</p>
      </div>
    </div>
  );
}