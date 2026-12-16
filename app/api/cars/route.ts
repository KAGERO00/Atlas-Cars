import { NextRequest, NextResponse } from "next/server";
import { getCars, saveCars } from "@/lib/cars";
import { Car } from "@/lib/types";

function isAuthorized(req: NextRequest) {
  const pass = req.headers.get("x-admin-password");
  const expected = process.env.ADMIN_PASSWORD || "1234";
  return pass === expected;
}

export async function GET() {
  const cars = await getCars();
  return NextResponse.json(cars);
}

export async function POST(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }
  const body = (await req.json()) as Partial<Car>;
  const cars = await getCars();
  const newCar: Car = {
    id: `car-${Date.now()}`,
    title: String(body.title || "").trim(),
    year: Number(body.year) || new Date().getFullYear(),
    price: Number(body.price) || 0,
    fuel: (body.fuel as Car["fuel"]) || "بنزين",
    transmission: (body.transmission as Car["transmission"]) || "يدوي",
    mileage: Number(body.mileage) || 0,
    note: String(body.note || "").trim(),
    location: String(body.location || "مراكش").trim() || "مراكش",
    status: body.status === "sold" ? "sold" : "available",
    images: Array.isArray(body.images) ? body.images.filter(Boolean) : [],
    createdAt: new Date().toISOString(),
  };
  if (!newCar.title) {
    return NextResponse.json({ error: "اسم السيارة مطلوب" }, { status: 400 });
  }
  cars.unshift(newCar);
  await saveCars(cars);
  return NextResponse.json(newCar, { status: 201 });
}
