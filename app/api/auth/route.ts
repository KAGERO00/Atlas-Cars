import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const password = String((body as { password?: string }).password || "");
  const expected = process.env.ADMIN_PASSWORD || "1234";
  if (password === expected) {
    return NextResponse.json({ ok: true });
  }
  return NextResponse.json({ error: "كلمة المرور غير صحيحة" }, { status: 401 });
}
