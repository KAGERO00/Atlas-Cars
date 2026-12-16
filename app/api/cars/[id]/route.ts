import { NextRequest, NextResponse } from "next/server";
import { getCars, saveCars } from "@/lib/cars";
import { Car } from "@/lib/types";

function isAuthorized(req: NextRequest) {
  const pass = req.headers.get("x-admin-password");
  const expected = process.env.ADMIN_PASSWORD || "1234";
  return pass === expected;
}

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const cars = await getCars();
  const car = cars.find((c) => c.id === params.id);
  if (!car) return NextResponse.json({ error: "غير موجود" }, { status: 404 });
  return NextResponse.json(car);
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }
  const body = (await req.json()) as Partial<Car>;
  const cars = await getCars();
  const idx = cars.findIndex((c) => c.id === params.id);
  if (idx === -1) return NextResponse.json({ error: "غير موجود" }, { status: 404 });
  const existing = cars[idx];
  const updated: Car = {
    ...existing,
    title: body.title !== undefined ? String(body.title).trim() : existing.title,
    year: body.year !== undefined ? Number(body.year) : existing.year,
    price: body.price !== undefined ? Number(body.price) : existing.price,
    fuel: (body.fuel as Car["fuel"]) ?? existing.fuel,
    transmission: (body.transmission as Car["transmission"]) ?? existing.transmission,
    mileage: body.mileage !== undefined ? Number(body.mileage) : existing.mileage,
    note: body.note !== undefined ? String(body.note).trim() : existing.note,
    location: body.location !== undefined ? String(body.location).trim() : (existing.location || "مراكش"),
    status: body.status ?? existing.status,
    images: Array.isArray(body.images) ? body.images.filter(Boolean) : existing.images,
  };
  cars[idx] = updated;
  await saveCars(cars);
  return NextResponse.json(updated);
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }
  const cars = await getCars();
  const next = cars.filter((c) => c.id !== params.id);
  if (next.length === cars.length) return NextResponse.json({ error: "غير موجود" }, { status: 404 });
  await saveCars(next);
  return NextResponse.json({ ok: true });
}
