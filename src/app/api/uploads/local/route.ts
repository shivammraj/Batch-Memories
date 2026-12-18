import { NextResponse } from "next/server";
import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import { cookies } from "next/headers";
import { STUDENT_TOKEN_COOKIE } from "@/lib/batch-pass";

const MAX_BYTES = 25 * 1024 * 1024; // 25 MB

export async function POST(request: Request) {
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Expected multipart form data." },
      { status: 400 }
    );
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file provided." }, { status: 400 });
  }

  if (file.size <= 0 || file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "File size must be between 1 byte and 25 MB." },
      { status: 400 }
    );
  }

  const cookieStore = await cookies();
  let rawVisitor = cookieStore.get(STUDENT_TOKEN_COOKIE)?.value;
  let shouldSetCookie = false;

  if (!rawVisitor) {
    rawVisitor = crypto.randomBytes(24).toString("hex");
    shouldSetCookie = true;
  }

  const visitorPrefix = crypto
    .createHash("sha256")
    .update(rawVisitor)
    .digest("hex")
    .slice(0, 24);

  const requestedName =
    typeof formData.get("fileName") === "string" &&
    String(formData.get("fileName")).trim()
      ? String(formData.get("fileName")).trim()
      : file.name || "upload.bin";

  const cleanName = requestedName.replace(/[^a-zA-Z0-9._-]/g, "_");
  const folder = `visitor-${visitorPrefix}`;
  const uniqueName = `${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 8)}-${cleanName}`;

  const relPath = `${folder}/${uniqueName}`;
  const diskDir = path.join(process.cwd(), "public", "uploads", "pending", folder);
  const diskFile = path.join(diskDir, uniqueName);

  await fs.mkdir(diskDir, { recursive: true });
  const arrayBuffer = await file.arrayBuffer();
  await fs.writeFile(diskFile, Buffer.from(arrayBuffer));

  const res = NextResponse.json({
    path: `local/${relPath}`,
    url: `/uploads/pending/${relPath}`,
  });

  if (shouldSetCookie) {
    res.cookies.set(STUDENT_TOKEN_COOKIE, rawVisitor, {
      path: "/",
      httpOnly: true,
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
    });
  }

  return res;
}
