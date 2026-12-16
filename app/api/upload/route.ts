import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin, getSupabaseBucket } from "@/lib/supabase";

function isAuthorized(req: NextRequest) {
  const pass = req.headers.get("x-admin-password");
  const expected = process.env.ADMIN_PASSWORD || "1234";
  return pass === expected;
}

export async function POST(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  const form = await req.formData();
  const files = form.getAll("files").filter((f): f is File => f instanceof File);
  if (files.length === 0) {
    return NextResponse.json({ error: "لم يتم اختيار أي صورة" }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();
  const bucket = getSupabaseBucket();
  const urls: string[] = [];

  for (const file of files) {
    const bytes = Buffer.from(await file.arrayBuffer());
    const safeName = file.name.replace(/[^a-zA-Z0-9.\-_]/g, "");
    const ext = pathExt(safeName);
    const base = safeName.slice(0, Math.max(0, safeName.length - ext.length)).slice(0, 40) || "car";
    const filename = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${base}${ext}`;
    const path = `cars/${filename}`;

    const { error } = await supabase.storage
      .from(bucket)
      .upload(path, bytes, {
        contentType: file.type || "image/jpeg",
        upsert: false,
      });

    if (error) {
      console.error("Supabase upload error:", error.message);
      return NextResponse.json({ error: "تعذر رفع الصور" }, { status: 500 });
    }

    const { data: publicData } = supabase.storage.from(bucket).getPublicUrl(path);
    urls.push(publicData.publicUrl);
  }

  return NextResponse.json({ urls });
}

function pathExt(name: string) {
  const idx = name.lastIndexOf(".");
  if (idx === -1) return ".jpg";
  const ext = name.slice(idx).toLowerCase();
  return /^\.[a-z0-9]{1,8}$/.test(ext) ? ext : ".jpg";
}
