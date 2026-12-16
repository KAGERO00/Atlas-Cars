"use client";

import Image from "next/image";
import { useRef } from "react";
import { useRouter } from "next/navigation";

type Props = {
  name: string;
  tagline: string;
  adminPath: string;
};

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
      <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-2xl bg-[#FBF7F2] shadow-sm ring-1 ring-[#E8DDD0] sm:h-14 sm:w-14">
        <Image
          src="/logo.png"
          alt=""
          width={56}
          height={56}
          priority
          className="h-full w-full object-contain"
        />
      </div>
      <div>
        <p className="text-lg font-bold tracking-tight text-[#1F1814] sm:text-xl">{name}</p>
        <p className="text-xs text-[#7A7068]">{tagline}</p>
      </div>
    </div>
  );
}
