import { cookies } from "next/headers";
import crypto from "crypto";
import { StudentBatchPass } from "@/types/domain";

export const BATCH_PASS_COOKIE = "bist_batch_pass";
export const STUDENT_TOKEN_COOKIE = "bist_student_token";

export async function getServerBatchPass(): Promise<StudentBatchPass | null> {
  try {
    const cookieStore = await cookies();
    const raw = cookieStore.get(BATCH_PASS_COOKIE)?.value;
    if (!raw) return null;
    const parsed = JSON.parse(decodeURIComponent(raw)) as Partial<StudentBatchPass>;
    if (!parsed.batchLabel || !parsed.studentYear || !parsed.semesterNumber) {
      return null;
    }
    return {
      fullName: parsed.fullName ?? "",
      batchLabel: parsed.batchLabel,
      studentYear: parsed.studentYear,
      semesterNumber: Math.min(8, Math.max(1, Number(parsed.semesterNumber) || 1)),
      branch: parsed.branch ?? "Computer Science & Engineering (CSE)",
      rollNumber: parsed.rollNumber ?? "",
      aboutMe: parsed.aboutMe ?? "",
    };
  } catch {
    return null;
  }
}

export async function getVisitorTokenHash(): Promise<string | null> {
  try {
    const cookieStore = await cookies();
    const raw = cookieStore.get(STUDENT_TOKEN_COOKIE)?.value;
    if (!raw) return null;
    return crypto.createHash("sha256").update(raw).digest("hex");
  } catch {
    return null;
  }
}
