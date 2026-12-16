import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";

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

  const uploadDir = path.join(process.cwd(), "public", "uploads");
  await fs.mkdir(uploadDir, { recursive: true });

  const urls: string[] = [];
  for (const file of files) {
    const bytes = Buffer.from(await file.arrayBuffer());
    const safeName = file.name.replace(/[^a-zA-Z0-9.\-_]/g, "");
    const ext = path.extname(safeName) || ".jpg";
    const base = path.basename(safeName, ext).slice(0, 40) || "car";
    const filename = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${base}${ext}`;
    await fs.writeFile(path.join(uploadDir, filename), bytes);
    urls.push(`/uploads/${filename}`);
  }

  return NextResponse.json({ urls });
}
