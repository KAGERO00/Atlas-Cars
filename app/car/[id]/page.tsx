import Link from "next/link";
import { notFound } from "next/navigation";
import { getCarById } from "@/lib/cars";
import { formatPrice, formatMileage, whatsappLink, showroomName } from "@/lib/format";
import ImageGallery from "@/components/ImageGallery";
import { ArrowRight, Calendar, Fuel, Gauge, GitBranch, MessageCircle, BadgeCheck, Info, MapPin } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function CarPage({ params }: { params: { id: string } }) {
  const car = await getCarById(params.id);
  if (!car) notFound();

  const isAvailable = car.status === "available";
  const wa = whatsappLink(car.title, car.year);
  const name = showroomName();

  const specs = [
    { label: "السنة", value: String(car.year), icon: Calendar },
    { label: "الوقود", value: car.fuel, icon: Fuel },
    { label: "ناقل الحركة", value: car.transmission, icon: GitBranch },
    { label: "المسافة المقطوعة", value: `${formatMileage(car.mileage)} كم`, icon: Gauge },
  ];

  return (
    <main className="min-h-screen bg-[#FAF6F1] text-[#2A211C]">
      <div className="mx-auto max-w-7xl px-4 pb-28 pt-5 sm:px-6 lg:px-8 lg:pb-16">
        <header className="mb-6 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-medium text-[#5F564F] ring-1 ring-[#E8DDD0] transition hover:bg-[#FCF9F6] hover:text-[#2A211C]"
          >
            <ArrowRight className="h-4 w-4" />
            <span>العودة للمعرض</span>
          </Link>
          <Link href="/" className="text-sm font-bold text-[#2A211C]">
            {name}
          </Link>
        </header>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <ImageGallery images={car.images} title={car.title} />
          </div>

          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-6">
              <div className="mb-4 flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                    isAvailable
                      ? "bg-[#EEF8F2] text-[#1F7A57] ring-1 ring-[#D3E8DB]"
                      : "bg-[#F5F0EA] text-[#7A7068] ring-1 ring-[#E6DACE]"
                  }`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${isAvailable ? "bg-[#2E9B6D]" : "bg-[#B8AEA5]"}`} />
                  {isAvailable ? "متاحة" : "تم البيع"}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-medium text-[#6E655D] ring-1 ring-[#E8DDD0]">
                  <MapPin className="h-3.5 w-3.5 text-[#B45309]" />
                  {car.location || "مراكش"}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-medium text-[#6E655D] ring-1 ring-[#E8DDD0]">
                  <BadgeCheck className="h-3.5 w-3.5 text-[#D97706]" />
                  تم التحقق من المعلومات
                </span>
              </div>

              <p className="mb-1 text-sm text-[#8A7F75]">موديل {car.year}</p>
              <h1 className="text-3xl font-extrabold tracking-tight text-[#2A211C] sm:text-4xl">{car.title}</h1>

              <div className="mt-5 flex items-end gap-2 border-b border-[#E8DDD0] pb-6">
                <span className="text-4xl font-extrabold tracking-tight text-[#2A211C]">{formatPrice(car.price)}</span>
                <span className="mb-1.5 text-base font-medium text-[#7A7068]">درهم</span>
              </div>

              <div className="mt-6">
                <h2 className="mb-3 text-sm font-semibold text-[#2A211C]">المواصفات</h2>
                <div className="grid grid-cols-2 gap-3">
                  {specs.map((spec) => {
                    const Icon = spec.icon;
                    return (
                      <div key={spec.label} className="rounded-2xl bg-white p-4 ring-1 ring-[#E8DDD0]">
                        <div className="mb-2 flex items-center gap-2 text-[#8A7F75]">
                          <Icon className="h-4 w-4 text-[#B45309]" />
                          <span className="text-xs">{spec.label}</span>
                        </div>
                        <p className="text-sm font-semibold text-[#2A211C]">{spec.value}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {car.note && (
                <div className="mt-6 rounded-2xl bg-white p-5 ring-1 ring-[#E8DDD0]">
                  <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#2A211C]">
                    <Info className="h-4 w-4 text-[#B45309]" />
                    <span>ملاحظة البائع</span>
                  </div>
                  <p className="text-sm leading-7 text-[#5F564F]">{car.note}</p>
                </div>
              )}

              <div className="mt-6 hidden lg:block">
                <a
                  href={wa}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2.5 rounded-2xl bg-[#9A3412] px-6 py-4 text-base font-semibold text-white shadow-lg shadow-[#9A3412]/15 transition hover:bg-[#7C2D12]"
                >
                  <MessageCircle className="h-5 w-5" />
                  <span>تواصل عبر واتساب</span>
                </a>
                <p className="mt-3 text-center text-xs text-[#8A7F75]">سيتم فتح واتساب برسالة جاهزة حول هذه السيارة</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating mobile CTA */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#E8DDD0] bg-[#FBF7F2]/96 p-4 backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-7xl items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-[#2A211C]">{car.title}</p>
            <p className="text-xs text-[#6E655D]">{formatPrice(car.price)} درهم</p>
          </div>
          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#9A3412] px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#9A3412]/15 transition hover:bg-[#7C2D12]"
          >
            <MessageCircle className="h-4 w-4" />
            <span>تواصل عبر واتساب</span>
          </a>
        </div>
      </div>
    </main>
  );
}