export function formatPrice(price: number): string {
  return new Intl.NumberFormat("fr-MA").format(price);
}

export function formatMileage(km: number): string {
  return new Intl.NumberFormat("fr-MA").format(km);
}

export function whatsappLink(carTitle: string, year: number): string {
  const number = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "212600000000").replace(/[^0-9]/g, "");
  const message = `السلام عليكم، أنا مهتم بسيارة ${carTitle} سنة ${year} المعروضة لدىكم. هل ما زالت متاحة؟`;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export function showroomName(): string {
  return process.env.NEXT_PUBLIC_SHOWROOM_NAME || "أطلس كارز | Atlas Cars";
}