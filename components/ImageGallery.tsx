"use client";

import Image from "next/image";
import { useState } from "react";
import { ChevronRight, ChevronLeft } from "lucide-react";
import { getDictionary, type Locale } from "@/lib/i18n";

export default function ImageGallery({ images, title, locale }: { images: string[]; title: string; locale: Locale }) {
  const t = getDictionary(locale).gallery;
  const safeImages = images.length > 0 ? images : ["https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=1200&q=80"];
  const [index, setIndex] = useState(0);

  const prev = () => setIndex((i) => (i - 1 + safeImages.length) % safeImages.length);
  const next = () => setIndex((i) => (i + 1) % safeImages.length);

  return (
    <div className="space-y-3">
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-[#EFE8E0] ring-1 ring-[#E8DDD0] sm:aspect-[16/10]">
        <Image
          src={safeImages[index]}
          alt={`${title} - ${t.image} ${index + 1}`}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 60vw"
          className="object-cover"
        />
        {safeImages.length > 1 && (
          <>
            <button
              onClick={prev}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/92 p-2 text-[#2A211C] shadow-md ring-1 ring-[#E8DDD0] backdrop-blur transition hover:bg-white"
              aria-label={t.prev}
            >
              <ChevronRight className="h-5 w-5" />
            </button>
            <button
              onClick={next}
              className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/92 p-2 text-[#2A211C] shadow-md ring-1 ring-[#E8DDD0] backdrop-blur transition hover:bg-white"
              aria-label={t.next}
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5 rounded-full bg-black/25 px-3 py-1.5 backdrop-blur-sm">
              {safeImages.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setIndex(i)}
                  aria-label={`${t.image} ${i + 1}`}
                  className={`h-1.5 rounded-full transition-all ${i === index ? "w-5 bg-white" : "w-1.5 bg-white/60"}`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {safeImages.length > 1 && (
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
          {safeImages.map((img, i) => (
            <button
              key={i}
              onClick={() => setIndex(i)}
              className={`relative aspect-[4/3] overflow-hidden rounded-xl bg-[#EFE8E0] ring-2 transition ${
                i === index ? "ring-[#9A3412]" : "ring-transparent opacity-70 hover:opacity-100"
              }`}
            >
              <Image src={img} alt={`${title} ${t.thumbnail} ${i + 1}`} fill sizes="120px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
