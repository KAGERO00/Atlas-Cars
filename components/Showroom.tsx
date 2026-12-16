"use client";

import { useMemo, useState } from "react";
import { Car } from "@/lib/types";
import CarCard from "./CarCard";
import { SlidersHorizontal } from "lucide-react";
import { getDictionary, type Locale } from "@/lib/i18n";

type FilterKey = "all" | "available" | "automatic" | "economic";

export default function Showroom({ initialCars, locale }: { initialCars: Car[]; locale: Locale }) {
  const [active, setActive] = useState<FilterKey>("all");
  const t = getDictionary(locale);

  const filters: { key: FilterKey; label: string }[] = [
    { key: "all", label: t.filters.all },
    { key: "available", label: t.filters.available },
    { key: "automatic", label: t.filters.automatic },
    { key: "economic", label: t.filters.economic },
  ];

  const filtered = useMemo(() => {
    switch (active) {
      case "available":
        return initialCars.filter((c) => c.status === "available");
      case "automatic":
        return initialCars.filter((c) => c.transmission === "أوتوماتيك");
      case "economic":
        return initialCars.filter((c) => c.price <= 220000);
      default:
        return initialCars;
    }
  }, [active, initialCars]);

  const counts: Record<FilterKey, number> = {
    all: initialCars.length,
    available: initialCars.filter((c) => c.status === "available").length,
    automatic: initialCars.filter((c) => c.transmission === "أوتوماتيك").length,
    economic: initialCars.filter((c) => c.price <= 220000).length,
  };

  return (
    <section>
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-sm text-[#6E655D]">
            <SlidersHorizontal className="h-4 w-4 text-[#B45309]" />
            <span>{t.filters.quickFilter}</span>
          </div>
          <p className="mt-1 text-xs text-[#8A7F75]">{t.filters.quickFilterHint}</p>
        </div>
        <span className="rounded-full bg-white/80 px-3 py-1.5 text-xs text-[#6E655D] ring-1 ring-[#E8DDD0]">
          {filtered.length} {t.filters.carsCount}
        </span>
      </div>

      <div className="no-scrollbar -mx-4 mb-8 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        {filters.map((f) => {
          const isActive = active === f.key;
          return (
            <button
              key={f.key}
              onClick={() => setActive(f.key)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium transition-all duration-200 ${
                isActive
                  ? "bg-[#9A3412] text-white shadow-sm shadow-[#9A3412]/20 ring-1 ring-[#9A3412]"
                  : "bg-white/90 text-[#5F564F] ring-1 ring-[#E8DDD0] hover:bg-[#FFF9F4] hover:text-[#2A211C]"
              }`}
            >
              <span>{f.label}</span>
              <span
                className={`inline-flex min-w-[1.25rem] items-center justify-center rounded-full px-1.5 py-0.5 text-[10px] ${
                  isActive ? "bg-white/20 text-white" : "bg-[#F7F1EA] text-[#7A7068]"
                }`}
              >
                {counts[f.key]}
              </span>
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#DCCEBE] bg-white/70 px-6 py-16 text-center">
          <p className="text-lg font-semibold text-[#2A211C]">{t.filters.emptyTitle}</p>
          <p className="mt-2 text-sm text-[#6E655D]">{t.filters.emptyText}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((car) => (
            <CarCard key={car.id} car={car} locale={locale} />
          ))}
        </div>
      )}
    </section>
  );
}
