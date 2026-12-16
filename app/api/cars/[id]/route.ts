import { NextRequest, NextResponse } from "next/server";
import { getCarById } from "@/lib/cars";
import { Car } from "@/lib/types";
import { getSupabaseAdmin } from "@/lib/supabase";

function isAuthorized(req: NextRequest) {
  const pass = req.headers.get("x-admin-password");
  const expected = process.env.ADMIN_PASSWORD || "1234";
  return pass === expected;
}

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const car = await getCarById(params.id);
  if (!car) return NextResponse.json({ error: "غير موجود" }, { status: 404 });
  return NextResponse.json(car);
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  const existing = await getCarById(params.id);
  if (!existing) return NextResponse.json({ error: "غير موجود" }, { status: 404 });

  const body = (await req.json()) as Partial<Car>;
  const payload: Record<string, unknown> = {};

  if (body.title !== undefined) payload.title = String(body.title).trim();
  if (body.year !== undefined) payload.year = Number(body.year);
  if (body.price !== undefined) payload.price = Number(body.price);
  if (body.fuel !== undefined) payload.fuel = body.fuel;
  if (body.transmission !== undefined) payload.transmission = body.transmission;
  if (body.mileage !== undefined) payload.mileage = Number(body.mileage);
  if (body.note !== undefined) payload.note = String(body.note).trim() || null;
  if (body.location !== undefined) payload.location = String(body.location).trim() || "مراكش";
  if (body.status !== undefined) payload.status = body.status === "sold" ? "sold" : "available";
  if (Array.isArray(body.images)) payload.images = body.images.filter(Boolean);

  if (Object.keys(payload).length === 0) {
    return NextResponse.json(existing);
  }

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("cars")
    .update(payload)
    .eq("id", params.id)
    .select()
    .maybeSingle();

  if (error) {
    console.error("Supabase update car error:", error.message);
    return NextResponse.json({ error: "تعذر تحديث السيارة" }, { status: 500 });
  }
  if (!data) return NextResponse.json({ error: "غير موجود" }, { status: 404 });

  return NextResponse.json(data);
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("cars")
    .delete()
    .eq("id", params.id)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("Supabase delete car error:", error.message);
    return NextResponse.json({ error: "تعذر حذف السيارة" }, { status: 500 });
  }
  if (!data) return NextResponse.json({ error: "غير موجود" }, { status: 404 });

  return NextResponse.json({ ok: true });
}
