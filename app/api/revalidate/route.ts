import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";

export async function POST(request: NextRequest) {
  const secret =
    request.headers.get("x-revalidation-secret") ||
    request.nextUrl.searchParams.get("secret");

  const expectedSecret = process.env.REVALIDATION_SECRET;

  if (!expectedSecret || secret !== expectedSecret) {
    return NextResponse.json(
      { success: false, message: "Invalid or missing revalidation secret" },
      { status: 401 }
    );
  }

  const body = await request.json().catch(() => ({}));
  const path = body.path || request.nextUrl.searchParams.get("path");
  const tag = body.tag || request.nextUrl.searchParams.get("tag");
  const tags: string[] = Array.isArray(body.tags) ? body.tags : [];
  const paths: string[] = Array.isArray(body.paths) ? body.paths : [];

  if (tag) {
    revalidateTag(tag, { expire: 0 });
  }
  for (const t of tags) {
    if (typeof t === "string" && t.trim()) {
      revalidateTag(t.trim(), { expire: 0 });
    }
  }

  if (path) {
    revalidatePath(path);
  }
  for (const p of paths) {
    if (typeof p === "string" && p.trim()) {
      revalidatePath(p.trim());
    }
  }

  if (!tag && !path && tags.length === 0 && paths.length === 0) {
    // Default: revalidate projects, work gallery, and homepage
    revalidatePath("/projects");
    revalidatePath("/our-work");
    revalidatePath("/");
    revalidateTag("projects", { expire: 0 });
    revalidateTag("work-categories", { expire: 0 });
  }

  return NextResponse.json({
    success: true,
    revalidated: true,
    path: path || paths.join(",") || "all",
    tag: tag || tags.join(",") || "all",
    timestamp: Date.now(),
  });
}
