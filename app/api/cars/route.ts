import { NextRequest, NextResponse } from "next/server";
import { getCars } from "@/lib/cars";
import { Car } from "@/lib/types";
import { getSupabaseAdmin } from "@/lib/supabase";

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
  const title = String(body.title || "").trim();
  if (!title) {
    return NextResponse.json({ error: "اسم السيارة مطلوب" }, { status: 400 });
  }

  const payload = {
    title,
    year: Number(body.year) || new Date().getFullYear(),
    price: Number(body.price) || 0,
    fuel: (body.fuel as Car["fuel"]) || "بنزين",
    transmission: (body.transmission as Car["transmission"]) || "يدوي",
    mileage: Number(body.mileage) || 0,
    note: String(body.note || "").trim() || null,
    location: String(body.location || "مراكش").trim() || "مراكش",
    status: body.status === "sold" ? "sold" : "available",
    images: Array.isArray(body.images) ? body.images.filter(Boolean) : [],
  };

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase.from("cars").insert(payload).select().single();

  if (error) {
    console.error("Supabase create car error:", error.message);
    return NextResponse.json({ error: "تعذر إضافة السيارة" }, { status: 500 });
  }

  const createdAt = (data as { created_at?: string }).created_at || new Date().toISOString();
  const newCar: Car = {
    id: String(data.id),
    title: String(data.title),
    year: Number(data.year),
    price: Number(data.price),
    fuel: data.fuel as Car["fuel"],
    transmission: data.transmission as Car["transmission"],
    mileage: Number(data.mileage),
    note: data.note || "",
    location: data.location || "مراكش",
    status: data.status === "sold" ? "sold" : "available",
    images: Array.isArray(data.images) ? data.images : [],
    createdAt,
  };

  return NextResponse.json(newCar, { status: 201 });
}
