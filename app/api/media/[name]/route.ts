import { getCloudflareContext } from "@opennextjs/cloudflare";

// Serves the workshop videos with byte-range support (206 Partial Content).
// Cloudflare's static assets always answer with the whole file, and Safari on iPhone/Mac
// won't play a video unless the server can return just the bytes it asks for.
export const dynamic = "force-dynamic";

const VIDEOS = new Set(["cutting", "timber", "frames"]);
type Assets = { fetch: (req: Request | URL | string) => Promise<Response> };

async function load(name: string, req: Request): Promise<ArrayBuffer | null> {
  const url = new URL(`/workshop/${name}.mp4`, req.url);
  let assets: Assets | undefined;
  try {
    assets = (getCloudflareContext().env as unknown as { ASSETS?: Assets }).ASSETS;
  } catch {}
  const res = assets ? await assets.fetch(url) : await fetch(url); // ASSETS on Cloudflare, plain fetch in dev
  return res.ok ? res.arrayBuffer() : null;
}

async function serve(req: Request, name: string, head: boolean) {
  if (!VIDEOS.has(name)) return new Response("Not found", { status: 404 });
  const body = await load(name, req);
  if (!body) return new Response("Not found", { status: 404 });

  const size = body.byteLength;
  const base = {
    "Content-Type": "video/mp4",
    "Accept-Ranges": "bytes",
    "Cache-Control": "public, max-age=86400",
  };
  const range = req.headers.get("range")?.match(/^bytes=(\d*)-(\d*)$/);
  if (!range) {
    return new Response(head ? null : body, { status: 200, headers: { ...base, "Content-Length": String(size) } });
  }

  // "bytes=a-b", "bytes=a-" or "bytes=-n" (the last n bytes)
  let start = range[1] === "" ? size - Number(range[2]) : Number(range[1]);
  let end = range[1] === "" || range[2] === "" ? size - 1 : Number(range[2]);
  start = Math.max(0, start);
  end = Math.min(end, size - 1);
  if (start > end || start >= size) {
    return new Response(null, { status: 416, headers: { ...base, "Content-Range": `bytes */${size}` } });
  }
  return new Response(head ? null : body.slice(start, end + 1), {
    status: 206,
    headers: { ...base, "Content-Range": `bytes ${start}-${end}/${size}`, "Content-Length": String(end - start + 1) },
  });
}

export async function GET(req: Request, { params }: { params: Promise<{ name: string }> }) {
  return serve(req, (await params).name, false);
}

export async function HEAD(req: Request, { params }: { params: Promise<{ name: string }> }) {
  return serve(req, (await params).name, true);
}
