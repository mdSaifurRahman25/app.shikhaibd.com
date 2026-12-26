import { NextResponse } from "next/server";

const SERVER_API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

/**
 * First-Party Media Proxy (/media/:filename):
 * Serves academy blog & homepage assets directly on the tenant's own domain
 * (e.g. https://jahangirkabir.shikhaibd.com/media/spoken-english-a1b2.webp)
 * so search engines credit images as 100% first-party site resources.
 */
export async function GET(
  _req: Request,
  context: { params: Promise<{ filename: string }> }
) {
  const { filename } = await context.params;
  if (!/^[a-z0-9._-]+$/i.test(filename) || filename.includes("..")) {
    return new NextResponse("Invalid filename", { status: 400 });
  }

  try {
    const upstream = await fetch(
      `${SERVER_API_BASE}/cms/media/${encodeURIComponent(filename)}`,
      { cache: "force-cache" }
    );
    if (!upstream.ok) {
      return new NextResponse("Not found", { status: 404 });
    }
    const buffer = await upstream.arrayBuffer();
    const contentType =
      upstream.headers.get("content-type") || "application/octet-stream";

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new NextResponse("Media unavailable", { status: 502 });
  }
}
