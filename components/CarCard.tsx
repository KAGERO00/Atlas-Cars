"use client";

import Image from "next/image";
import Link from "next/link";
import { Car } from "@/lib/types";
import { formatMileage, formatPrice } from "@/lib/format";
import { Fuel, Gauge, GitBranch, MapPin, Calendar } from "lucide-react";
import { getDictionary, type Locale } from "@/lib/i18n";

const fuelLabels: Record<string, Record<Locale, string>> = {
  "بنزين": { ar: "بنزين", fr: "Essence", en: "Petrol" },
  "ديزل": { ar: "ديزل", fr: "Diesel", en: "Diesel" },
  "هايبرد": { ar: "هايبرد", fr: "Hybride", en: "Hybrid" },
};

const transmissionLabels: Record<string, Record<Locale, string>> = {
  "أوتوماتيك": { ar: "أوتوماتيك", fr: "Automatique", en: "Automatic" },
  "يدوي": { ar: "يدوي", fr: "Manuelle", en: "Manual" },
};

function label(map: Record<string, Record<Locale, string>>, value: string, locale: Locale) {
  return map[value]?.[locale] || value;
}

export default function CarCard({ car, locale }: { car: Car; locale: Locale }) {
  const t = getDictionary(locale);
  const isAvailable = car.status === "available";
  const image = car.images[0] || "https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&w=1200&q=80";

  return (
    <Link
      href={`/car/${car.id}`}
      className="group block overflow-hidden rounded-3xl bg-white/95 ring-1 ring-[#E8DDD0] shadow-[0_10px_30px_rgba(42,33,28,0.06)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_45px_rgba(42,33,28,0.12)]"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-[#EFE6DA]">
        <Image
          src={image}
          alt={car.title}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
          className="object-cover transition duration-500 group-hover:scale-[1.03]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />
        <div className="absolute right-3 top-3">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold backdrop-blur-sm ${
              isAvailable
                ? "bg-[#F3FAF6]/95 text-[#1F7A57] ring-1 ring-[#CFE5D8]"
                : "bg-[#FBF6F1]/95 text-[#7A7068] ring-1 ring-[#E6DCD1]"
            }`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${isAvailable ? "bg-[#2E9B6D]" : "bg-[#B8AEA5]"}`} />
            {isAvailable ? t.card.available : t.card.sold}
          </span>
        </div>
        <div className="absolute bottom-3 right-3">
          <span className="inline-flex items-center gap-1 rounded-full bg-black/35 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
            <MapPin className="h-3 w-3" />
            {car.location || "مراكش"}
          </span>
        </div>
      </div>

      <div className="p-4 sm:p-5">
        <div className="mb-3">
          <p className="mb-1 text-[11px] font-medium tracking-wide text-[#B45309]">{t.card.collection}</p>
          <h3 className="text-lg font-bold tracking-tight text-[#1F1814]">{car.title}</h3>
        </div>

        <div className="mb-4 flex items-end gap-1.5">
          <span className="text-2xl font-extrabold tracking-tight text-[#1F1814]">{formatPrice(car.price)}</span>
          <span className="mb-1 text-sm font-semibold text-[#9A3412]">{t.card.currency}</span>
        </div>

        <div className="flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FBF6F1] px-3 py-1.5 text-[11px] font-medium text-[#5F564F] ring-1 ring-[#EFE4D8]">
            <Calendar className="h-3.5 w-3.5 text-[#B45309]" />
            {t.card.model} {car.year}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FBF6F1] px-3 py-1.5 text-[11px] font-medium text-[#5F564F] ring-1 ring-[#EFE4D8]">
            <Fuel className="h-3.5 w-3.5 text-[#B45309]" />
            {label(fuelLabels, car.fuel, locale)}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FBF6F1] px-3 py-1.5 text-[11px] font-medium text-[#5F564F] ring-1 ring-[#EFE4D8]">
            <GitBranch className="h-3.5 w-3.5 text-[#B45309]" />
            {label(transmissionLabels, car.transmission, locale)}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FBF6F1] px-3 py-1.5 text-[11px] font-medium text-[#5F564F] ring-1 ring-[#EFE4D8]">
            <Gauge className="h-3.5 w-3.5 text-[#B45309]" />
            {formatMileage(car.mileage)} {t.card.km}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FBF6F1] px-3 py-1.5 text-[11px] font-medium text-[#5F564F] ring-1 ring-[#EFE4D8]">
            <MapPin className="h-3.5 w-3.5 text-[#B45309]" />
            {car.location || "مراكش"}
          </span>
        </div>
      </div>
    </Link>
  );
}
